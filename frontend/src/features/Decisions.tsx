import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Copy,
  Download,
  Plus,
  RotateCcw,
  Save,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useApp } from "../app/state";
import { baseline, evaluate, money, number } from "../lib/engine";
import {
  scenarioSchema,
  type ScenarioInput,
  type ScenarioResult,
} from "../types";
import { backendConfigured, serverEvaluate } from "../services/api";
import { jsonExport } from "../services/exports";
import { Badge, PageHeading, Panel, PanelHeading } from "../components/ui";
const fields: {
  key: keyof ScenarioInput;
  label: string;
  unit: string;
  max: number;
  step: number;
}[] = [
  {
    key: "volume",
    label: "Baseline sales volume",
    unit: "units / 7 days",
    max: 10000,
    step: 1,
  },
  {
    key: "price",
    label: "Unit selling price",
    unit: "₹ / unit",
    max: 10000,
    step: 1,
  },
  {
    key: "unit_cost",
    label: "Cost per unit",
    unit: "₹ / unit",
    max: 10000,
    step: 1,
  },
  {
    key: "inventory",
    label: "Available inventory",
    unit: "units",
    max: 20000,
    step: 1,
  },
  {
    key: "discount",
    label: "Promotional discount",
    unit: "%",
    max: 90,
    step: 1,
  },
  {
    key: "demand_change",
    label: "Estimated demand change",
    unit: "%",
    max: 200,
    step: 1,
  },
  {
    key: "staffing",
    label: "Staffing & fixed costs",
    unit: "₹ / 7 days",
    max: 100000,
    step: 100,
  },
  {
    key: "marketing",
    label: "Marketing spend",
    unit: "₹ / 7 days",
    max: 50000,
    step: 100,
  },
];
const rows: {
  key: keyof ScenarioResult;
  label: string;
  format: (v: number) => string;
}[] = [
  { key: "revenue", label: "Revenue", format: money },
  { key: "gross_profit", label: "Gross profit", format: money },
  { key: "margin", label: "Gross margin", format: (v) => `${v.toFixed(1)}%` },
  { key: "cash_requirement", label: "Upfront cash requirement", format: money },
  {
    key: "inventory_exposure",
    label: "Unsold inventory exposure",
    format: money,
  },
  {
    key: "break_even",
    label: "Operating break-even",
    format: (v) => `${number(v)} units`,
  },
  { key: "operating_profit", label: "Operating contribution", format: money },
];
export default function Decisions() {
  const {
      merchant: m,
      state,
      saveScenario,
      deleteScenario,
      addAction,
      notify,
    } = useApp(),
    [params] = useSearchParams();
  const base = useMemo(() => baseline(m), [m]),
    [input, setInput] = useState<ScenarioInput>(() => {
      const b = baseline(m);
      return params.get("preset") === "margin"
        ? { ...b, unit_cost: b.unit_cost * 1.04 }
        : params.get("preset") === "demand"
          ? { ...b, discount: 10, demand_change: 15 }
          : params.get("preset") === "stock"
            ? { ...b, inventory: Math.round(b.inventory * 1.2) }
            : b;
    });
  const [name, setName] = useState("My next move"),
    [id, setId] = useState<string | null>(null),
    [compared, compare] = useState<string[]>([]);
  const valid = scenarioSchema.safeParse(input),
    before = evaluate(base),
    after = evaluate(valid.success ? valid.data : base),
    worst = evaluate({
      ...(valid.success ? valid.data : base),
      demand_change: Math.max(
        -100,
        (valid.success ? valid.data : base).demand_change - 20,
      ),
    });
  const [debounced, setDebounced] = useState(input);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(input), 300);
    return () => clearTimeout(t);
  }, [input]);
  const server = useQuery({
    queryKey: ["scenario", debounced],
    queryFn: ({ signal }) => serverEvaluate(debounced, signal),
    enabled: backendConfigured && scenarioSchema.safeParse(debounced).success,
    retry: 1,
    staleTime: 60000,
  });
  const saved = state.scenarios.filter((s) => s.merchant_id === m.id),
    selected = saved.filter((s) => compared.includes(s.id)).slice(0, 3);
  const serverMatch =
    server.data &&
    JSON.stringify(server.data) === JSON.stringify(evaluate(debounced));
  function save() {
    if (!valid.success || !name.trim()) return;
    const next = id || crypto.randomUUID();
    saveScenario({ id: next, merchant_id: m.id, name: name.trim(), input });
    setId(next);
  }
  return (
    <>
      <PageHeading
        eyebrow="THE DECISION LAB"
        title="What if your next move was a better one?"
        description="Change the assumptions. See the trade-offs. Make the call with your eyes open."
      >
        <button
          className="button"
          onClick={() =>
            jsonExport("business-shield-scenarios.json", {
              merchant: m.name,
              period: "7 days",
              baseline: base,
              proposed: input,
              result: after,
              saved,
            })
          }
        >
          <Download size={15} />
          Export
        </button>
        <button
          className="button primary"
          onClick={() =>
            addAction({
              title: `Review scenario: ${name}`,
              description: `Modeled seven-day revenue ${money(after.revenue)}, gross profit ${money(after.gross_profit)}. Assumptions: ${JSON.stringify(input)}. Validate before committing.`,
              category: "Decision Lab",
            })
          }
        >
          <Plus size={16} />
          Create scenario action
        </button>
      </PageHeading>
      <div className="lab-grid">
        <Panel className="parameters">
          <PanelHeading
            title="Build your scenario"
            meta="All projections cover seven days"
            action={<Badge tone="accent">Modeled Projection</Badge>}
          />
          <label>
            Scenario name
            <input
              maxLength={80}
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </label>
          <div className="parameter-grid">
            {fields.map((f) => (
              <label key={f.key}>
                {f.label}
                <span className="input-unit">
                  <input
                    aria-label={f.label}
                    type="number"
                    value={input[f.key]}
                    min={
                      f.key === "demand_change"
                        ? -100
                        : f.key === "price"
                          ? 0.01
                          : 0
                    }
                    max={f.max}
                    step={f.step}
                    onChange={(e) =>
                      setInput((s) => ({
                        ...s,
                        [f.key]:
                          e.target.value === "" ? 0 : Number(e.target.value),
                      }))
                    }
                  />
                  <small>{f.unit}</small>
                </span>
              </label>
            ))}
          </div>
          {!valid.success && (
            <p role="alert" className="negative-text">
              Enter valid values; price must be positive and discounts cannot
              exceed 90%.
            </p>
          )}
          <div className="row wrap">
            <button
              className="button primary"
              disabled={!valid.success || !name.trim()}
              onClick={save}
            >
              <Save size={15} />
              Save scenario
            </button>
            <button
              className="button ghost"
              onClick={() => {
                setInput(base);
                setId(null);
                setName("My next move");
              }}
            >
              <RotateCcw size={15} />
              Reset inputs
            </button>
          </div>
          <p className="tiny muted">
            {backendConfigured
              ? server.isFetching
                ? "Checking backend calculation…"
                : server.isError
                  ? "Backend unavailable; using identical browser equations."
                  : serverMatch
                    ? "Backend calculation verified."
                    : "Browser model active."
              : "Instant browser model · works without a backend."}
          </p>
        </Panel>
        <div>
          <Panel>
            <PanelHeading
              title="A clear comparison"
              meta="Baseline → proposed → difference"
            />
            <div className="table-scroll">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>7-day metric</th>
                    <th>Baseline</th>
                    <th>Proposed</th>
                    <th>Difference</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => {
                    const b = before[r.key],
                      a = after[r.key];
                    return (
                      <tr key={r.key}>
                        <th>{r.label}</th>
                        <td>{b === null ? "Not achievable" : r.format(b)}</td>
                        <td>{a === null ? "Not achievable" : r.format(a)}</td>
                        <td
                          className={
                            a !== null && b !== null && a - b > 0
                              ? "accent-text"
                              : ""
                          }
                        >
                          {a === null || b === null
                            ? "—"
                            : r.key === "margin"
                              ? `${a - b >= 0 ? "+" : ""}${(a - b).toFixed(1)} pp`
                              : `${a - b >= 0 ? "+" : ""}${r.format(a - b)}`}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="chart-note">
              Positive differences are not always favorable: more cash required
              or inventory exposure means more capital at risk.
            </p>
          </Panel>
          <Panel className="advocate">
            <PanelHeading
              title="What could go wrong?"
              meta="Devil’s Advocate · sensitivity analysis"
              action={<ShieldAlert size={20} />}
            />
            <h3>Demand is an assumption, not a promise.</h3>
            <p>
              If demand change is 20 percentage points below your proposed
              value, modeled operating contribution becomes{" "}
              <strong>{money(worst.operating_profit)}</strong> versus{" "}
              {money(after.operating_profit)} in your plan.
            </p>
            <div className="row wrap">
              <Badge tone="warning">
                Worst case tested: {Math.max(-100, input.demand_change - 20)}%
                demand
              </Badge>
              <Badge>Not an absolute worst case</Badge>
            </div>
            <p>
              <strong>Contingency:</strong> Stage the inventory order, cap
              spend, and check sell-through before expanding. If the effective
              price is below unit cost, increasing volume increases the loss.
            </p>
            <details>
              <summary>Model equations & evidence gaps</summary>
              <p>
                Units sold = min(inventory, baseline volume × (1 + demand change
                / 100)). Revenue = units × price × (1 − discount / 100). Gross
                profit = revenue − units × unit cost. Operating contribution
                subtracts fixed and marketing costs. Upfront cash assumes all
                available inventory is purchased now. Exposure values unsold
                units at cost. Break-even = (fixed + marketing) ÷ per-unit
                contribution; unavailable when contribution ≤ 0.
              </p>
              <p>
                No taxes, payment timing, debt, shrinkage, returns, or price
                elasticity are included. Inventory uses normalized units across
                categories. Demand is user supplied; there is no automatic
                discount uplift.
              </p>
            </details>
          </Panel>
        </div>
      </div>
      <div className="section-heading">
        <div>
          <h2>Your scenario library</h2>
          <p>
            Save an idea, duplicate it, and compare up to three alternatives.
          </p>
        </div>
      </div>
      <div className="saved-grid">
        {saved.map((s) => (
          <Panel key={s.id}>
            <div className="row between">
              <h3>{s.name}</h3>
              <button
                className="icon-button"
                aria-label={`Delete ${s.name}`}
                onClick={() => deleteScenario(s.id)}
              >
                <Trash2 size={16} />
              </button>
            </div>
            <strong className="scenario-revenue">
              {money(evaluate(s.input).revenue)}
            </strong>
            <p className="small muted">Modeled seven-day revenue</p>
            <div className="row wrap">
              <button
                className="button small-button"
                onClick={() => {
                  setInput(s.input);
                  setName(s.name);
                  setId(s.id);
                }}
              >
                Open / rename
              </button>
              <button
                className="icon-button"
                aria-label={`Duplicate ${s.name}`}
                onClick={() => {
                  saveScenario({
                    ...s,
                    id: crypto.randomUUID(),
                    name: `${s.name.slice(0, 72)} (copy)`,
                  });
                }}
              >
                <Copy size={16} />
              </button>
              <label className="check-label">
                <input
                  type="checkbox"
                  checked={compared.includes(s.id)}
                  onChange={(e) => {
                    if (e.target.checked && compared.length >= 3) {
                      notify("Compare up to three saved scenarios.");
                      return;
                    }
                    compare((old) =>
                      e.target.checked
                        ? [...old, s.id]
                        : old.filter((x) => x !== s.id),
                    );
                  }}
                />
                Compare
              </label>
            </div>
          </Panel>
        ))}
      </div>
      {!saved.length && (
        <p className="muted">
          Save your first scenario to start a decision history.
        </p>
      )}
      {selected.length > 0 && (
        <Panel className="scenario-comparison">
          <PanelHeading
            title="Saved scenario comparison"
            meta="Seven-day modeled estimates"
          />
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Metric</th>
                  {selected.map((s) => (
                    <th key={s.id}>{s.name}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.key}>
                    <th>{r.label}</th>
                    {selected.map((s) => {
                      const v = evaluate(s.input)[r.key];
                      return (
                        <td key={s.id}>
                          {v === null ? "Not achievable" : r.format(v)}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      )}
    </>
  );
}
