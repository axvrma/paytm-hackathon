import json
from pathlib import Path
from uuid import uuid4

import pytest
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app
from app.models.contracts import Merchant


@pytest.fixture
def merchant():
    return Merchant.model_validate(
        json.loads((Path(__file__).parents[1] / "app/data/merchants.json").read_text())[0]
    )


@pytest.fixture
def client(tmp_path):
    app = create_app(Settings(database_path=str(tmp_path / "test.db"), rate_limit=1000))
    with TestClient(app, raise_server_exceptions=False) as client:
        yield client


@pytest.fixture
def headers():
    return {"X-Demo-Session": str(uuid4())}
