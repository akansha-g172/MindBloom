from pydantic import BaseModel, EmailStr, Field


class AuthRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=4, max_length=128)


class RegisterRequest(AuthRequest):
    name: str = Field(default="Friend", min_length=1, max_length=80)


class RefreshRequest(BaseModel):
    refresh_token: str


class MoodRequest(BaseModel):
    mood: str
    intensity: int = Field(ge=1, le=5)
    reflection: str = Field(default="", max_length=2000)


class ChatRequest(BaseModel):
    text: str = Field(min_length=1, max_length=2000)


class ProfilePatch(BaseModel):
    profile: dict | None = None
    privacy: dict | None = None
    notes: dict | None = None
    comfort: dict | None = None
