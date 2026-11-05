import { useEffect } from "react";
import { Download, FileJson, Printer, Table2 } from "lucide-react";
import { useApp } from "../app/state";
import { metrics, money, evaluate, baseline } from "../lib/engine";
import { csvExport, jsonExport } from "../services/exports";
import { Badge, PageHeading, Panel, PanelHeading } from "../components/ui";
export default function Reports() {
  useEffect(() => {
    let opened: HTMLDetailsElement[] = [];
    const before = () => {
      opened = Array.from(
        document.querySelectorAll<HTMLDetailsElement>(
          ".report-document details:not([open])",
        ),
      );
      opened.forEach((d) => (d.open = true));
    };
    const after = () => {
      opened.forEach((d) => (d.open = false));
      opened = [];
    };
    window.addEventListener("beforeprint", before);
    window.addEventListener("afterprint", after);
    return () => {
      window.removeEventListener("beforeprint", before);
      window.removeEventListener("afterprint", after);
    };
  }, []);

  const { merchant: m, state } = useApp(),
    v = metrics(m),
    report = state.reports.find((r) => r.merchant_id === m.id),
    scenarios = state.scenarios.filter((s) => s.merchant_id === m.id),
    actions = state.actions.filter((a) => a.merchant_id === m.id);
  function exportJSON() {
    jsonExport("business-shield-report.json", {
      merchant: m,
      analysis: report || null,
      metrics: v,
      baseline: baseline(m),
      scenarios: scenarios.map((s) => ({ ...s, result: evaluate(s.input) })),
      actions,
      disclosure:
        "Fictional merchant. Synthetic data. Modeled estimates. Advisory only.",
    });
  }
  function exportCSV() {
    csvExport([
      ["Metric", "Value", "Unit", "Period", "Source"],
      ["Revenue", v.revenue, "INR", "Final 7 fixture days", "Synthetic"],
      [
        "Average order",
        v.aov,
        "INR/order",
        "Final 7 fixture days",
        "Synthetic",
      ],
      ["Gross margin", v.margin, "Percent", "Final 7 fixture days", "Modeled"],
      ["Cash", m.cash, "INR", "Fixture snapshot", "Synthetic"],
      [
        "Health heuristic",
        v.score,
        "Points / 100",
        "Fixture snapshot",
        "Modeled",
      ],
      ...scenarios.flatMap((s) => {
        const r = evaluate(s.input);
        return [
          [`${s.name}: revenue`, r.revenue, "INR", "7-day scenario", "Modeled"],
          [
            `${s.name}: gross profit`,
            r.gross_profit,
            "INR",
            "7-day scenario",
            "Modeled",
          ],
        ];
      }),
    ]);
  }
  return (
    <>
      <div className="no-print">
        <PageHeading
          eyebrow="REPORTS & EXPORTS"
          title="A considered plan. Ready to share."
          description="Take the context, the numbers, and the caveats with you."
        >
          <button className="button" onClick={exportCSV}>
            <Table2 size={15} />
            Export CSV
          </button>
          <button className="button" onClick={exportJSON}>
            <FileJson size={15} />
            Export JSON
          </button>
          <button className="button primary" onClick={() => window.print()}>
            <Printer size={16} />
            Print / Save PDF
          </button>
        </PageHeading>
        <div className="info-banner">
          <Download size={16} />
          <p>
            Use your browser’s “Save as PDF” destination for a downloadable,
            print-optimized PDF. Demo reports include synthetic data
            disclosures.
          </p>
        </div>
      </div>
      <article className="report-document">
        <div className="report-top">
          <div>
            <span className="eyebrow">BUSINESS SHIELD / DECISION BRIEF</span>
            <h1>{m.name}</h1>
            <p>
              {m.category} · {m.location}
            </p>
          </div>
          <div>
            <Badge tone="accent">Demo Data</Badge>
            <p className="small">
              {report
                ? new Date(report.timestamp).toLocaleString("en-IN")
                : "No diagnostics run yet"}
            </p>
          </div>
        </div>
        <section>
          <h2>Executive summary</h2>
          <p>
            This fictional business recorded {money(v.revenue)} in revenue
            across {v.orders.toLocaleString("en-IN")} synthetic orders in the
            final seven days of the fixture (26 October–1 November 2026).
            Modeled gross margin is {v.margin.toFixed(1)}%. {v.atRisk} inventory
            categories are below the longest supplier lead time. Validate
            demand, supplier terms and stock counts before committing capital.
          </p>
        </section>
        <div className="report-metrics">
          <div>
            <span>Revenue · 7 days</span>
            <strong>{money(v.revenue)}</strong>
          </div>
          <div>
            <span>Cash · snapshot</span>
            <strong>{money(m.cash)}</strong>
          </div>
          <div>
            <span>Health heuristic</span>
            <strong>{v.score} / 100</strong>
          </div>
        </div>
        <section>
          <h2>Critical risks</h2>
          <ul>
            {m.risks.map((r) => (
              <li key={r}>{r}</li>
            ))}
          </ul>
          <p>
            Stock cover uses normalized category units. The health indicator is
            an equal-weight explanatory heuristic across revenue, margin, stock,
            liquidity and operations. It is not a financial rating.
          </p>
        </section>
        <section>
          <h2>Recommended decisions</h2>
          {report ? (
            report.recommendations.map((r, i) => (
              <div className="report-recommendation" key={r.id}>
                <h3>
                  {i + 1}. {r.title}
                </h3>
                <p>{r.summary}</p>
                <ul>
                  {r.steps.map((s) => (
                    <li key={s}>{s}</li>
                  ))}
                </ul>
                <p>
                  <strong>Evidence:</strong> {r.evidence.join(", ")} ·{" "}
                  {r.evidence_quality}
                </p>
                <p>
                  <strong>Assumptions:</strong> {r.assumptions.join(" ")}
                </p>
                <p>
                  <strong>Downside:</strong> {r.downside}{" "}
                  <strong>Contingency:</strong> {r.contingency}
                </p>
                <p>
                  <strong>{r.impact_type}:</strong> {r.impact}
                </p>
              </div>
            ))
          ) : (
            <p>
              Run diagnostics in the Intelligence Center to include a grounded
              recommendation brief.
            </p>
          )}
        </section>
        <section>
          <h2>Scenario comparisons · seven days</h2>
          {scenarios.length ? (
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Scenario</th>
                    <th>Revenue</th>
                    <th>Gross profit</th>
                    <th>Cash required</th>
                  </tr>
                </thead>
                <tbody>
                  {scenarios.map((s) => {
                    const r = evaluate(s.input);
                    return (
                      <tr key={s.id}>
                        <th>{s.name}</th>
                        <td>{money(r.revenue)}</td>
                        <td>{money(r.gross_profit)}</td>
                        <td>{money(r.cash_requirement)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p>No saved scenarios. Build one in the Decision Lab.</p>
          )}
          {scenarios.map((s) => (
            <details key={s.id}>
              <summary>{s.name} assumptions</summary>
              <p>{JSON.stringify(s.input)}</p>
            </details>
          ))}
        </section>
        <section>
          <h2>Action plan</h2>
          {actions.length ? (
            <ul>
              {actions.map((a) => (
                <li key={a.id}>
                  {a.title} — {a.status} · {a.owner} ·{" "}
                  {a.target_date || "No target date"}
                </li>
              ))}
            </ul>
          ) : (
            <p>No local actions created yet.</p>
          )}
        </section>
        <section className="report-disclosure">
          <h2>Provenance & model disclosure</h2>
          <p>
            {report?.disclosure ||
              "Deterministic demo. No AI provider invoked."}{" "}
            All merchant names, transactions, inventory, suppliers, weather and
            economic inputs are fictional. No bank accounts, competitor feeds or
            live-weather sources are connected.
          </p>
          <p>
            Scenario math assumes constant unit costs, user-supplied demand,
            cash sales and no tax, credit, returns or shrinkage. Forecast
            sensitivity is illustrative. Outputs support human review and do not
            execute transactions.
          </p>
          {report && (
            <details>
              <summary>Underlying scout evidence</summary>
              {report.agents.flatMap((a) =>
                a.observations.map((o) => (
                  <p key={o.id}>
                    <strong>{o.id}</strong> ({o.kind}): {o.text}
                  </p>
                )),
              )}
            </details>
          )}
        </section>
        <footer>
          Created by Abhishek Verma · axvrma.com · Independently maintained ·
          Business Shield 2.0
        </footer>
      </article>
      <Panel className="no-print report-help">
        <PanelHeading title="What’s in your export?" />
        <p>
          JSON contains complete inputs, analysis, scenarios, actions and
          provenance. CSV contains structured business and scenario metrics. The
          printable brief includes assumptions and risk review.
        </p>
      </Panel>
    </>
  );
}
