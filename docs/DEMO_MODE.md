# The credential-free demo

1. Run `npm ci && npm run dev` inside `frontend/` with Node 24.
2. Open `/`, view the creator-supplied finalist story, and choose **Explore Live Demo**.
3. Select Green Basket, Third Place Café, Thread & Form or Circuit House. Every entity and transaction is fictional.
4. Run diagnostics in Intelligence. Inspect source observations, execution details, recommendations and contingencies. Expand evidence links to jump to the underlying observations.
5. Create a local action from a recommendation or use **Model decision** to open a relevant scenario preset.
6. Change financial assumptions in Decision Lab. Results update immediately. Save, duplicate, rename and compare up to three saved alternatives.
7. Create a scenario review action, add an owner/date/notes, move it through the workflow and inspect its history.
8. In Overview, trigger an event or start playback. Pause, speed up or reset it. Events are explicitly simulated and do not silently change sales/inventory assumptions. Create a review task from an event.
9. Export report metrics as CSV, full data as JSON, or print/save a PDF through the browser.
10. Use **Reset Demo** in the sidebar to clear local edits, reports, actions and scenarios. A confirmation protects accumulated local work from accidental loss.

Default data is fixed to 5 October–1 November 2026, rather than pretending to be current live information. Editing merchant assumptions clears its derived analyses so an old report cannot be mixed with new inputs. Existing action items and saved scenarios remain available for review. Forecast dates follow the fixture; analysis/event timestamps reflect execution time. The dashboard's final seven-day period is labeled explicitly.

## Persistence and privacy

Data stays in the current browser's origin-local `business-shield-v2` storage. No account, payment information or real customers are required. Separate browsers have separate local data. People sharing the same browser/origin share that demo workspace; this is not authentication. Storage errors fall back to in-memory operation with a notification. Invalid/incompatible persisted objects are reset safely. Up to 40 reports, 250 actions and 100 scenarios are retained.

When FastAPI is configured, sessionStorage holds a random UUIDv4 capability. Requests use `X-Demo-Session`; WebSockets send it in a query parameter. Backend records are scoped to that capability. Do not treat this disposable access capability as a real merchant identity. Reset rotates it and best-effort deletes its server records. Backend retention removes old demo records; nothing is synchronized between local action/scenario state and separate API action resources.

## Standalone and backend behavior

Leave `VITE_API_BASE_URL` / `VITE_WS_BASE_URL` blank for standalone use. A configured backend handles diagnostics and checks debounced scenario math. If demo diagnostics fail or fail schema validation, the browser uses its deterministic local implementation and discloses the fallback. AI mode requires an operator access token and returns clear authorization/configuration errors. It is never enabled automatically for public visitors.

WebSocket state is per connection. Browser reconnect uses delays of 1, 2, 4, 8, 16 and 30 seconds, then stops reconnecting. Browser-local simulation remains available. Switching merchants/unmounting cleans up timers and sockets. Playback progress is intentionally transient; business actions/scenarios are persisted.

The weather scenario is synthetic. All recommendations are advisory. Task buttons never pay, refund, change live prices, contact customers or update external merchant systems.
