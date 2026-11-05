# Shared model cases

`scenario-cases.json` contains independently specified numerical examples used to check the Python and TypeScript scenario engines. A checked mirror under `frontend/tests/` keeps the frontend build independently packageable. The backend suite asserts equality between the fixtures.

Backend tests live in `backend/tests/`. Browser journeys and accessibility/contract checks live in `frontend/tests/e2e/`. Frontend unit/interaction tests live beside their source modules. See `docs/VERIFICATION.md` for actual results and reproduction commands.
