import hmac
import json
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, Depends, Header, HTTPException, Request, Response

from app.core.security import session_id
from app.models.contracts import (
    Action,
    ActionInput,
    Comparison,
    DiagnosticReport,
    DiagnosticRequest,
    Merchant,
    ScenarioInput,
    ScenarioResult,
    now,
)
from app.services.orchestrator import execute
from app.services.scenario_engine import evaluate

router = APIRouter(prefix="/api/v1")


@router.get("/health")
async def health(request: Request):
    s = request.app.state.settings
    return {
        "status": "ok",
        "version": "2.0.0",
        "ai_configured": bool(s.gemini_api_key and s.ai_access_token),
        "demo": True,
    }


@router.get("/merchants/demo", response_model=list[Merchant])
async def merchants():
    return json.loads((Path(__file__).parent.parent / "data/merchants.json").read_text())


@router.post("/diagnostics", response_model=DiagnosticReport)
async def diagnostics(
    body: DiagnosticRequest,
    request: Request,
    session=Depends(session_id),
    authorization: str = Header(default=""),
):
    s, store = request.app.state.settings, request.app.state.store
    if body.mode == "ai":
        if not s.gemini_api_key or not s.ai_access_token:
            raise HTTPException(503, "AI mode is not configured; demo remains available")
        if not hmac.compare_digest(authorization, "Bearer " + s.ai_access_token):
            raise HTTPException(401, "AI access requires an operator token")
        if not store.rate_allowed("ai:" + session, 3) or not store.reserve_ai(s.ai_daily_limit):
            raise HTTPException(429, "AI usage limit reached")
    report = await execute(body.merchant, body.mode, s.gemini_api_key, s.gemini_model)
    store.put(session, "diagnostic", report.id, report.model_dump())
    return report


@router.get("/diagnostics/{id}", response_model=DiagnosticReport)
@router.get("/reports/{id}", response_model=DiagnosticReport)
async def diagnostic(id: str, request: Request, session=Depends(session_id)):
    report = request.app.state.store.get(session, "diagnostic", id)
    if not report:
        raise HTTPException(404, "Report not found in this demo session")
    return report


@router.post("/scenarios/evaluate", response_model=ScenarioResult)
async def scenario(body: ScenarioInput):
    return evaluate(body)


@router.post("/scenarios/compare", response_model=list[ScenarioResult])
async def compare(body: Comparison):
    return [evaluate(s) for s in body.scenarios]


@router.get("/actions", response_model=list[Action])
async def actions(request: Request, session=Depends(session_id)):
    return request.app.state.store.list(session, "action")


@router.post("/actions", response_model=Action, status_code=201)
async def create_action(body: ActionInput, merchant_id: str, request: Request, session=Depends(session_id)):
    if merchant_id not in {m["id"] for m in await merchants()}:
        raise HTTPException(422, "Unknown demo merchant")
    action = Action(
        **body.model_dump(),
        id=str(uuid4()),
        merchant_id=merchant_id,
        completed_at=now() if body.status == "Completed" else None,
        history=[f"{now()}: Created as {body.status}"],
    )
    request.app.state.store.put(session, "action", action.id, action.model_dump())
    return action


@router.patch("/actions/{id}", response_model=Action)
async def update_action(id: str, body: ActionInput, request: Request, session=Depends(session_id)):
    old = request.app.state.store.get(session, "action", id)
    if not old:
        raise HTTPException(404, "Action not found")
    action = Action(
        **body.model_dump(),
        id=id,
        merchant_id=old["merchant_id"],
        completed_at=(old.get("completed_at") or now()) if body.status == "Completed" else None,
        history=old["history"] + [f"{now()}: Updated · {body.status}"],
    )
    request.app.state.store.put(session, "action", id, action.model_dump())
    return action


@router.delete("/actions/{id}", status_code=204)
async def delete_action(id: str, request: Request, session=Depends(session_id)):
    request.app.state.store.delete(session, "action", id)
    return Response(status_code=204)


@router.delete("/session", status_code=204)
async def reset(request: Request, session=Depends(session_id)):
    request.app.state.store.reset(session)
    return Response(status_code=204)
