# Deterministic decision engine

All scenario results cover **seven days**. The LLM is not involved in financial computation. Browser and Python implementations accept the same bounded input fields and share independent expected examples in `tests/scenario-cases.json`, mirrored under `frontend/tests/` for standalone packaging and checked for equality.

Let `V` be baseline units, `D` demand change percent, `I` available normalized inventory units, `P` price, `d` discount percent, `C` unit cost, `F` weekly staffing/fixed costs and `M` weekly marketing spend.

| Quantity | Formula |
| --- | --- |
| Units sold | `min(I, V × (1 + D/100))` |
| Effective price | `P × (1 − d/100)` |
| Revenue | `units × effective price` |
| Cost of goods sold | `units × C` |
| Gross profit | `revenue − cost of goods sold` |
| Gross margin % | `100 × gross profit / revenue`, or zero when revenue is zero |
| Operating contribution | `gross profit − F − M` |
| Upfront cash requirement | `I × C + F + M` |
| Unsold inventory exposure | `(I − units) × C` |
| Operating break-even units | `(F + M) / (effective price − C)`; unavailable if contribution per unit ≤ 0 |

The cash requirement assumes the entire available inventory is purchased for this period; it is not net additional funding after existing inventory/cash. Baseline inventory aggregates category counts into normalized units. Figures are rounded to two decimals (Python Decimal half-up from float calculations; JavaScript numeric rounding). This is an illustrative planning model, not an accounting ledger; floating-point precision at extreme values is a known limitation. A future monetary ledger should use integer minor units throughout.

Example: baseline volume 100, inventory 150, unit price ₹100, cost ₹60, discount 10%, demand change +20%, fixed costs ₹500, marketing ₹100 → 120 units, ₹10,800 revenue, ₹3,600 gross profit, 33.33% margin, ₹9,600 upfront cash, ₹1,800 unsold exposure, 20-unit operating break-even, ₹3,000 operating contribution.

The downside panel subtracts **20 percentage points** from the proposed demand assumption, bounded at −100%. This is a sensitivity case, not an absolute worst case, probability estimate or stress model of every risk. A discount does not automatically increase demand; users must explicitly choose that assumption. Higher cash requirement and exposure should not be interpreted as favorable simply because their differences are positive.

Excluded: taxes, interest, credit sales, payment delays, shrinkage, returns, category-level substitution, constrained working capital and demand-price elasticity. Staffing input includes the fixture's weekly fixed costs, not an inferred headcount.

## Forecast and cash projection

For each of the next seven fixture-relative days, average the two matching weekdays in the final 14 history rows and multiply by `seasonal_factor`. Weekend uplift is already in history and is **not applied again**. The low/high values are 80%/120% of this center: an illustrative sensitivity band, not a calibrated confidence interval. The forecast-vs-actual chart uses a prior-week weekday benchmark for a transparent backtest.

Cash projection starts at the fixture's cash balance and adds each forecast day's gross contribution (`estimated revenue × unit margin`) minus one-seventh of weekly fixed costs. It assumes immediate cash collection and omits financing and payables. Inventory cover is `units / daily demand`; risks compare cover with the longest supplier lead time. Category charts allocate fixture revenue by explicit synthetic category shares.

## Business health heuristic

Five equally weighted components, each capped to 0–100:

- Revenue: `50 + 2 × seven-day revenue change %` versus previous seven days.
- Margin: `2 × gross margin %`.
- Inventory: `100 × proportion of categories with cover >= longest supplier lead time`.
- Liquidity: `25 × cash / max(weekly fixed costs, 1)`.
- Operations: `100 − 15 × count of listed operational risks`.

Score is the rounded arithmetic mean. It is transparent and configurable in code, not a scientifically validated assessment, lending score or regulated financial advice.
