import asyncio
import json
from pathlib import Path

import pytest
from pydantic import ValidationError

from app.models.contracts import ScenarioInput, Synthesis
from app.services import orchestrator
from app.services.forecast_engine import forecast, health
from app.services.scenario_engine import evaluate

CASES = json.loads((Path(__file__).parents[2] / "tests/scenario-cases.json").read_text())


@pytest.mark.parametrize("case", CASES, ids=lambda c: c["name"])
def test_financial_model(case):
    assert evaluate(ScenarioInput(**case["input"])).model_dump() == case["expected"]


@pytest.mark.parametrize(
    "field,value",
    [
        ("discount", 91),
        ("volume", -1),
        ("price", 0),
        ("demand_change", -101),
        ("unit_cost", float("nan")),
        ("inventory", float("inf")),
    ],
)
def test_invalid_model_inputs(field, value):
    with pytest.raises(ValidationError):
        ScenarioInput(**{**CASES[0]["input"], field: value})


def test_forecast_boundaries_and_weekday_model(merchant):
    result = forecast(merchant)
    assert len(result) == 7
    assert result[0]["date"] == "2026-11-02"
    expected = (
        (merchant.transactions[14].revenue + merchant.transactions[21].revenue) / 2 * merchant.seasonal_factor
    )
    assert result[0]["estimate"] == round(expected, 2)
    assert all(0 <= r["low"] <= r["estimate"] <= r["high"] for r in result)
    assert 0 <= health(merchant)["score"] <= 100


async def test_pipeline_grounding_and_adversarial_review(merchant):
    report = await orchestrator.execute(merchant)
    assert len(report.agents) == 6
    assert report.mode == "demo"
    refs = {o.id for a in report.agents for o in a.observations}
    assert all(set(r.evidence).issubset(refs) for r in report.recommendations)
    adversary = report.agents[-1]
    assert all(r.title in " ".join(o.text for o in adversary.observations) for r in report.recommendations)
    second = await orchestrator.execute(merchant)
    assert report.recommendations == second.recommendations


async def test_scouts_are_concurrent(merchant, monkeypatch):
    entered = []
    ready = asyncio.Event()
    original = orchestrator.run_scout

    async def barrier(id, m):
        entered.append(id)
        if len(entered) == 4:
            ready.set()
        await asyncio.wait_for(ready.wait(), 0.5)
        return await original(id, m)

    monkeypatch.setattr(orchestrator, "run_scout", barrier)
    report = await orchestrator.execute(merchant)
    assert all(a.status == "completed" for a in report.agents[:4])


async def test_partial_scout_failure(merchant, monkeypatch):
    original = orchestrator.run_scout

    async def failing(id, m):
        if id == "macro":
            raise RuntimeError("sensitive error")
        return await original(id, m)

    monkeypatch.setattr(orchestrator, "run_scout", failing)
    report = await orchestrator.execute(merchant)
    assert report.agents[3].status == "failed"
    assert all("macro-1" not in r.evidence for r in report.recommendations)
    assert "sensitive error" not in report.model_dump_json()


async def test_missing_evidence(merchant, monkeypatch):
    async def failed(*args):
        raise ValueError("unavailable")

    monkeypatch.setattr(orchestrator, "run_scout", failed)
    report = await orchestrator.execute(merchant)
    assert report.recommendations[0].evidence == ["missing-evidence"]
    assert report.recommendations[0].title == "Collect evidence before deciding"


async def test_provider_failure_falls_back(merchant, monkeypatch):
    async def failed(*args):
        raise TimeoutError("secret provider details")

    monkeypatch.setattr(orchestrator.ai_provider, "generate", failed)
    report = await orchestrator.execute(merchant, "ai", "test-key")
    assert report.mode == "fallback"
    assert report.agents[4].status == "fallback"
    assert "secret provider details" not in report.model_dump_json()


def test_ai_schema_rejects_incomplete_output():
    with pytest.raises(ValidationError):
        Synthesis.model_validate({"recommendations": [{"title": "make money"}], "conflicts": []})


async def test_cancel_propagates(merchant, monkeypatch):
    async def cancelled(*args):
        raise asyncio.CancelledError()

    monkeypatch.setattr(orchestrator, "run_scout", cancelled)
    with pytest.raises(asyncio.CancelledError):
        await orchestrator.execute(merchant)


def test_seed_fixture_packaging_stays_in_sync():
    root = Path(__file__).parents[2]
    assert json.loads((root / "tests/scenario-cases.json").read_text()) == json.loads(
        (root / "frontend/tests/scenario-cases.json").read_text()
    )
    assert json.loads((root / "backend/app/data/merchants.json").read_text()) == json.loads(
        (root / "frontend/src/data/merchants.json").read_text()
    )


async def test_configured_provider_result_is_reviewed(merchant, monkeypatch):
    from app.agents.scouts import run_scout
    from app.agents.synthesizer import synthesize

    evidence = await asyncio.gather(
        *(run_scout(id, merchant) for id in ["spatial", "temporal", "climate", "macro"])
    )
    proposed = synthesize(merchant, evidence)
    proposed.recommendations[0].title = "Check a staged order"

    async def success(*args):
        return proposed

    monkeypatch.setattr(orchestrator.ai_provider, "generate", success)
    report = await orchestrator.execute(merchant, "ai", "fake")
    assert report.mode == "ai"
    assert "Check a staged order" in report.agents[-1].observations[0].text


@pytest.mark.parametrize("variant", ["valid", "malformed", "missing", "ungrounded"])
async def test_genai_adapter_validates_actual_response_boundary(merchant, monkeypatch, variant):
    from types import SimpleNamespace
    from unittest.mock import AsyncMock

    from google import genai

    from app.agents.scouts import run_scout
    from app.agents.synthesizer import synthesize
    from app.services import ai_provider

    agents = await asyncio.gather(
        *(run_scout(id, merchant) for id in ["spatial", "temporal", "climate", "macro"])
    )
    data = synthesize(merchant, agents).model_dump()
    if variant == "ungrounded":
        data["recommendations"][0]["evidence"] = ["invented-source"]
    text = "bad JSON" if variant == "malformed" else "{}" if variant == "missing" else json.dumps(data)
    generate = AsyncMock(return_value=SimpleNamespace(text=text))

    class FakeAsyncClient:
        models = SimpleNamespace(generate_content=generate)

        async def __aenter__(self):
            return self

        async def __aexit__(self, *args):
            pass

    monkeypatch.setattr(genai, "Client", lambda **kwargs: SimpleNamespace(aio=FakeAsyncClient()))
    if variant == "valid":
        result = await ai_provider.generate(merchant, agents, "fake-test-key", "configured-model")
        assert result.recommendations[0].evidence
        assert generate.call_args.kwargs["model"] == "configured-model"
        assert generate.call_args.kwargs["config"].max_output_tokens == 4000
    else:
        with pytest.raises(ValueError):
            await ai_provider.generate(merchant, agents, "fake-test-key", "configured-model")


async def test_final_evidence_evaluation_catches_invalid_provider_proposal(merchant, monkeypatch):
    from app.agents.scouts import run_scout
    from app.agents.synthesizer import synthesize

    agents = await asyncio.gather(
        *(run_scout(id, merchant) for id in ["spatial", "temporal", "climate", "macro"])
    )
    invalid = synthesize(merchant, agents)
    invalid.recommendations[0].evidence = ["unknown"]

    async def invalid_provider(*args):
        return invalid

    monkeypatch.setattr(orchestrator.ai_provider, "generate", invalid_provider)
    report = await orchestrator.execute(merchant, "ai", "fake")
    assert report.mode == "fallback"
    assert all("unknown" not in r.evidence for r in report.recommendations)
    assert "no AI provider invoked" not in report.disclosure
