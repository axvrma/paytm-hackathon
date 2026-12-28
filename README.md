# Business Shield 2.0

**Your AI Virtual COO.** See what's coming. Know what to do.

A decision workspace for Indian MSMEs: inspect business signals, compare a proposed decision against its baseline, challenge the downside, and turn recommendations into a practical action plan.

[Engineering case study](docs/ORIGIN.md) · [Architecture](docs/ARCHITECTURE.md) · [Demo guide](docs/DEMO_MODE.md) · [Deployment](docs/DEPLOYMENT.md) · [Verification results](docs/VERIFICATION.md)

## From an eight-hour prototype

Created by **Abhishek Verma** during a same-day, eight-hour Paytm Hackathon challenge. The original Track 2 entry was selected among the **Top 8 out of 450 projects**, qualifying for the final round, and was appreciated by Paytm's senior technology leadership. These historical details are creator supplied.

The original prototype demonstrated a six-agent concept, Gemini synthesis, synthetic scouting inputs, recommendations, adversarial analysis and a WebSocket action feed. Business Shield 2.0 is a **subsequent modernization**, not work completed in that eight-hour window. The project is independently maintained and does not imply official Paytm ownership, affiliation, certification or endorsement.

## Preview

![Business Shield landing page](docs/screenshots/landing.png)
![Business Shield workspace](docs/screenshots/workspace.png)

Screenshots are captured from the implemented application with fictional merchant data. See the interactive local demo for full workflows. No hosted demo or custom domain has been deployed or verified in this change.

## Explore without setup beyond the frontend

Requirements: **Node 22.12+ (Node 24 recommended)**; npm. The Python service is optional for the public demo.

```sh
cd frontend
npm ci
npm run dev
```

If you use nvm, run `nvm use` in the repository root first. Open `http://localhost:5173`. Choose **Explore Live Demo**. No account, API key or bank connection is needed.

Four clearly fictional merchants are included: a grocery store in HSR Layout, a café in Koramangala, an apparel store in Gurugram, and an electronics retailer in Bengaluru. Data covers **5 October–1 November 2026**. Dashboard metrics use the final seven fixture days; they are never described as today's actual revenue.

### Product workflows

- **Overview:** scenario-derived revenue, order value, margin, cash, stock risks and an explained health heuristic. Six chart views include revenue, demand estimates, stock cover, cash flow, category allocation and a prior-week backtest, with tabular alternatives.
- **Intelligence:** inspect all six agents, inputs, sources, evidence, actual execution durations, errors, conflicts and analysis history. Recommendations disclose assumptions, downside, alternatives and contingencies.
- **Decision Lab:** edit eight parameters; compare baseline/proposed/difference; inspect a lower-demand outcome; save, duplicate, rename, delete and compare scenarios; create review actions.
- **Action Center:** manual and recommendation-linked actions, owner, dates, notes, priority, status, completion timestamps, filters, sorting and change history.
- **Events:** start, pause/resume, reset, speed controls and seven manually selectable synthetic events. Browser-local by default; isolated WebSockets when configured. Events prompt review rather than silently modifying the dataset.
- **Reports:** print-optimized decision brief, browser **Save as PDF**, CSV metrics and complete JSON exports.
- **Public pages:** `/` introduces the product and finalist achievement; `/story` distinguishes the original prototype from the modern engineering work.
- **Settings:** fully styled dark/light themes; merchant price, cost, cash, sales and inventory assumptions; explicit demo/AI selection when a backend is configured; visible Reset Demo control.

## Full-stack development

Requirements: Python 3.11+ (3.13 recommended).

```sh
python3 -m venv .venv
.venv/bin/pip install -r backend/requirements.lock
.venv/bin/pip install -e './backend[test]'
cp .env.example .env
.venv/bin/uvicorn app.main:app --reload --port 8000
```

In another terminal, create `frontend/.env.local`:

```dotenv
VITE_API_BASE_URL=http://localhost:8000
VITE_WS_BASE_URL=ws://localhost:8000
```

Then run the frontend. Vite reads these variables at startup/build; restart after changes. The root `.env` configures the backend and Compose, not Vite. OpenAPI: `http://localhost:8000/docs`. Health: `/api/v1/health`.

```sh
docker compose up --build
```

Compose runs Vite on 5173 and FastAPI on 8000, with a persistent backend SQLite volume. The frontend Dockerfile is a **development server**. Production frontend hosting uses the static Vite build on Netlify.

## Six-agent architecture

```mermaid
flowchart TD
  A[Validated merchant context] --> B{Concurrent scouts}
  B --> S[Spatial]
  B --> T[Temporal]
  B --> C[Climate]
  B --> M[Macro-Economics]
  S --> E[Evidence aggregation]
  T --> E
  C --> E
  M --> E
  E --> Y[Master Synthesizer: rules or protected Gemini]
  Y --> D[Adversarial review of actual proposals]
  D --> V[Structured decision report]
  V --> L[Decision Lab: deterministic financial math]
  V --> W[Browser-local action workflow]
```

React/TypeScript/Vite, React Router, TanStack Query, Zod, Recharts and Lucide. FastAPI/Pydantic, async scout orchestration, isolated event streams, SQLite session records and an asynchronous Google GenAI adapter. Track 1 is removed from the active working tree; historical Git commits are untouched.

## Demo versus AI

| Capability | Default demo | Protected AI mode |
| --- | --- | --- |
| Merchant inputs | Synthetic fixtures + local edits | Same explicit inputs |
| Scouts | Deterministic rules/scenarios | Same rules; no external feeds implied |
| Recommendation synthesis | Deterministic grounded rules | Gemini structured output, evidence validation |
| Adversarial review | Proposal-specific deterministic critique | Reviews Gemini proposals and supplied contingencies |
| Financial calculations | Explicit browser equations | Same equations; backend validation available |
| Failures | Complete standalone experience | Safe error or labeled deterministic fallback |

AI requires **both** `GEMINI_API_KEY` and a random `AI_ACCESS_TOKEN` of at least 32 characters. The operator enters the access token in Settings; it stays in memory, never local storage. It is an access credential, not the Gemini API key. Do not embed either in Vite variables. AI access is not intended to be distributed to public visitors. Requests have per-session limits, an atomic persistent daily budget, bounded output and a provider timeout. Public demo access remains credential free.

## Configuration

See [.env.example](.env.example) for `APP_ENV`, `ALLOWED_ORIGINS`, `DATABASE_PATH`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `AI_ACCESS_TOKEN`, `AI_DAILY_LIMIT`, `VITE_API_BASE_URL` and `VITE_WS_BASE_URL`. Explicit origins are required; production origins must use HTTPS. Leave frontend service URLs blank for standalone operation.

## Verification

```sh
# From the repository root
.venv/bin/pytest backend/tests
.venv/bin/ruff check backend
.venv/bin/ruff format --check backend
.venv/bin/pip-audit -r backend/requirements.lock

# From frontend/
npm run lint
npm run typecheck
npm test
npm run build
npm run test:e2e
npm audit
```

Browser tests use installed Google Chrome locally. For CI or a machine without Chrome: `npx playwright install --with-deps chromium`, then `PLAYWRIGHT_CHANNEL=chromium npm run test:e2e`. To enable the Python/browser contract test with a running backend, set `E2E_API_BASE_URL=http://127.0.0.1:8000`. To also exercise the full-stack UI, start Vite with matching `VITE_API_BASE_URL` and `VITE_WS_BASE_URL`; restart an existing dev server when changing its environment. CI starts the backend and runs this full-stack path.

Tests include the landing → merchant → diagnostics → scenario → action → export journey and responsive checks at 360, 390, 768, 1024 and 1440 pixels. Both engines use shared, independently specified financial test cases in `tests/scenario-cases.json` (mirrored into `frontend/tests/` for independent packaging, with a drift check).

## Deployment

`netlify.toml` builds `frontend/dist`, supplies SPA routing and security headers. Netlify static hosting **does not run FastAPI or WebSockets**. The backend Dockerfile can run on a Python/Docker host with a persistent volume; configure its HTTPS URL separately. See [deployment instructions](docs/DEPLOYMENT.md).

`business-shield.axvrma.com` is a suggested configurable domain, not a claimed live deployment. No push, merge, infrastructure change or deployment is part of this local implementation.

## Boundaries and limitations

All fixture data is synthetic. No live weather, bank connection, neighborhood monitoring, verified merchant ROI or external action execution is included. The health score is a documented heuristic, forecasts are weekday-based estimates, and demand bands are sensitivity examples rather than statistical confidence intervals. The model omits tax, credit, shrinkage, returns and price elasticity. PDF export uses the browser print dialog. Browser actions/scenarios are canonical local data; optional API action records are separate session-scoped API resources rather than cross-device synchronization.

SQLite budgets work across processes sharing the same local database. A multi-host deployment needs a shared transactional store and edge request/connection controls before scaling. See [security boundaries](docs/SECURITY.md) and [actual verification](docs/VERIFICATION.md), including checks that were not performed.

## Roadmap

Authorized weather-provider integrations; merchant-controlled imports with consent and validation; currency-safe minor-unit accounting; richer demand calibration; authenticated multi-tenant persistence if needed; provider eval datasets and load testing. These are future work, not implied capabilities.

## Creator

[Abhishek Verma](https://axvrma.com) · [GitHub repository](https://github.com/axvrma/paytm-hackathon).

## License

Licensed under the [Apache License 2.0](LICENSE). Copyright 2026 [Abhishek Verma](https://axvrma.com).

You are welcome to use, change and share this code. If you redistribute it or something built from it, keep the license and the attribution in [NOTICE](NOTICE), and state what you changed. Suggested credit:

> Based on [Business Shield](https://github.com/axvrma/paytm-hackathon) by [Abhishek Verma](https://axvrma.com)

Bundled fonts keep their own [SIL Open Font Licenses](frontend/public/fonts). Paytm names and marks belong to their owner; the license grants no rights to them. The [original README](docs/ORIGINAL_PROTOTYPE.md) is retained as historical prototype documentation and is not the current setup guide.
