import { z } from "zod";
import {
  reportSchema,
  resultSchema,
  type Agent,
  type Merchant,
  type ScenarioInput,
} from "../types";
import { runLocal } from "./demo";
const base = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(
  /\/$/,
  "",
);
export const backendConfigured = Boolean(base);
let volatileSession: string | undefined;
export function getSession(): string {
  try {
    let id = sessionStorage.getItem("shield-session");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("shield-session", id);
    }
    volatileSession = id;
    return id;
  } catch {
    return (volatileSession ||= crypto.randomUUID());
  }
}
export async function request<T>(
  path: string,
  schema: z.ZodType<T>,
  body?: unknown,
  signal?: AbortSignal,
  token?: string,
): Promise<T> {
  const response = await fetch(`${base}${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      "X-Demo-Session": getSession(),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    signal: signal
      ? AbortSignal.any([signal, AbortSignal.timeout(25000)])
      : AbortSignal.timeout(25000),
  });
  if (!response.ok)
    throw new Error(
      response.status === 401
        ? "AI access denied. Check the operator token."
        : response.status === 429
          ? "Request limit reached. Try again later."
          : `Service unavailable (${response.status}). Demo analysis is available locally.`,
    );
  return schema.parse(await response.json());
}
export async function diagnose(
  m: Merchant,
  mode: "demo" | "ai",
  token: string,
  signal: AbortSignal,
  onAgent: (a: Agent) => void,
) {
  if (!base) {
    if (mode === "ai") throw new Error("Configure a backend to use AI mode.");
    return runLocal(m, signal, onAgent);
  }
  try {
    return await request(
      "/api/v1/diagnostics",
      reportSchema,
      { merchant: m, mode },
      signal,
      token,
    );
  } catch (error) {
    if (mode === "ai" || signal.aborted) throw error;
    const report = await runLocal(m, signal, onAgent);
    return {
      ...report,
      mode: "fallback" as const,
      disclosure:
        "Backend unavailable or response rejected. Browser-local deterministic analysis used; no AI provider invoked.",
    };
  }
}
export async function serverEvaluate(
  input: ScenarioInput,
  signal: AbortSignal,
) {
  return request("/api/v1/scenarios/evaluate", resultSchema, input, signal);
}
export const wsBase =
  (import.meta.env.VITE_WS_BASE_URL as string | undefined)?.replace(
    /\/$/,
    "",
  ) || (base ? base.replace(/^http/, "ws") : undefined);

export function resetWorkspaceSession() {
  const session = getSession();
  volatileSession = crypto.randomUUID();
  try {
    sessionStorage.removeItem("shield-session");
  } catch {
    /* In-memory sessions work when storage is disabled. */
  }
  if (base)
    void fetch(`${base}/api/v1/session`, {
      method: "DELETE",
      headers: { "X-Demo-Session": session },
      signal: AbortSignal.timeout(5000),
    }).catch(() => {
      /* Server demo records also expire after seven days. */
    });
}
