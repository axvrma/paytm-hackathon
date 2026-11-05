# Architecture

The public demo is a static React application with browser-local persistence. It operates independently of Python or external credentials. An optional FastAPI service executes matching diagnostics/scenario contracts and offers session-scoped report/action resources and isolated WebSockets.

```mermaid
flowchart LR
  P[Landing and story] --> R[React Router workspace]
  F[Synthetic merchant fixtures] --> R
  R <--> L[Versioned localStorage]
  R --> B[Browser deterministic engines]
  R -. configured .-> A[FastAPI v1]
  A --> O[Concurrent scout orchestrator]
  O --> G[Evidence validation and synthesis]
  G -. protected operator mode .-> AI[Google GenAI adapter]
  A --> N[Independent numerical engines]
  A --> DB[(Session-scoped SQLite)]
  R -. configured .-> WS[Connection-local WebSocket simulator]
```

## Source layout

- `frontend/src/app`: validated persisted state and React provider.
- `frontend/src/features`: overview, intelligence, decisions, actions, events, reports, landing and case study.
- `frontend/src/components`: shell, dialogs, recommendation presentation and lazy-loaded charts.
- `frontend/src/services`: validated API client, local analysis, simulator and safe exports.
- `frontend/src/lib/engine.ts`: pure scenario, health, forecast and formatting functions.
- `backend/app/api`: versioned HTTP endpoints and isolated event protocol.
- `backend/app/agents`: scouts, synthesis and proposal-specific adversarial review.
- `backend/app/services`: orchestration, provider boundary and numerical models.
- `backend/app/models`: strict Pydantic contracts; `core`: configuration, sessions and body limits.
- `backend/app/repositories`: parameterized SQLite storage, atomic rate windows and cost budgets.

## Contracts and persistence

The API base URL is an **origin** (no `/api/v1` suffix). The frontend validates incoming diagnostics/results and stream events with Zod. Models use matching snake_case fields. Request cancellation combines unmount cancellation with a 25-second timeout. TanStack Query deduplicates and caches scenario checks; mutations execute diagnostics. Charts and page features are split into lazy chunks.

Demo actions and saved scenarios are canonical in `business-shield-v2` localStorage. Browser reports retain 40 runs, actions 250 and scenarios 100. Merchant selection, overrides, theme and dismissals are persisted. Invalid storage is discarded safely. A UUIDv4 session capability lives in sessionStorage; backend rows are always queried by `(session,kind,id)`. The API never returns another session's records. This is a disposable demo capability, not account authentication. Data is not synchronized across devices or browser tabs.

When configured, diagnostics are executed and stored by the backend, then copied into local history. Standalone demo runs use browser rules. Backend failure in demo mode produces a disclosed local fallback. AI errors do not silently switch the user's selected mode; a returned provider fallback is explicitly labeled. Backend action routes are independently usable session resources; UI tasks remain local, avoiding a misleading partial synchronization feature.

## Execution and failure semantics

Four scouts execute via `asyncio.gather`, each with a two-second deadline and isolated error handling. Cancelling the outer task propagates to its child tasks. Synthesis aggregates only successful evidence. If all scouts fail, a missing-evidence observation supports an explicit data-collection recommendation. Gemini uses one bounded SDK request with a 12-second transport/14-second orchestration deadline and at most 4,000 output tokens; no automatic retry amplification. The adversarial stage inspects the actual selected proposals, not a preloaded unrelated competitor story.

Local pipeline visualization reports actual completed computations, without fake delays or animated claims of live collection. Backend mode shows the validated final results when the response arrives; it is not a live server trace stream.

WebSockets use connection-local sequence and playback variables. Commands are bounded and validated. Cleanup cancels browser reconnect timers and closes sockets. Exponential backoff stops after six failed retries; browser-local playback keeps the demo usable. See [agent design](AGENTS.md) and [security](SECURITY.md).

## Operational constraints

SQLite is suitable for a modest single-host demo. Its short synchronous operations can contend under load. Budgets and HTTP limits persist across processes only when they share the same database file. Horizontal scaling requires a shared transactional database/rate limiter. Dependency locks, CI and container configuration make deployment reviewable; they do not substitute for load tests, live provider validation or operational monitoring.
