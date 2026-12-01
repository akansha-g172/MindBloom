from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, async_session, engine
from app.routers import auth, caregiver, chat, home, medications, mood, users
from app.seed import seed
import app.models  # noqa: F401


@asynccontextmanager
async def lifespan(_app: FastAPI):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    async with async_session() as session:
        await seed(session)
        await session.commit()
    yield


app = FastAPI(title="MindBloom API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/api/auth")
app.include_router(home.router, prefix="/api/home")
app.include_router(mood.router, prefix="/api/mood")
app.include_router(medications.router, prefix="/api/medications")
app.include_router(chat.router, prefix="/api/chat")
app.include_router(users.router, prefix="/api/users")
app.include_router(caregiver.router, prefix="/api/caregiver")


@app.get("/api/health")
async def health():
    return {"status": "ok"}
