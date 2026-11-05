from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.events import router as events_router
from app.api.routes import router
from app.core.config import Settings
from app.core.logging import configure_safe_logs
from app.core.security import BodyLimitMiddleware
from app.repositories.store import Store


def create_app(settings: Settings | None = None):
    configure_safe_logs()
    s = settings or Settings()
    app = FastAPI(
        title="Business Shield", version="2.0.0", description="Synthetic demo and protected AI advisory API"
    )
    app.state.settings, app.state.store = s, Store(s.database_path)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=s.allowed_origins,
        allow_credentials=False,
        allow_methods=["GET", "POST", "PATCH", "DELETE"],
        allow_headers=["Content-Type", "X-Demo-Session", "Authorization"],
    )
    app.add_middleware(BodyLimitMiddleware)

    @app.middleware("http")
    async def limits(request: Request, call_next):
        key = "http:" + (request.client.host if request.client else "unknown")
        if not app.state.store.rate_allowed(key, s.rate_limit):
            return JSONResponse(
                {"detail": "Request limit reached. Try again in a minute."},
                status_code=429,
                headers={"Retry-After": "60"},
            )
        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["Cache-Control"] = "no-store"
        return response

    @app.exception_handler(RequestValidationError)
    async def validation_error(request, exc):
        # Do not echo user inputs (which can contain tokens or imported content).
        return JSONResponse(
            {"detail": [{"loc": e["loc"], "msg": e["msg"], "type": e["type"]} for e in exc.errors()]},
            status_code=422,
        )

    @app.exception_handler(Exception)
    async def safe_error(request, exc):
        return JSONResponse({"detail": "The service could not complete this request."}, status_code=500)

    app.include_router(router)
    app.include_router(events_router)
    return app


app = create_app()
