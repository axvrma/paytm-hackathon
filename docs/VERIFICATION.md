# Verification record

Verified locally on **5 November 2026**. Work remains local: no push, merge, deployment, DNS change or external infrastructure mutation was performed.

## Automated checks

| Check | Actual result |
| --- | --- |
| Backend pytest | **41 passed** |
| Backend Ruff lint / format | Passed |
| Frontend Vitest / React Testing Library | **22 passed**, 3 test files |
| Frontend ESLint | Passed |
| TypeScript project build | Passed, including browser-test sources |
| Vite production build | Passed |
| Full-stack Playwright | **13 passed**, Google Chrome, 3 workers |
| Standalone Playwright | **12 passed**, 1 intentional API-contract skip with no backend configured |
| Automated WCAG checks | No violations on 7 pages × 2 themes in settled-state scan and in full-stack browser tests |
| Responsive journey | Passed at **360, 390, 768, 1024 and 1440px**; landing/Decision Lab overflow checks and navigation exercised |
| Frontend npm audit | **0 known vulnerabilities**, including development dependencies |
| Locked backend pip-audit | **0 known vulnerabilities** |
| Docker backend build | Passed on local Docker Desktop / Linux ARM64 |
| Backend container runtime | Health endpoint returned 200; process ran as non-root UID 1000 |
| Docker frontend build | Passed; production TypeScript/Vite build also passed inside its isolated container |
| Compose configuration | `docker compose config --quiet` passed |
| CSP integrity | Theme initializer's SHA-256 matches the production HTML and Netlify header |
| Credential-pattern review | No matches in 104 source/document text files for the reviewed Google/GitHub/private-key patterns; not a comprehensive secret audit |

Backend tests cover independent financial examples, zero contribution/zero demand, bounded and invalid inputs, forecast boundaries, concurrent scout execution using a synchronization barrier, partial/all-scout failure, cancellation, provider success/failure/schema/evidence validation, final evidence evaluation, proposal-specific risk review, scoped records, action history, AI authentication and persistent budgets, rate limiting across app instances, request size limits, safe errors, retention/reset, WebSocket origins/isolation/playback and capability-log redaction and compatibility with Uvicorn’s structured access formatter. A real HTTP/WebSocket service check also confirmed successful requests, redacted session values and error-free logging.

Frontend tests cover deterministic engine parity, forecast boundaries, merchant selection, themes, local persistence recovery, blocked-session-storage recovery, action completion timestamps, reset, real local agent execution and cancellation, response validation/failures, local fallback, protected AI errors, event playback/cleanup, exponential socket reconnect with timer cleanup, and actual escaped CSV content/downloads.

Browser tests exercise the full landing → merchant selection → diagnostics → evidence → Decision Lab → saved scenario → action → persisted completion → JSON report journey. Additional checks cover duplicate/rename/compare/delete, manual action category/owner/date/notes/editing/filtering, isolated browser profiles, merchant assumptions, actual connected WebSocket transport, theme/reset, mobile navigation, modal keyboard focus return, automated accessibility and Python responses parsed by the frontend's own Zod schemas for all four merchants. They do not spend Gemini quota.

A test run caught an accessible-name issue in the chart's brief loading state; it now exposes a valid status role. Tests also drove a dialog focus-return fix. These failures were fixed before the reported final passing run.

## Lighthouse: measured public pages

Production Vite preview on localhost, Lighthouse **13.6.0**, headless Chrome **156**, mobile form factor, simulated mobile throttling. These are local lab snapshots, not field measurements or guarantees for a future deployment.

| Page | Performance | Accessibility | Best Practices | SEO |
| --- | --- | --- | --- | --- |
| `/` | **98** | **100** | **100** | **100** |
| `/story` | **98** | **100** | **100** | **100** |

Landing snapshot: FCP 0.8 s, LCP 2.4 s, TBT 0 ms, CLS 0. Story: FCP 0.8 s, LCP 2.3 s, TBT 0 ms, CLS 0. The initial run found contrast, heading/name and robots.txt issues; those were corrected before these measurements. Machine-readable environment/score snapshots: [lighthouse-results.json](lighthouse-results.json). Settled-page browser scan: [browser-qa.json](browser-qa.json). Automated accessibility is not a substitute for a complete manual assistive-technology audit.

Production main chunk: **395.10 kB raw / 121.18 kB gzip**. Chart library is loaded separately: **405.07 kB / 114.95 kB gzip**. Shared CSS: **51.19 kB / 10.62 kB gzip**. Pages and workspace shell are split into route chunks. These are individual chunk sizes, not total page-transfer claims. Font subsets are self-hosted and licensed.

Actual application captures: [landing](screenshots/landing.png), [dark workspace](screenshots/workspace.png), [light workspace](screenshots/workspace-light.png), [390px mobile](screenshots/mobile.png). A browser-rendered synthetic example brief is available in [sample-report.pdf](sample-report.pdf).

## Reproduce the full-stack browser check

Start FastAPI with the frontend origin allowed. With an unused frontend port, from `frontend/`:

```sh
E2E_API_BASE_URL=http://127.0.0.1:8000 \
E2E_BASE_URL=http://127.0.0.1:5174 \
VITE_API_BASE_URL=http://127.0.0.1:8000 \
VITE_WS_BASE_URL=ws://127.0.0.1:8000 \
npm run test:e2e
```

Include `http://127.0.0.1:5174` in the backend's `ALLOWED_ORIGINS` for that command. Tests start their Vite server automatically. Use an unused port or stop a prior dev server when changing environment variables. Standalone checks omit the API/Vite service variables; the optional direct contract test then skips intentionally. `node scripts/browser-qa.mjs` from `frontend/` captures screenshots and accessibility results against a running default port 5173 server. The script also accepts the documented Playwright Chromium channel environment switch. CI uses downloaded Chromium and runs the full-stack path; the remote workflow itself has not been executed in this local session.

## Verification limits and intentional boundaries

- **No live Gemini request was made.** The actual SDK response boundary, schema parsing, grounding, timeouts/fallback path, protected route and quota behavior were tested with provider doubles. Real configured-model availability, credentials, response quality, latency and costs remain to be verified by an authorized operator.
- No live weather, competitor, bank or merchant service is integrated. All inputs are synthetic and all financial results are modeled. This is intentional and visibly disclosed, not failed live connectivity.
- PDF uses the browser print pipeline, including a headless-generated example; an OS-native interactive Save as PDF dialog was not manually operated. CSV and JSON downloads were exercised.
- No hosted Netlify backend, production WSS/TLS, real DNS/custom domain, remote CI run, internet-facing load/penetration test or multi-host quota deployment was verified. Container builds and a backend runtime health/non-root check passed; a complete production reverse-proxy setup was not provisioned.
- Local browser checks used Google Chrome; Safari, Firefox and manual screen-reader coverage remain unverified. Responsive automated checks cover the named journey and viewport sizes, not every possible state on every device.
- The backend tests emit one upstream Starlette warning about the current httpx TestClient adapter's future deprecation. It does not affect the passing results; review that test adapter when updating dependencies.
- SQLite is a single-host demonstration store. Financial calculations use floating-point values with documented rounding and omit tax, financing, returns and shrinkage. The health score is an explained heuristic, not a validated business or lending assessment.
- Frontend actions/scenarios remain canonical browser-local state. Optional API action resources are independently scoped; cross-device action synchronization is not implemented or claimed.
