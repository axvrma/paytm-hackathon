import asyncio
from time import perf_counter
from typing import Protocol

from app.models.contracts import AgentResult, Merchant, Observation

NAMES = {
    "spatial": "Spatial Scout",
    "temporal": "Temporal Scout",
    "climate": "Climate Scout",
    "macro": "Macro-Economics Scout",
}
PURPOSES = {
    "spatial": "Location and catchment assumptions",
    "temporal": "Store-specific demand patterns",
    "climate": "Weather scenario sensitivity",
    "macro": "Supplier cost and margin pressure",
}


class WeatherProvider(Protocol):
    async def forecast(self, m: Merchant) -> str: ...


class SyntheticWeatherProvider:
    async def forecast(self, m: Merchant) -> str:
        return {
            "rain": "Rain scenario: test lower walk-in demand; no live forecast is connected.",
            "heat": "Heat scenario: test a shift toward cooling products; no live forecast is connected.",
            "mild": "Mild weather scenario: no additional weather uplift assumed.",
        }[m.weather]


async def run_scout(
    agent_id: str, m: Merchant, weather_provider: WeatherProvider | None = None
) -> AgentResult:
    start = perf_counter()
    await asyncio.sleep(0)  # Cooperative execution; no artificial progress delays.
    if agent_id == "spatial":
        text = f"{m.location}: catchment and competitor density are unverified. Validate demand before expanding inventory."
        kind = "assumption"
    elif agent_id == "temporal":
        latest = sum(t.orders for t in m.transactions[-7:])
        text = f"{latest} orders in the final 7 synthetic days. Weekend demand assumption: +{m.weekend_lift * 100:.0f}%. Hours: {m.hours}."
        kind = "synthetic"
    elif agent_id == "climate":
        text = await (weather_provider or SyntheticWeatherProvider()).forecast(m)
        kind = "assumption"
    else:
        change = max(s.price_change for s in m.suppliers)
        text = f"Largest supplier cost change in the fixture: {change:g}%. Test margin sensitivity before placing an order."
        kind = "synthetic"
    return AgentResult(
        id=agent_id,
        name=NAMES[agent_id],
        purpose=PURPOSES[agent_id],
        input_summary=f"{m.name} · {m.category}",
        source="Synthetic merchant fixture",
        status="completed",
        observations=[Observation(id=f"{agent_id}-1", text=text, kind=kind)],
        latency_ms=round((perf_counter() - start) * 1000, 2),
        output=text,
    )
