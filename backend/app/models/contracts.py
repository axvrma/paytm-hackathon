from datetime import UTC, date, datetime
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field, field_validator, model_validator


def now() -> str:
    return datetime.now(UTC).isoformat()


class StrictModel(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)


class Transaction(StrictModel):
    date: str = Field(max_length=10, pattern=r"^\d{4}-\d{2}-\d{2}$")

    @field_validator("date")
    @classmethod
    def valid_date(cls, value):
        date.fromisoformat(value)
        return value

    orders: int = Field(ge=0, le=100000)
    revenue: float = Field(ge=0, le=1e9)


class Inventory(StrictModel):
    name: str = Field(max_length=100)
    units: int = Field(ge=0, le=100000)
    daily_demand: float = Field(gt=0, le=10000)
    unit_cost: float = Field(ge=0, le=1e6)
    expiry_days: int | None = Field(default=None, ge=0, le=3650)


class Supplier(StrictModel):
    name: str = Field(max_length=100)
    lead_days: int = Field(ge=0, le=90)
    price_change: float = Field(ge=-50, le=100)


class Merchant(StrictModel):
    id: str = Field(pattern=r"^[a-z-]{1,40}$")
    name: str = Field(max_length=80)
    category: str = Field(max_length=60)
    location: str = Field(max_length=100)
    hours: str = Field(max_length=40)
    unit_price: float = Field(gt=0, le=1e6)
    unit_cost: float = Field(ge=0, le=1e6)
    cash: float = Field(ge=0, le=1e9)
    fixed_costs: float = Field(ge=0, le=1e8)
    weekend_lift: float = Field(ge=-0.9, le=2)
    weather: Literal["rain", "heat", "mild"]
    seasonal_factor: float = Field(ge=0.1, le=3)
    demand_trend: str = Field(max_length=200)
    risks: list[str] = Field(max_length=10)
    transactions: list[Transaction] = Field(min_length=14, max_length=90)
    inventory: list[Inventory] = Field(min_length=1, max_length=100)
    suppliers: list[Supplier] = Field(min_length=1, max_length=20)
    categories: dict[str, float] = Field(min_length=1, max_length=20)

    @model_validator(mode="after")
    def consistent_history(self):
        dates = [t.date for t in self.transactions]
        if dates != sorted(set(dates)):
            raise ValueError("Transactions must use unique chronological dates")
        if any(
            (date.fromisoformat(b) - date.fromisoformat(a)).days != 1
            for a, b in zip(dates, dates[1:], strict=False)
        ):
            raise ValueError("Daily history must be contiguous")
        if (
            any(not 0 <= value <= 1 or len(key) > 80 for key, value in self.categories.items())
            or abs(sum(self.categories.values()) - 1) > 0.001
        ):
            raise ValueError("Category shares must be bounded and sum to one")
        return self


class ScenarioInput(StrictModel):
    volume: float = Field(ge=0, le=1e7)
    price: float = Field(gt=0, le=1e6)
    unit_cost: float = Field(ge=0, le=1e6)
    inventory: float = Field(ge=0, le=1e7)
    discount: float = Field(default=0, ge=0, le=90)
    demand_change: float = Field(default=0, ge=-100, le=200)
    staffing: float = Field(default=0, ge=0, le=1e8)
    marketing: float = Field(default=0, ge=0, le=1e8)


class ScenarioResult(StrictModel):
    units: float
    revenue: float
    gross_profit: float
    margin: float
    cash_requirement: float
    inventory_exposure: float
    break_even: float | None
    operating_profit: float


class Comparison(StrictModel):
    scenarios: list[ScenarioInput] = Field(min_length=2, max_length=5)


class Observation(StrictModel):
    id: str = Field(max_length=80)
    text: str = Field(max_length=600)
    kind: Literal["synthetic", "modeled", "assumption"]


class AgentResult(StrictModel):
    id: str
    name: str
    purpose: str
    input_summary: str
    source: str
    status: Literal["completed", "failed", "fallback"]
    observations: list[Observation]
    evidence_quality: Literal["synthetic", "limited"] = "synthetic"
    timestamp: str = Field(default_factory=now)
    latency_ms: float = 0
    errors: list[str] = Field(default_factory=list)
    output: str


class Recommendation(StrictModel):
    id: str = Field(max_length=80)
    title: str = Field(min_length=1, max_length=120)
    category: str = Field(max_length=80)
    priority: Literal["High", "Medium", "Low"]
    summary: str = Field(max_length=800)
    steps: list[str] = Field(min_length=1, max_length=6)
    impact: str = Field(max_length=300)
    impact_type: Literal["Modeled estimate", "Illustrative example"]
    assumptions: list[str] = Field(min_length=1, max_length=6)
    evidence: list[str] = Field(min_length=1, max_length=10)
    reasoning: str = Field(max_length=600)
    downside: str = Field(max_length=600)
    alternative: str = Field(max_length=600)
    contingency: str = Field(max_length=600)
    evidence_quality: Literal["synthetic", "limited"] = "synthetic"


class Synthesis(StrictModel):
    recommendations: list[Recommendation] = Field(min_length=1, max_length=5)
    conflicts: list[str] = Field(max_length=8)


class DiagnosticRequest(StrictModel):
    merchant: Merchant
    mode: Literal["demo", "ai"] = "demo"


class DiagnosticReport(Synthesis):
    id: str
    merchant_id: str
    timestamp: str = Field(default_factory=now)
    agents: list[AgentResult]
    mode: Literal["demo", "ai", "fallback"]
    disclosure: str


ActionStatus = Literal["Suggested", "Planned", "In Progress", "Completed", "Dismissed"]


class ActionInput(StrictModel):
    title: str = Field(min_length=1, max_length=120)
    description: str = Field(default="", max_length=2000)
    priority: Literal["High", "Medium", "Low"] = "Medium"
    category: str = Field(default="Operations", max_length=80)
    owner: str = Field(default="Store owner", max_length=80)
    target_date: str = Field(default="", max_length=10, pattern=r"^(\d{4}-\d{2}-\d{2})?$")
    recommendation_id: str | None = Field(default=None, max_length=80)
    status: ActionStatus = "Planned"
    notes: str = Field(default="", max_length=4000)

    @field_validator("target_date")
    @classmethod
    def valid_target_date(cls, value):
        if value:
            date.fromisoformat(value)
        return value


class Action(ActionInput):
    id: str
    merchant_id: str
    completed_at: str | None = None
    history: list[str] = Field(default_factory=list)


class EventCommand(StrictModel):
    command: Literal["start", "pause", "resume", "reset", "trigger", "speed"]
    event: int = Field(default=0, ge=0, le=6)
    speed: float = Field(default=1, ge=0.5, le=4)
