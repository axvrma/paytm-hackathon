import asyncio
from time import perf_counter
from uuid import uuid4

from app.agents.adversarial import review
from app.agents.scouts import NAMES, run_scout
from app.agents.synthesizer import synthesize
from app.models.contracts import AgentResult, DiagnosticReport, Merchant, Observation
from app.services import ai_provider


async def execute(m: Merchant, mode="demo", api_key="", model="gemini-2.5-flash") -> DiagnosticReport:
    async def bounded(id):
        start = perf_counter()
        try:
            return await asyncio.wait_for(run_scout(id, m), timeout=2)
        except Exception:
            return AgentResult(
                id=id,
                name=NAMES[id],
                purpose="Scout execution",
                input_summary=m.name,
                source="Synthetic merchant fixture",
                status="failed",
                observations=[],
                errors=["Scout unavailable or timed out"],
                evidence_quality="limited",
                output="No usable evidence",
                latency_ms=round((perf_counter() - start) * 1000, 2),
            )

    agents = list(await asyncio.gather(*(bounded(id) for id in NAMES)))
    if not any(a.observations for a in agents):
        agents[0].observations = [
            Observation(
                id="missing-evidence",
                text="All scouts unavailable; collect inputs before acting.",
                kind="assumption",
            )
        ]
    start = perf_counter()
    synthesis = synthesize(m, agents)
    actual_mode = "demo"
    errors = []
    if mode == "ai":
        try:
            synthesis = await ai_provider.generate(m, agents, api_key, model)
            actual_mode = "ai"
        except Exception:
            actual_mode = "fallback"
            errors = ["AI unavailable or output rejected; deterministic synthesis used."]
    agents.append(
        AgentResult(
            id="synthesizer",
            name="Master Synthesizer",
            purpose="Ground and prioritize recommendations",
            input_summary=f"{sum(len(a.observations) for a in agents)} observations",
            source="Gemini" if actual_mode == "ai" else "Deterministic synthesis",
            status="fallback" if actual_mode == "fallback" else "completed",
            observations=[],
            errors=errors,
            output=f"{len(synthesis.recommendations)} validated recommendations",
            latency_ms=round((perf_counter() - start) * 1000, 2),
        )
    )
    agents.append(review(synthesis.recommendations))
    references = {o.id for a in agents[:4] for o in a.observations}
    if any(
        not set(r.evidence).issubset(references) or not r.downside or not r.contingency
        for r in synthesis.recommendations
    ):
        synthesis = synthesize(m, agents[:4])
        agents[-1] = review(synthesis.recommendations)
        actual_mode = "fallback"
        agents[-2].status = "fallback"
        agents[-2].errors.append(
            "Final evidence evaluation rejected the proposals; deterministic synthesis used."
        )
    agents[
        -2
    ].output = f"{len(synthesis.recommendations)} recommendations passed evidence and risk evaluation"
    return DiagnosticReport(
        id=str(uuid4()),
        merchant_id=m.id,
        agents=agents,
        mode=actual_mode,
        disclosure="Synthetic inputs. Advisory only. "
        + (
            "Gemini-assisted synthesis; evidence references validated."
            if actual_mode == "ai"
            else (
                "Gemini request attempted; deterministic fallback used after failure or validation rejection."
                if mode == "ai"
                else "Deterministic rules; no AI provider invoked."
            )
        ),
        **synthesis.model_dump(),
    )
