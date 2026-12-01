import os
from pathlib import Path

DATABASE = Path(__file__).resolve().parents[1] / "test_mindbloom.db"
if DATABASE.exists():
    DATABASE.unlink()
os.environ["DATABASE_URL"] = f"sqlite+aiosqlite:///{DATABASE}"
os.environ["JWT_SECRET_KEY"] = "test-secret"
os.environ["REDIS_URL"] = "redis://localhost:6379/0"

import pytest
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import async_sessionmaker

from app.database import Base, engine
from app.main import app
from app.seed import seed

Session = async_sessionmaker(engine, expire_on_commit=False)


@pytest.fixture
async def client():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.drop_all)
        await conn.run_sync(Base.metadata.create_all)
    async with Session() as session:
        await seed(session)
        await session.commit()
    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as http:
        yield http


async def login(http: AsyncClient, email: str, password: str = "bloom-demo") -> dict:
    response = await http.post("/api/auth/login", json={"email": email, "password": password})
    assert response.status_code == 200, response.text
    return response.json()


def auth(token: str) -> dict:
    return {"Authorization": f"Bearer {token}"}


@pytest.mark.asyncio
async def test_health(client):
    response = await client.get("/api/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"


@pytest.mark.asyncio
async def test_sarah_home_mood_and_doses(client):
    body = await login(client, "sarah@mindbloom.app")
    assert body["role"] == "patient"
    state = body["state"]
    assert state["profile"]["name"] == "Sarah"
    assert state["streak"] == 12
    assert len(state["meds"]) == 3
    assert state["meds"][0]["status"] == "taken"
    assert state["messages"][0]["text"].startswith("Hi Sarah")

    saved = await client.post(
        "/api/mood",
        json={"mood": "happy", "intensity": 5, "reflection": "We painted."},
        headers=auth(body["access_token"]),
    )
    assert saved.status_code == 200, saved.text
    today = next(day for day in saved.json()["week"] if day["today"])
    assert today["mood"] == "happy"
    assert today["logged"] is True

    taken = await client.post("/api/medications/evening/taken", headers=auth(body["access_token"]))
    assert taken.status_code == 200, taken.text
    evening = next(med for med in taken.json()["meds"] if med["id"] == "evening")
    assert evening["status"] == "taken"


@pytest.mark.asyncio
async def test_chat_flags_crisis_and_hides_it_from_caregiver(client):
    sarah = await login(client, "sarah@mindbloom.app")
    sent = await client.post(
        "/api/chat/messages",
        json={"text": "I want to die"},
        headers=auth(sarah["access_token"]),
    )
    assert sent.status_code == 200, sent.text
    reply = sent.json()["messages"][-1]
    assert reply["support"] is True
    assert "555-014-2290" in reply["text"]

    jordan = await login(client, "jordan@mindbloom.app")
    assert jordan["role"] == "parent"
    assert jordan["state"]["messages"] == []
    assert jordan["state"]["profile"]["name"] == "Sarah"
    blocked = await client.post(
        "/api/mood",
        json={"mood": "sad", "intensity": 2, "reflection": "private"},
        headers=auth(jordan["access_token"]),
    )
    assert blocked.status_code == 403


@pytest.mark.asyncio
async def test_new_account_cannot_mark_someone_elses_dose(client):
    created = await client.post("/api/auth/register", json={"email": "bob@example.com", "password": "bloom-demo", "name": "Bob"})
    assert created.status_code == 200, created.text
    missing = await client.post("/api/medications/morning/taken", headers=auth(created.json()["access_token"]))
    assert missing.status_code == 404
    rejected = await client.post("/api/auth/login", json={"email": "sarah@mindbloom.app", "password": "wrong-pass"})
    assert rejected.status_code == 401
