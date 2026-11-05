# Security boundaries

Business Shield is an advisory, synthetic demonstration. It is not bank integrated, certified, regulated financial software or an autonomous financial agent.

## Implemented controls

- Explicit origin allowlist; no wildcard CORS or credentialed cross-origin cookies. Production settings reject non-HTTPS frontend origins.
- Unprotected public demo never invokes a paid provider. AI requires configured server credentials, constant-time operator bearer-token comparison, per-session AI rate limits and an atomic SQLite daily request budget. Quota is reserved before a provider call, including failed calls. Public users cannot choose their own model/output token settings.
- Every HTTP peer has a bounded 60-request/minute window by default. SQLite limits and daily counters survive process restarts on persistent disk. Maximum 250 persisted records per session.
- Body-size limit 64 KiB, strict Pydantic input bounds, forbidden extra fields and finite numerical values. Request validation errors omit the submitted data. Internal/provider failures return safe generic errors rather than secrets or raw exceptions.
- UUIDv4 session capabilities scope every server report/action lookup. Parameterized SQL queries prevent interpolation. Session UUIDs are disposable bearer capabilities, not verified identities.
- WebSocket origin/session validation, connection-local state, bounded messages, command validation, connection-attempt and command rate limits, and disconnect cleanup. Backend Docker launch caps WS frames and concurrency. No global broadcast of merchant events.
- Gemini adapter treats merchant/external data as untrusted, uses a static system instruction and a strict output schema, bounds request duration/output, validates evidence references and falls back deterministically. Hidden prompts, private reasoning and provider exceptions are not exposed. Schema/evidence validation does not guarantee semantic correctness.
- Frontend runtime validation for fixtures, persisted state, HTTP responses and event payloads. React text rendering is used throughout; imported/model strings are never inserted as HTML. Exports use Blob downloads and escaped CSV cells, neutralizing spreadsheet-formula prefixes. Print reports render normal React elements.
- Operator token is held in memory only; API keys never reach the frontend. `.env` and generated data are ignored. All fixtures are synthetic.
- Self-hosted fonts, explicit CSP, anti-framing, nosniff, referrer and browser capability headers for static hosting.

## Isolation and retention

Browser-local changes are isolated by origin/browser profile, not by account. Sharing a browser shares its demo. Server records use the random session capability and expire after seven days. Reset clears local state, rotates the capability and attempts server deletion; unavailable server records remain subject to retention. A Uvicorn logging filter redacts session query values from handshake/access messages. Also configure your reverse proxy to redact query values and authorization headers. Backend request handlers do not log raw payloads or credentials.

SQLite serializes budget reservation and rate updates. For one host with a persistent shared file this works across processes. It is not a distributed limiter. Public deployment should add edge HTTP/connection controls, trusted proxy configuration, TLS and request timeouts. The per-IP default may be shared behind a reverse proxy. Idle WebSockets can remain connected for playback; use infrastructure connection limits.

## Responsible limitations

No accounts or production merchant import are included. The public API is for synthetic demo data; session UUIDs are not a substitute for real authentication/authorization. Enabling real data, multi-tenant accounts or external actions requires a separately reviewed design. The operator token is an administrator capability and must not be embedded in public source or distributed as a public demo token. No payments, refunds, live price changes or customer messages are executed.

API action PATCH semantics and output schemas are documented in generated OpenAPI. Browser scenarios/actions and optional API actions are separate; there is no claimed cross-device sync. Retention and quota state require persistent storage. No claim of penetration testing, external audit, official certification or financial compliance is made.

Report security issues privately to the repository owner through the contact channel listed on [axvrma.com](https://axvrma.com). Do not include credentials or real customer data in public issues. Dependency-audit results and limitations are recorded in [VERIFICATION.md](VERIFICATION.md).
