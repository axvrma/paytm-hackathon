import { useEffect, useRef, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Activity,
  CheckCircle2,
  LoaderCircle,
  Play,
  Square,
  ArrowDown,
  MapPin,
  CalendarDays,
  CloudRain,
  TrendingUp,
  Sparkles,
  ShieldAlert,
} from "lucide-react";
import { useApp } from "../app/state";
import { diagnose } from "../services/api";
import { agentNames } from "../services/demo";
import type { Agent, Merchant } from "../types";
import { Badge, PageHeading, Panel, PanelHeading } from "../components/ui";
import Recommendation from "../components/Recommendation";
import { useOutletContext } from "react-router-dom";
const icons = [
  MapPin,
  CalendarDays,
  CloudRain,
  TrendingUp,
  Sparkles,
  ShieldAlert,
];
export default function Intelligence() {
  const { merchant, state, addReport } = useApp(),
    { mode, token } = useOutletContext<{
      mode: "demo" | "ai";
      token: string;
    }>();
  const [agents, setAgents] = useState<Agent[]>([]),
    [filter, setFilter] = useState("all"),
    [selected, select] = useState("");
  const controller = useRef<AbortController | null>(null),
    report = state.reports.find(
      (r) => r.merchant_id === merchant.id && (!selected || r.id === selected),
    );
  useEffect(() => () => controller.current?.abort(), []);
  const mutation = useMutation({
    mutationFn: async (m: Merchant) => {
      controller.current?.abort();
      controller.current = new AbortController();
      setAgents([]);
      return diagnose(m, mode, token, controller.current.signal, (a) =>
        setAgents((old) => [...old, a]),
      );
    },
    onSuccess: (r) => {
      addReport(r);
      select(r.id);
    },
  });
  const active = mutation.isPending ? agents : report?.agents || [],
    recs =
      report?.recommendations.filter(
        (r) => !state.dismissed.includes(`${merchant.id}:${r.id}`),
      ) || [];
  return (
    <>
      <PageHeading
        eyebrow="INTELLIGENCE CENTER"
        title="Six perspectives. One considered decision."
        description="Inspect the signals, challenge the assumptions, and decide what deserves your attention."
      >
        <button
          className="button primary"
          disabled={mutation.isPending}
          onClick={() => mutation.mutate(merchant)}
        >
          {mutation.isPending ? (
            <LoaderCircle className="spin" size={16} />
          ) : (
            <Play size={16} />
          )}
          Run diagnostics
        </button>
        {mutation.isPending && (
          <button
            className="button"
            onClick={() => controller.current?.abort()}
          >
            <Square size={14} />
            Cancel
          </button>
        )}
      </PageHeading>
      {mutation.isError && (
        <div role="alert" className="error-banner">
          {mutation.error instanceof Error
            ? mutation.error.message
            : "Analysis failed. Please try again."}
        </div>
      )}
      <Panel>
        <PanelHeading
          title="Intelligence pipeline"
          meta="Four concurrent scouts → synthesis → adversarial review → evidence validation"
          action={
            <Badge
              tone={
                mutation.isPending ? "warning" : report ? "positive" : "muted"
              }
            >
              {mutation.isPending
                ? "Executing"
                : report
                  ? "Analysis complete"
                  : "Ready to analyze"}
            </Badge>
          }
        />
        <div className="pipeline">
          {agentNames.map((name, i) => {
            const a = active.find((x) => x.name === name),
              Icon = icons[i];
            return (
              <div key={name} className={`agent-card ${a ? "done" : ""}`}>
                <div className="row between">
                  <span className="agent-icon">
                    <Icon size={20} />
                  </span>
                  {a ? (
                    <CheckCircle2 size={15} className="positive-text" />
                  ) : (
                    <span className="agent-number">0{i + 1}</span>
                  )}
                </div>
                <h3>{name}</h3>
                <span className="small muted">
                  {a
                    ? `${a.status} · ${a.latency_ms} ms`
                    : mutation.isPending
                      ? "Awaiting result"
                      : "Not run"}
                </span>
              </div>
            );
          })}
        </div>
        <div className="pipeline-footer">
          <Activity size={15} />
          <p>
            {report?.disclosure ||
              "Execution appears when actual computation finishes. Demo rules do not call an LLM. No simulated loading sequence."}
          </p>
          <ArrowDown size={15} />
        </div>
      </Panel>
      {report && (
        <>
          <div className="section-heading">
            <div>
              <h2>Evidence, before advice.</h2>
              <p>
                Every source below comes from a synthetic fixture or an explicit
                assumption.
              </p>
            </div>
            <label className="inline-label">
              Observation filter
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="all">All observations</option>
                <option value="synthetic">Synthetic history</option>
                <option value="assumption">Assumptions</option>
              </select>
            </label>
          </div>
          <div className="evidence-grid">
            {report.agents.map((a) => (
              <Panel key={a.id}>
                <div className="row between">
                  <h3>{a.name}</h3>
                  <Badge>{a.evidence_quality}</Badge>
                </div>
                <p className="small muted">{a.purpose}</p>
                {a.observations
                  .filter((o) => filter === "all" || o.kind === filter)
                  .map((o) => (
                    <div
                      className="observation"
                      id={`evidence-${o.id}`}
                      key={o.id}
                    >
                      <span className="eyebrow">
                        {o.kind} · {o.id}
                      </span>
                      <p>{o.text}</p>
                    </div>
                  ))}
                <details className="trace">
                  <summary>Execution trace</summary>
                  <dl>
                    <dt>Input</dt>
                    <dd>{a.input_summary}</dd>
                    <dt>Source</dt>
                    <dd>{a.source}</dd>
                    <dt>Output</dt>
                    <dd>{a.output}</dd>
                    <dt>Timestamp</dt>
                    <dd>{a.timestamp}</dd>
                    <dt>Latency</dt>
                    <dd>{a.latency_ms} ms</dd>
                    <dt>Validation</dt>
                    <dd>
                      {a.errors.length
                        ? a.errors.join(" ")
                        : "Schema and evidence checks passed"}
                    </dd>
                  </dl>
                </details>
              </Panel>
            ))}
          </div>
          <div className="section-heading">
            <div>
              <h2>Recommended next moves</h2>
              <p>Advisory decisions. Every action stays in your hands.</p>
            </div>
            <Badge tone="accent">
              {report.mode === "ai"
                ? "AI-Assisted Recommendation"
                : "Deterministic analysis"}
            </Badge>
          </div>
          <div className="recommendation-grid three">
            {recs.map((r) => (
              <Recommendation key={r.id} item={r} />
            ))}
          </div>
          {!recs.length && (
            <p>
              All recommendations dismissed. Reset the demo to restore them.
            </p>
          )}
          <Panel className="conflict-panel">
            <h3>Conflicting signals</h3>
            {report.conflicts.map((c) => (
              <p key={c}>{c}</p>
            ))}
          </Panel>
        </>
      )}
      <Panel className="history-panel">
        <PanelHeading
          title="Analysis history"
          meta="Stored in this browser · up to 40 recent analyses"
        />
        {state.reports
          .filter((r) => r.merchant_id === merchant.id)
          .map((r) => (
            <button
              className="history-row"
              key={r.id}
              onClick={() => select(r.id)}
            >
              <span>{new Date(r.timestamp).toLocaleString("en-IN")}</span>
              <Badge>{r.mode}</Badge>
              <span>{r.recommendations.length} recommendations</span>
              <span>Inspect →</span>
            </button>
          ))}
      </Panel>
    </>
  );
}
