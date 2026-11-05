from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from starlette.websockets import WebSocketDisconnect

from app.core.config import Settings
from app.main import create_app


def test_demo_contract_and_scoped_reports(client, headers):
    merchants = client.get("/api/v1/merchants/demo").json()
    assert len(merchants) == 4
    response = client.post("/api/v1/diagnostics", json={"merchant": merchants[0]}, headers=headers)
    assert response.status_code == 200
    report = response.json()
    assert len(report["agents"]) == 6
    assert client.get("/api/v1/reports/" + report["id"], headers=headers).status_code == 200
    assert (
        client.get(
            "/api/v1/diagnostics/" + report["id"], headers={"X-Demo-Session": str(uuid4())}
        ).status_code
        == 404
    )


def test_input_limits_and_safe_errors(client, headers, merchant):
    data = merchant.model_dump()
    data["name"] = "x" * 81
    assert client.post("/api/v1/diagnostics", json={"merchant": data}, headers=headers).status_code == 422
    assert (
        client.post(
            "/api/v1/diagnostics", json={"merchant": merchant.model_dump()}, headers={"X-Demo-Session": "bad"}
        ).status_code
        == 400
    )
    assert (
        client.post(
            "/api/v1/scenarios/evaluate", content="x" * 66000, headers={"Content-Type": "application/json"}
        ).status_code
        == 413
    )
    assert (
        client.post("/api/v1/scenarios/evaluate", json={"price": -1, "secret": "sensitive"}).status_code
        == 422
    )
    assert "sensitive" not in client.post("/api/v1/scenarios/evaluate", json={"secret": "sensitive"}).text


def test_ai_closed_by_default(client, headers, merchant):
    assert (
        client.post(
            "/api/v1/diagnostics", json={"merchant": merchant.model_dump(), "mode": "ai"}, headers=headers
        ).status_code
        == 503
    )


def test_actions_workflow_and_isolation(client, headers):
    created = client.post(
        "/api/v1/actions?merchant_id=grocery", json={"title": "Count stock"}, headers=headers
    )
    assert created.status_code == 201
    action = created.json()
    id = action.pop("id")
    action.pop("merchant_id")
    action.pop("completed_at")
    action.pop("history")
    assert client.get("/api/v1/actions", headers={"X-Demo-Session": str(uuid4())}).json() == []
    done = client.patch(
        "/api/v1/actions/" + id, json={**action, "status": "Completed"}, headers=headers
    ).json()
    assert done["completed_at"] and len(done["history"]) == 2
    assert (
        client.patch(
            "/api/v1/actions/" + id, json=action, headers={"X-Demo-Session": str(uuid4())}
        ).status_code
        == 404
    )
    assert client.delete("/api/v1/actions/" + id, headers=headers).status_code == 204
    assert client.get("/api/v1/actions", headers=headers).json() == []


def test_websocket_isolation_and_controls(client):
    def connect():
        return client.websocket_connect(
            "/api/v1/events/stream?session=" + str(uuid4()), headers={"origin": "http://localhost:5173"}
        )

    with connect() as a, connect() as b:
        a.send_json({"command": "trigger", "event": 1})
        assert a.receive_json()["title"] == "Supplier price increase"
        a.send_json({"command": "speed", "speed": 100})
        assert a.receive_json()["type"] == "error"
        b.send_json({"command": "trigger", "event": 4})
        first = b.receive_json()
        assert first["title"] == "Expiring inventory" and first["id"] == "event-1"
        a.send_json({"command": "reset"})
        a.send_json({"command": "trigger", "event": 0})
        assert a.receive_json()["id"] == "event-1"


def test_websocket_rejects_origin_and_session(client):
    for session, origin in [(str(uuid4()), "https://evil.example"), ("invalid", "http://localhost:5173")]:
        with pytest.raises(WebSocketDisconnect):
            with client.websocket_connect(
                "/api/v1/events/stream?session=" + session, headers={"origin": origin}
            ):
                pass


def test_rate_limit_persists_across_app_instances(tmp_path):
    s = Settings(database_path=str(tmp_path / "rates.db"), rate_limit=2)
    with TestClient(create_app(s)) as c:
        assert c.get("/api/v1/health").status_code == 200
        assert c.get("/api/v1/health").status_code == 200
        assert c.get("/api/v1/health").status_code == 429
    with TestClient(create_app(s)) as c:
        assert c.get("/api/v1/health").status_code == 429


def test_ai_auth_quota_and_fallback(tmp_path, merchant, headers, monkeypatch):
    from app.services import ai_provider

    async def fail(*args):
        raise ValueError("provider secret")

    monkeypatch.setattr(ai_provider, "generate", fail)
    app = create_app(
        Settings(
            database_path=str(tmp_path / "ai.db"),
            gemini_api_key="fake",
            ai_access_token="x" * 32,
            ai_daily_limit=1,
        )
    )
    body = {"merchant": merchant.model_dump(), "mode": "ai"}
    with TestClient(app) as c:
        assert c.post("/api/v1/diagnostics", json=body, headers=headers).status_code == 401
        auth = {**headers, "Authorization": "Bearer " + "x" * 32}
        result = c.post("/api/v1/diagnostics", json=body, headers=auth)
        assert result.status_code == 200 and result.json()["mode"] == "fallback"
        assert "provider secret" not in result.text
        assert c.post("/api/v1/diagnostics", json=body, headers=auth).status_code == 429


def test_secure_configuration():
    with pytest.raises(ValueError):
        Settings(allowed_origins=["*"])
    with pytest.raises(ValueError):
        Settings(ai_access_token="short")
    with pytest.raises(ValueError):
        Settings(app_env="production", allowed_origins=["http://example.com"])


def test_retention_and_reset(client, headers):
    store = client.app.state.store
    session = headers["X-Demo-Session"]
    store.put(session, "action", "expired", {"title": "old"})
    with store.connect() as db:
        db.execute("UPDATE records SET created=unixepoch()-604801")
    assert client.get("/api/v1/actions", headers=headers).json() == []
    assert (
        client.post("/api/v1/actions?merchant_id=grocery", json={"title": "new"}, headers=headers).status_code
        == 201
    )
    assert client.delete("/api/v1/session", headers=headers).status_code == 204
    assert client.get("/api/v1/actions", headers=headers).json() == []


@pytest.mark.parametrize("mutation", [{"categories": {"A": 2}}, {"transactions": []}, {"risks": ["x"] * 11}])
def test_merchant_validation_rejects_inconsistent_data(client, headers, merchant, mutation):
    response = client.post(
        "/api/v1/diagnostics", json={"merchant": {**merchant.model_dump(), **mutation}}, headers=headers
    )
    assert response.status_code == 422


def test_websocket_automatic_playback_and_pause(client):
    with client.websocket_connect(
        "/api/v1/events/stream?session=" + str(uuid4()), headers={"origin": "http://localhost:5173"}
    ) as socket:
        socket.send_json({"command": "speed", "speed": 4})
        socket.send_json({"command": "start"})
        event = socket.receive_json()
        assert event["title"] == "Inventory shortage"
        socket.send_json({"command": "pause"})
        socket.send_json({"command": "trigger", "event": 2})
        assert socket.receive_json()["title"] == "Low afternoon footfall"
        socket.send_json({"command": "reset"})


def test_session_capability_is_redacted_from_uvicorn_logs():
    import logging

    from app.core.logging import SessionRedactionFilter

    token = str(uuid4())
    record = logging.LogRecord(
        "uvicorn.error",
        logging.INFO,
        "",
        0,
        "WebSocket %s [accepted]",
        ("/api/v1/events/stream?session=" + token,),
        None,
    )
    assert SessionRedactionFilter().filter(record)
    assert token not in record.getMessage()
    assert "session=[redacted]" in record.getMessage()


def test_redaction_preserves_uvicorn_access_formatter_arguments():
    import logging

    from uvicorn.logging import AccessFormatter

    from app.core.logging import SessionRedactionFilter

    session = str(uuid4())
    record = logging.LogRecord(
        "uvicorn.access",
        logging.INFO,
        "",
        0,
        '%s - "%s %s HTTP/%s" %d',
        ("127.0.0.1:1234", "GET", "/api/v1/health?session=" + session, "1.1", 200),
        None,
    )
    SessionRedactionFilter().filter(record)
    formatted = AccessFormatter("%(message)s").format(record)
    assert len(record.args) == 5
    assert session not in formatted
    assert "session=[redacted]" in formatted
    assert "200" in formatted
