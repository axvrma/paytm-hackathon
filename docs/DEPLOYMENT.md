# Deployment readiness

No remote infrastructure, DNS, repository push, merge or deployment is performed by this implementation. `business-shield.axvrma.com` is a suggested domain only.

## Independent static frontend on Netlify

Connect the repository and use the checked-in `netlify.toml`: base `frontend`, Node 24, command `npm ci && npm run build`, publish `dist`. The SPA redirect supports `/story` and `/app/*` deep links. A standalone public demo needs **no service URL or secrets**.

For full-stack mode, set build variables to the backend's public origin:

```dotenv
VITE_API_BASE_URL=https://your-python-service.example
VITE_WS_BASE_URL=wss://your-python-service.example
```

Do not include `/api/v1` in these base values. Rebuild after changes. Never set `VITE_GEMINI_API_KEY` or embed operator credentials in the bundle. The backend access token is entered manually by an authorized operator in Settings and stays in React memory. Anonymous visitors should use Demo Mode.

Netlify static hosting cannot run the long-lived Python/WebSocket service. There is no broken static-host backend proxy or pretend Netlify Python runtime configuration.

Security headers deny framing and sensitive browser capabilities. The CSP allows only self-hosted scripts/fonts/images plus configured-service-compatible HTTPS/WSS connections; tighten `connect-src` to the exact backend origin after selecting a domain. The small theme-initialization inline script is explicitly hashed. Font files are self-hosted Latin variable subsets with upstream SIL licenses. Asset caching is immutable only for fingerprinted `/assets/*`; the HTML is not cached as immutable.

## Docker-compatible backend host

From the repository root:

```sh
docker build -t business-shield-api ./backend
docker run --rm -p 8000:8000 \
  -e APP_ENV=production \
  -e ALLOWED_ORIGINS=https://your-frontend.example \
  -e DATABASE_PATH=/data/shield.db \
  -v shield-data:/data \
  business-shield-api
```

The backend binds `0.0.0.0:8000`, runs as a non-root user, has a healthcheck and bounded WebSocket frame size/concurrency. Suitable hosting is a Docker/Python web service with persistent local disk, HTTPS termination and WebSocket upgrade support (for example a single-instance Docker service on a provider you select). Mount `/data` persistently. Do not use ephemeral serverless storage for the quota database.

Set `APP_ENV=production`, explicit comma-separated HTTPS `ALLOWED_ORIGINS`, and the database path. Add server-only `GEMINI_API_KEY`, configurable `GEMINI_MODEL`, a randomly generated `AI_ACCESS_TOKEN` (32+ characters), and a conservative `AI_DAILY_LIMIT` only when authorized AI access is intended. Leaving either credential unset keeps AI closed. Never put these in Docker images or version control.

Use WSS/HTTPS externally. Configure a reverse proxy to bound request duration/header size and concurrent HTTP/WS connections, and redact query parameters/session capabilities from access logs. Do not trust public `X-Forwarded-For` values; rate limits currently use the ASGI peer address, so a proxy may share a rate window. Set trusted proxy handling only for your provider's known proxy addresses. Verify CORS and WebSocket Origin handling against the chosen frontend domain.

## Local Compose

`docker compose up --build` starts Vite and FastAPI for local development. The browser uses `localhost:8000`, not Docker service DNS. Backend health gates frontend startup. Compose deliberately uses development HTTP origins; it is not an internet-facing production proxy.

## Release checks

Run CI's lint, unit/integration tests, production build, dependency audits and Playwright journey. Build/run the container, check `/api/v1/health` and `/docs`, verify the app's deep links, PDF/CSV/JSON exports and isolated WSS playback. Confirm real Gemini behavior separately with a deliberately small operator quota. The included tests mock provider behavior and do not spend API quota.

For multiple hosts, replace SQLite with shared transactional persistence and distributed quotas/rate limits; ephemeral per-container budgets would not enforce a global cap. Add observability, backups, load tests and a retention policy appropriate to actual merchant data **before** onboarding real users. Default fixtures contain no real financial data.
