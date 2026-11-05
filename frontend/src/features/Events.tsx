import { Pause, Play, RotateCcw, Zap } from "lucide-react";
import { useState } from "react";
import { useApp } from "../app/state";
import { eventDefinitions, useEvents } from "../services/useEvents";
import { Badge, Panel, PanelHeading } from "../components/ui";
export default function Events() {
  const { merchant, addAction } = useApp(),
    sim = useEvents(merchant.id),
    [selected, select] = useState(0);
  return (
    <Panel className="events-panel">
      <PanelHeading
        title="Business signal feed"
        meta="Simulated Live Events"
        action={
          <Badge tone={sim.running ? "positive" : "muted"}>
            {sim.running ? "Running" : "Paused"}
          </Badge>
        }
      />
      <div className="event-controls">
        <button className="button small-button" onClick={sim.toggle}>
          {sim.running ? <Pause size={14} /> : <Play size={14} />}
          {sim.running ? "Pause" : "Start"}
        </button>
        <label className="inline-label">
          Speed
          <select
            aria-label="Event speed"
            value={sim.speed}
            onChange={(e) => sim.setSpeed(Number(e.target.value))}
          >
            <option value=".5">0.5×</option>
            <option value="1">1×</option>
            <option value="2">2×</option>
            <option value="4">4×</option>
          </select>
        </label>
        <button
          className="icon-button"
          aria-label="Reset events"
          onClick={sim.reset}
        >
          <RotateCcw size={15} />
        </button>
      </div>
      <div className="row event-trigger">
        <select
          aria-label="Event to simulate"
          value={selected}
          onChange={(e) => select(Number(e.target.value))}
        >
          {eventDefinitions.map((e, i) => (
            <option key={e[0]} value={i}>
              {e[0]}
            </option>
          ))}
        </select>
        <button
          className="icon-button accent"
          aria-label="Trigger event"
          onClick={() => sim.trigger(selected)}
        >
          <Zap size={17} />
        </button>
      </div>
      <p className="tiny muted">
        {sim.connection === "connected"
          ? "Isolated WebSocket stream"
          : sim.connection === "local"
            ? "Browser-local simulator"
            : `${sim.connection}; browser simulator available`}
        . Events prompt review; they do not change sales inputs.
      </p>
      <div className="timeline" aria-live="polite">
        {sim.events.length === 0 ? (
          <div className="event-empty">
            <span className="signal-orbit">
              <Zap size={23} />
            </span>
            <h3>A little foresight goes a long way.</h3>
            <p>
              Start the simulator or trigger a business event to explore what
              comes next.
            </p>
          </div>
        ) : (
          sim.events.map((e) => (
            <article key={e.id} className="event">
              <div className="row between">
                <Badge tone={e.severity === "High" ? "warning" : "accent"}>
                  {e.category}
                </Badge>
                <time>
                  {new Date(e.timestamp).toLocaleTimeString("en-IN", {
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </time>
              </div>
              <h3>{e.title}</h3>
              <p>{e.action}</p>
              <small>
                {e.source} · {e.metric} · {e.evidence}
              </small>
              <button
                className="text-link"
                onClick={() =>
                  addAction({
                    title: e.action,
                    description: `${e.title}. Simulated event affecting ${e.metric}. Evidence: ${e.evidence}.`,
                    category: e.category,
                  })
                }
              >
                Create review task →
              </button>
            </article>
          ))
        )}
      </div>
    </Panel>
  );
}
