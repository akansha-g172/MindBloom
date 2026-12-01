from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routers import auth, mood, medications, chat, users

app = FastAPI(title="MindBloom API")

app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"],
                   allow_credentials=True, allow_methods=["*"], allow_headers=["*"])

app.include_router(auth.router, prefix="/api/auth")
app.include_router(mood.router, prefix="/api/mood")
app.include_router(medications.router, prefix="/api/medications")
app.include_router(chat.router, prefix="/api/chat")
app.include_router(users.router, prefix="/api/users")