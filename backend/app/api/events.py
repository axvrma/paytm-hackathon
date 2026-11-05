import asyncio

from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from pydantic import ValidationError

from app.core.security import SESSION
from app.models.contracts import EventCommand
from app.services.event_simulator import event_at

router = APIRouter()


@router.websocket("/api/v1/events/stream")
async def events(ws: WebSocket):
    settings, store = ws.app.state.settings, ws.app.state.store
    session = ws.query_params.get("session", "")
    origin = ws.headers.get("origin")
    if origin not in settings.allowed_origins or not SESSION.fullmatch(session):
        await ws.close(code=1008)
        return
    if not store.rate_allowed("ws:" + session, 10):
        await ws.close(code=1008)
        return
    await ws.accept()
    running, speed, sequence, index = False, 1, 0, 0
    try:
        while True:
            try:
                text = await asyncio.wait_for(ws.receive_text(), timeout=6 / speed if running else 45)
                if len(text) > 1024:
                    await ws.close(code=1009)
                    return
                if not store.rate_allowed("ws-command:" + session, 120):
                    await ws.close(code=1008)
                    return
                command = EventCommand.model_validate_json(text)
                if command.command in ("start", "resume"):
                    running = True
                elif command.command == "pause":
                    running = False
                elif command.command == "reset":
                    running, sequence, index = False, 0, 0
                elif command.command == "speed":
                    speed = command.speed
                elif command.command == "trigger":
                    sequence += 1
                    await ws.send_json(event_at(command.event, sequence))
            except TimeoutError:
                if running:
                    sequence += 1
                    await ws.send_json(event_at(index, sequence))
                    index = (index + 1) % 7
                else:
                    await ws.send_json({"type": "heartbeat"})
            except ValidationError:
                await ws.send_json({"type": "error", "detail": "Invalid simulator command"})
    except (WebSocketDisconnect, RuntimeError):
        pass
