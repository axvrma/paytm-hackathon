import { Check, ChevronRight, X } from "lucide-react";
import { Link } from "react-router-dom";
import { useApp } from "../app/state";
import { Badge } from "./ui";
import type { Recommendation as Rec } from "../types";
export default function Recommendation({
  item,
  compact = false,
}: {
  item: Rec;
  compact?: boolean;
}) {
  const { state, merchant, addAction, dismiss } = useApp();
  const existing = state.actions.some(
    (a) => a.merchant_id === merchant.id && a.recommendation_id === item.id,
  );
  return (
    <article className="recommendation">
      <div className="rec-top">
        <Badge tone={item.priority === "High" ? "warning" : "accent"}>
          {item.priority} priority
        </Badge>
        <span className="muted small">{item.category}</span>
      </div>
      <h3>{item.title}</h3>
      <p>{item.summary}</p>
      {!compact && (
        <details>
          <summary>
            Inspect evidence & contingency <ChevronRight size={14} />
          </summary>
          <div className="rec-detail">
            <strong>Suggested steps</strong>
            <ol>
              {item.steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ol>
            <strong>Why this action</strong>
            <p>{item.reasoning}</p>
            <strong>Evidence references</strong>
            <div className="row wrap">
              {item.evidence.map((e) => (
                <a className="badge accent" key={e} href={`#evidence-${e}`}>
                  {e}
                </a>
              ))}
            </div>
            <p>
              Evidence quality: {item.evidence_quality}. Source observations are
              synthetic.
            </p>
            <strong>Assumptions</strong>
            <ul>
              {item.assumptions.map((a) => (
                <li key={a}>{a}</li>
              ))}
            </ul>
            <strong>{item.impact_type}</strong>
            <p>{item.impact}</p>
            <div className="risk-box">
              <strong>What could go wrong?</strong>
              <p>{item.downside}</p>
              <strong>Contingency</strong>
              <p>{item.contingency}</p>
              <strong>Alternative</strong>
              <p>{item.alternative}</p>
            </div>
          </div>
        </details>
      )}
      <div className="rec-actions">
        <button
          className="button small-button"
          disabled={existing}
          onClick={() =>
            addAction({
              title: item.title,
              description: item.steps.join("\n"),
              priority: item.priority,
              category: item.category,
              recommendation_id: item.id,
            })
          }
        >
          <Check size={14} />
          {existing ? "Added to actions" : "Create action"}
        </button>
        <Link
          className="button ghost small-button"
          to={`/app/decisions?preset=${item.id}`}
        >
          Model decision
        </Link>
        <button
          className="icon-button"
          aria-label={`Dismiss ${item.title}`}
          onClick={() => dismiss(item.id)}
        >
          <X size={16} />
        </button>
      </div>
    </article>
  );
}
