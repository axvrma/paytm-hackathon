from decimal import ROUND_HALF_UP, Decimal

from app.models.contracts import ScenarioInput, ScenarioResult


def money(value: float) -> float:
    return float(Decimal(str(value)).quantize(Decimal("0.01"), rounding=ROUND_HALF_UP))


def evaluate(s: ScenarioInput) -> ScenarioResult:
    units = min(s.inventory, s.volume * (1 + s.demand_change / 100))
    effective_price = s.price * (1 - s.discount / 100)
    revenue = units * effective_price
    gross = revenue - units * s.unit_cost
    contribution = effective_price - s.unit_cost
    return ScenarioResult(
        units=money(units),
        revenue=money(revenue),
        gross_profit=money(gross),
        margin=money(gross / revenue * 100) if revenue else 0,
        cash_requirement=money(s.inventory * s.unit_cost + s.staffing + s.marketing),
        inventory_exposure=money((s.inventory - units) * s.unit_cost),
        break_even=money((s.staffing + s.marketing) / contribution) if contribution > 0 else None,
        operating_profit=money(gross - s.staffing - s.marketing),
    )
