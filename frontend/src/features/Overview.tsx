import { lazy, Suspense, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  Wallet,
  TrendingUp,
  Package,
  ReceiptText,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../app/state";
import {
  metrics,
  money,
  number,
  forecast,
  cashProjection,
} from "../lib/engine";
import {
  Badge,
  PageHeading,
  Panel,
  PanelHeading,
  TextLink,
} from "../components/ui";
import Recommendation from "../components/Recommendation";
import Events from "./Events";
const Chart = lazy(() => import("../components/Chart"));
export default function Overview() {
  const { merchant: m, state } = useApp(),
    v = metrics(m),
    report = state.reports.find((r) => r.merchant_id === m.id),
    [chart, setChart] = useState("revenue");
  const recommendations =
    report?.recommendations.filter(
      (r) => !state.dismissed.includes(`${m.id}:${r.id}`),
    ) || [];
  const open = state.actions.filter(
    (a) =>
      a.merchant_id === m.id && !["Completed", "Dismissed"].includes(a.status),
  ).length;
  const data =
    chart === "forecast"
      ? forecast(m).map((t) => ({ ...t, label: t.date.slice(5) }))
      : chart === "cash"
        ? cashProjection(m).map((t) => ({ ...t, label: t.date.slice(5) }))
        : chart === "inventory"
          ? m.inventory.map((i) => ({
              label: i.name,
              value: Math.round((i.units / i.daily_demand) * 10) / 10,
            }))
          : chart === "categories"
            ? Object.entries(m.categories).map(([label, share]) => ({
                label,
                value: Math.round(v.revenue * share),
              }))
            : m.transactions.map((t, i) => ({
                label: t.date.slice(5),
                actual: t.revenue,
                estimate: i >= 7 ? m.transactions[i - 7].revenue : undefined,
              }));
  const cards = [
    {
      label: "Revenue",
      value: money(v.revenue),
      note: `${v.trend >= 0 ? "+" : ""}${v.trend.toFixed(1)}% vs previous 7 days`,
      icon: Wallet,
    },
    {
      label: "Average order",
      value: money(v.aov),
      note: `${number(v.orders)} synthetic orders`,
      icon: ReceiptText,
    },
    {
      label: "Gross margin",
      value: `${v.margin.toFixed(1)}%`,
      note: "Revenue less modeled unit costs",
      icon: TrendingUp,
    },
    {
      label: "Cash available",
      value: money(m.cash),
      note: `${open} outstanding action${open === 1 ? "" : "s"}`,
      icon: Package,
    },
  ];
  return (
    <>
      <PageHeading
        eyebrow="YOUR BUSINESS, IN FOCUS"
        title="A clearer view. A better next move."
        description={`${m.name} · Final 7 days of the synthetic dataset (26 Oct–1 Nov 2026)`}
      >
        <Link className="button primary" to="/app/intelligence">
          Run diagnostics <ArrowRight size={16} />
        </Link>
      </PageHeading>
      <div className="insight-banner">
        <span className="insight-spark">✦</span>
        <p>
          <strong>Start with the signals. Stay in control.</strong> Your demo
          business has {v.atRisk} categories below the longest supplier lead
          time. Explore the evidence before making a commitment.
        </p>
        <Badge tone="accent">Demo Data</Badge>
      </div>
      <div className="metrics-grid">
        {cards.map((c) => (
          <Panel key={c.label} className="metric">
            <div className="row between">
              <span>{c.label}</span>
              <c.icon size={17} />
            </div>
            <strong>{c.value}</strong>
            <small>{c.note}</small>
          </Panel>
        ))}
      </div>
      <div className="overview-grid">
        <Panel className="revenue-panel">
          <PanelHeading
            title={
              chart === "inventory"
                ? "Inventory cover"
                : chart === "categories"
                  ? "Revenue by category"
                  : chart === "forecast"
                    ? "Demand forecast"
                    : chart === "cash"
                      ? "Cash-flow projection"
                      : chart === "comparison"
                        ? "Forecast vs actual"
                        : "Revenue overview"
            }
            meta={
              ["forecast", "cash"].includes(chart)
                ? "Modeled projection · 7 days · ±20% demand sensitivity"
                : "Synthetic history · INR unless indicated"
            }
            action={<Badge>28-day dataset</Badge>}
          />
          <div className="chart-tabs" role="group" aria-label="Chart type">
            {[
              ["revenue", "Revenue"],
              ["forecast", "Forecast"],
              ["cash", "Cash flow"],
              ["inventory", "Stock cover"],
              ["categories", "Categories"],
              ["comparison", "Vs actual"],
            ].map(([id, label]) => (
              <button
                key={id}
                aria-pressed={chart === id}
                onClick={() => setChart(id)}
              >
                {label}
              </button>
            ))}
          </div>
          <Suspense
            fallback={
              <div
                className="chart skeleton"
                role="status"
                aria-label="Loading chart"
              />
            }
          >
            <Chart kind={chart} data={data} />
          </Suspense>
          <p className="chart-note">
            {chart === "inventory"
              ? "Cover days = units ÷ daily demand. Compare with supplier lead time."
              : chart === "categories"
                ? "Category allocation uses synthetic revenue shares."
                : chart === "comparison"
                  ? "Benchmark = same weekday from the previous week. This is a historical backtest, not an AI forecast."
                  : chart === "cash"
                    ? "Assumes cash sales, constant unit margin, and fixed costs spread across seven days."
                    : "Forecast uses the last two matching weekdays × seasonal factor. Sensitivity bands are illustrative, not statistical confidence intervals."}
          </p>
        </Panel>
        <Panel className="health-panel">
          <PanelHeading
            title="Business health"
            meta="Transparent demo heuristic"
            action={<ArrowUpRight size={18} />}
          />
          <div
            className="health-gauge"
            style={{ "--score": `${v.score}%` } as React.CSSProperties}
          >
            <div>
              <strong>
                {v.score}
                <small>/ 100</small>
              </strong>
              <span>Room to strengthen</span>
            </div>
          </div>
          <div className="health-components">
            {Object.entries(v.components).map(([key, value]) => (
              <div key={key}>
                <span>{key}</span>
                <div className="progress">
                  <span style={{ width: `${value}%` }} />
                </div>
                <b>{Math.round(value)}</b>
              </div>
            ))}
          </div>
          <details className="small">
            <summary>How this is calculated</summary>
            <p>
              Equal average of revenue trend (50 + 2 × percentage change),
              margin (2 × gross margin %), stock stability (% categories above
              lead time), liquidity (cash ÷ weekly fixed costs × 25), and
              operations (100 − 15 × listed risks). Components are capped at
              0–100. An explanatory heuristic, not a credit rating.
            </p>
          </details>
        </Panel>
        <Panel className="priorities-panel">
          <PanelHeading
            title="Your next best moves"
            meta="Recommendations with evidence, assumptions and a fallback plan"
            action={
              <TextLink to="/app/intelligence">View intelligence</TextLink>
            }
          />
          {recommendations.length ? (
            <div className="recommendation-grid">
              {recommendations.slice(0, 2).map((r) => (
                <Recommendation key={r.id} item={r} compact />
              ))}
            </div>
          ) : (
            <div className="diagnostic-callout">
              <div>
                <span className="eyebrow">
                  SIX AGENTS. ONE CLEARER PICTURE.
                </span>
                <h3>Turn the signals into a plan.</h3>
                <p>
                  Run your first analysis to uncover inventory, margin and
                  demand decisions for this business.
                </p>
              </div>
              <Link className="button" to="/app/intelligence">
                Explore intelligence <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </Panel>
        <div className="feed-column">
          <Events key={m.id} />
        </div>
        <Panel className="risks-panel">
          <PanelHeading
            title="Operational watchlist"
            meta="Assumptions to validate"
          />
          <div className="watchlist">
            {m.risks.map((r, i) => (
              <div key={r}>
                <span className="watch-number">0{i + 1}</span>
                <div>
                  <h3>{r}</h3>
                  <p>
                    {
                      [
                        "Check supplier alternatives before committing cash.",
                        "Use the Decision Lab to test a 20% downside.",
                        "Review cover days and expiry before restocking.",
                      ][i]
                    }
                  </p>
                </div>
                <Badge tone="warning">Review</Badge>
              </div>
            ))}
          </div>
          <TextLink to="/app/decisions">Stress-test your next move</TextLink>
        </Panel>
      </div>
    </>
  );
}
