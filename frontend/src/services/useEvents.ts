import { useCallback, useEffect, useRef, useState } from "react";
import { eventSchema, type BusinessEvent } from "../types";
import { getSession, wsBase } from "./api";
export const eventDefinitions = [
  [
    "Inventory shortage",
    "Inventory",
    "High",
    "Inventory cover",
    "Review a staged replenishment",
    "temporal-1",
  ],
  [
    "Supplier price increase",
    "Costs",
    "High",
    "Gross margin",
    "Compare supplier quotes before ordering",
    "macro-1",
  ],
  [
    "Low afternoon footfall",
    "Demand",
    "Medium",
    "Order volume",
    "Test a small display change",
    "spatial-1",
  ],
  [
    "Higher weekend demand",
    "Demand",
    "Medium",
    "Stock availability",
    "Model a smaller buffer order",
    "temporal-1",
  ],
  [
    "Expiring inventory",
    "Inventory",
    "High",
    "Inventory exposure",
    "Review expiry dates and a limited offer",
    "temporal-1",
  ],
  [
    "Unusual sales decline",
    "Sales",
    "High",
    "Revenue",
    "Check the synthetic sales assumptions",
    "temporal-1",
  ],
  [
    "Competitor pricing pressure",
    "Competition",
    "Medium",
    "Contribution margin",
    "Compare a discount with a no-discount alternative",
    "spatial-1",
  ],
];
export const reconnectDelay = (attempt: number) =>
  Math.min(1000 * 2 ** attempt, 30000);
export function useEvents(merchantId: string) {
  const [events, setEvents] = useState<BusinessEvent[]>([]),
    [running, setRunning] = useState(false),
    [speed, setSpeed] = useState(1),
    [connection, setConnection] = useState(wsBase ? "connecting" : "local");
  const ws = useRef<WebSocket | null>(null),
    index = useRef(0),
    sequence = useRef(0),
    status = useRef({ running, speed });
  useEffect(() => {
    status.current = { running, speed };
  }, [running, speed]);
  const emit = useCallback((selected: number) => {
    const [title, category, severity, metric, action, evidence] =
      eventDefinitions[selected];
    setEvents((old) =>
      [
        {
          id: `local-${++sequence.current}`,
          timestamp: new Date().toISOString(),
          title,
          category,
          severity,
          metric,
          action,
          evidence,
          source: "Simulated Event" as const,
        },
        ...old,
      ].slice(0, 40),
    );
  }, []);
  useEffect(() => {
    if (!wsBase) return;
    let alive = true,
      attempts = 0,
      timer: ReturnType<typeof setTimeout> | undefined;
    const connect = () => {
      if (!alive) return;
      const connectionId = crypto.randomUUID();
      const socket = new WebSocket(
        `${wsBase}/api/v1/events/stream?session=${getSession()}`,
      );
      ws.current = socket;
      socket.onopen = () => {
        if (!alive) {
          socket.close();
          return;
        }
        attempts = 0;
        setConnection("connected");
        socket.send(
          JSON.stringify({ command: "speed", speed: status.current.speed }),
        );
        socket.send(
          JSON.stringify({
            command: status.current.running ? "start" : "pause",
          }),
        );
      };
      socket.onmessage = (e) => {
        try {
          const parsed = eventSchema.safeParse(JSON.parse(e.data));
          if (parsed.success)
            setEvents((old) =>
              [
                { ...parsed.data, id: connectionId + ":" + parsed.data.id },
                ...old,
              ].slice(0, 40),
            );
        } catch {
          /* Malformed external frames are discarded. */
        }
      };
      socket.onerror = () => socket.close();
      socket.onclose = () => {
        if (!alive) return;
        ws.current = null;
        if (attempts >= 6) {
          setConnection("local");
          return;
        }
        setConnection("reconnecting");
        timer = setTimeout(connect, reconnectDelay(attempts++));
      };
    };
    connect();
    return () => {
      alive = false;
      clearTimeout(timer);
      ws.current?.close();
      ws.current = null;
    };
  }, [merchantId]);
  useEffect(() => {
    if (!running || connection === "connected") return;
    const timer = setInterval(
      () => emit(index.current++ % eventDefinitions.length),
      6000 / speed,
    );
    return () => clearInterval(timer);
  }, [running, speed, connection, emit]);
  function command(command: string, extra: Record<string, number> = {}) {
    if (ws.current?.readyState === WebSocket.OPEN)
      ws.current.send(JSON.stringify({ command, ...extra }));
  }
  return {
    events,
    running,
    speed,
    connection,
    toggle: () => {
      setRunning((r) => !r);
      command(running ? "pause" : "resume");
    },
    setSpeed: (n: number) => {
      setSpeed(n);
      command("speed", { speed: n });
    },
    trigger: (n: number) => {
      if (connection === "connected") command("trigger", { event: n });
      else emit(n);
    },
    reset: () => {
      setRunning(false);
      setEvents([]);
      index.current = 0;
      sequence.current = 0;
      command("reset");
    },
  };
}
