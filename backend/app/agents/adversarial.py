from time import perf_counter

from app.models.contracts import AgentResult, Observation, Recommendation


def challenge(recommendation: Recommendation) -> tuple[str, str]:
    """Independent risk rules inspect each actual proposal, including provider proposals."""
    context = (recommendation.category + " " + recommendation.title).lower()
    if any(word in context for word in ["inventory", "stock", "replenish"]):
        return (
            "A larger order can tie up cash if demand falls or the supplier delivers late.",
            "Stage the purchase, confirm delivery dates, and review sell-through before the next order.",
        )
    if any(word in context for word in ["margin", "cost", "supplier"]):
        return (
            "A retail price increase may reduce demand; a cheaper supplier may introduce delivery risk.",
            "Compare contribution at lower demand, retain a backup quote, and trial the terms before committing.",
        )
    if any(word in context for word in ["demand", "promotion", "discount", "sales"]):
        return (
            "A promotion can increase revenue while reducing gross profit if the demand response is too small.",
            "Cap the test budget, compare a no-discount alternative, and stop if contribution declines.",
        )
    return (
        "The proposal depends on unverified assumptions and may create costs before the benefit is known.",
        "Validate the evidence, set a small commitment limit, and retain the baseline as a fallback.",
    )


def review(recommendations: list[Recommendation]) -> AgentResult:
    start = perf_counter()
    findings = []
    for r in recommendations:
        r.downside, r.contingency = challenge(r)
        findings.append(
            Observation(
                id=f"adversarial-{r.id}",
                text=f"{r.title}: {r.downside} Contingency: {r.contingency}",
                kind="assumption",
            )
        )
    return AgentResult(
        id="adversarial",
        name="Adversarial Agent",
        purpose="Challenge the actual proposed decisions",
        input_summary=f"{len(recommendations)} proposed recommendations",
        source="Deterministic risk rules",
        status="completed",
        observations=findings,
        evidence_quality="limited",
        output="Each proposal independently reviewed for downside, alternative and contingency.",
        latency_ms=round((perf_counter() - start) * 1000, 2),
    )
