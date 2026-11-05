import { useState } from "react";
import { Plus, Trash2, Pencil, CheckCircle2 } from "lucide-react";
import { useApp } from "../app/state";
import { statuses, type Action } from "../types";
import { Badge, Empty, Modal, PageHeading, Panel } from "../components/ui";
export default function Actions() {
  const { state, merchant, addAction, updateAction, deleteAction } = useApp(),
    [filter, setFilter] = useState("All"),
    [sort, setSort] = useState("priority"),
    [editing, edit] = useState<Action | null | undefined>(undefined);
  const all = state.actions.filter((a) => a.merchant_id === merchant.id),
    rank = { High: 0, Medium: 1, Low: 2 };
  const actions = all
    .filter((a) => filter === "All" || a.status === filter)
    .sort((a, b) =>
      sort === "priority"
        ? rank[a.priority] - rank[b.priority]
        : (a.target_date || "9999").localeCompare(b.target_date || "9999"),
    );
  return (
    <>
      <PageHeading
        eyebrow="ACTION CENTER"
        title="Good decisions deserve a follow-through."
        description="A small plan, a clear owner, and one next step. All actions stay in this local workspace."
      >
        <button
          className="button primary"
          onClick={(e) => {
            e.currentTarget.focus();
            edit(null);
          }}
        >
          <Plus size={16} />
          New action
        </button>
      </PageHeading>
      <div className="action-summary">
        {statuses.map((s) => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            aria-pressed={filter === s}
          >
            <strong>{all.filter((a) => a.status === s).length}</strong>
            <span>{s}</span>
          </button>
        ))}
      </div>
      <div className="section-heading">
        <label className="inline-label">
          Status
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option>All</option>
            {statuses.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
        </label>
        <label className="inline-label">
          Sort by
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="priority">Priority</option>
            <option value="date">Target date</option>
          </select>
        </label>
      </div>
      {!actions.length ? (
        <Panel>
          <Empty title="Make room for the next right thing.">
            <p>Create an action or turn a recommendation into a task.</p>
            <button
              className="button"
              onClick={(e) => {
                e.currentTarget.focus();
                edit(null);
              }}
            >
              <Plus size={15} />
              Create an action
            </button>
          </Empty>
        </Panel>
      ) : (
        <div className="actions-list">
          {actions.map((a) => (
            <Panel key={a.id}>
              <div className="action-row">
                <span
                  className={`action-status-icon ${a.status === "Completed" ? "positive-text" : ""}`}
                >
                  <CheckCircle2 size={23} />
                </span>
                <div className="action-body">
                  <div className="row wrap">
                    <h3>{a.title}</h3>
                    <Badge tone={a.priority === "High" ? "warning" : "muted"}>
                      {a.priority}
                    </Badge>
                    <Badge>{a.category}</Badge>
                  </div>
                  <p className="preserve-lines">{a.description}</p>
                  <span className="small muted">
                    {a.owner} ·{" "}
                    {a.target_date ? `Due ${a.target_date}` : "No target date"}
                    {a.completed_at
                      ? ` · Completed ${new Date(a.completed_at).toLocaleDateString("en-IN")}`
                      : ""}
                  </span>
                </div>
                <div className="row wrap">
                  <select
                    aria-label={`Status for ${a.title}`}
                    value={a.status}
                    onChange={(e) =>
                      updateAction({
                        ...a,
                        status: e.target.value as Action["status"],
                      })
                    }
                  >
                    {statuses.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    className="icon-button"
                    aria-label={`Edit ${a.title}`}
                    onClick={(e) => {
                      e.currentTarget.focus();
                      edit(a);
                    }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    className="icon-button"
                    aria-label={`Delete ${a.title}`}
                    onClick={() => deleteAction(a.id)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              <details className="action-history">
                <summary>Notes & history</summary>
                <p>{a.notes || "No notes yet."}</p>
                <ul>
                  {a.history.map((h, i) => (
                    <li key={i}>{h}</li>
                  ))}
                </ul>
                {a.recommendation_id && (
                  <p>Related recommendation: {a.recommendation_id}</p>
                )}
              </details>
            </Panel>
          ))}
        </div>
      )}
      {editing !== undefined && (
        <Modal
          title={editing ? "Edit action" : "Create action"}
          onClose={() => edit(undefined)}
        >
          <form
            className="form-stack"
            onSubmit={(e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                data = {
                  title: String(f.get("title")).trim(),
                  description: String(f.get("description")),
                  owner: String(f.get("owner")),
                  category: String(f.get("category")),
                  target_date: String(f.get("target_date")),
                  priority: String(f.get("priority")) as Action["priority"],
                  status: String(f.get("status")) as Action["status"],
                  notes: String(f.get("notes")),
                };
              if (!data.title) return;
              if (editing) updateAction({ ...editing, ...data });
              else addAction(data);
              edit(undefined);
            }}
          >
            <label>
              Title
              <input
                name="title"
                required
                maxLength={120}
                defaultValue={editing?.title}
              />
            </label>
            <label>
              Description
              <textarea
                name="description"
                maxLength={2000}
                rows={3}
                defaultValue={editing?.description}
              />
            </label>
            <label>
              Category
              <input
                name="category"
                maxLength={80}
                defaultValue={editing?.category || "Operations"}
              />
            </label>
            <div className="parameter-grid">
              <label>
                Owner
                <input
                  name="owner"
                  maxLength={80}
                  defaultValue={editing?.owner || "Store owner"}
                />
              </label>
              <label>
                Target date
                <input
                  name="target_date"
                  type="date"
                  defaultValue={editing?.target_date}
                />
              </label>
              <label>
                Priority
                <select
                  name="priority"
                  defaultValue={editing?.priority || "Medium"}
                >
                  {["High", "Medium", "Low"].map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label>
                Status
                <select
                  name="status"
                  defaultValue={editing?.status || "Planned"}
                >
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
            <label>
              Notes
              <textarea
                name="notes"
                maxLength={4000}
                defaultValue={editing?.notes}
              />
            </label>
            <button className="button primary" type="submit">
              Save action
            </button>
            <p className="tiny muted">
              This creates a local task. No external systems are changed.
            </p>
          </form>
        </Modal>
      )}
    </>
  );
}
