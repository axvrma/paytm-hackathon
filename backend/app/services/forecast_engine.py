from datetime import date, timedelta

from app.models.contracts import Merchant
from app.services.scenario_engine import money


def forecast(m: Merchant) -> list[dict]:
    # Same-weekday observations avoid counting weekend uplift twice.
    last = date.fromisoformat(m.transactions[-1].date)
    out = []
    for i in range(1, 8):
        day = last + timedelta(days=i)
        matches = [t for t in m.transactions[-14:] if date.fromisoformat(t.date).weekday() == day.weekday()]
        center = sum(t.revenue for t in matches) / len(matches) * m.seasonal_factor
        out.append(
            {
                "date": str(day),
                "estimate": money(center),
                "low": money(center * 0.8),
                "high": money(center * 1.2),
            }
        )
    return out


def health(m: Merchant) -> dict:
    recent = sum(t.revenue for t in m.transactions[-7:])
    previous = sum(t.revenue for t in m.transactions[-14:-7])
    trend = (recent / previous - 1) * 100 if previous else 0
    margin = (m.unit_price - m.unit_cost) / m.unit_price * 100
    at_risk = sum(i.units / i.daily_demand < max(s.lead_days for s in m.suppliers) for i in m.inventory)
    # Transparent heuristic, not a validated scientific or credit score.
    components = {
        "revenue": max(0, min(100, 50 + trend * 2)),
        "margin": max(0, min(100, margin * 2)),
        "inventory": 100 * (1 - at_risk / len(m.inventory)),
        "liquidity": min(100, m.cash / max(m.fixed_costs, 1) * 25),
        "operations": max(0, 100 - len(m.risks) * 15),
    }
    return {"score": round(sum(components.values()) / 5), "components": components, "trend": money(trend)}
