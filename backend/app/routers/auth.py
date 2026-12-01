from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas import AuthRequest, RefreshRequest, RegisterRequest
from app.security import JWTError, create_token, decode_token, hash_password, verify_password
from app.services.state import build_state, public_role

router = APIRouter(tags=["auth"])


def tokens_for(user: User) -> dict:
    return {
        "access_token": create_token(user.id, user.role, "access"),
        "refresh_token": create_token(user.id, user.role, "refresh"),
        "token_type": "bearer",
    }


@router.post("/register")
async def register(body: RegisterRequest, db: AsyncSession = Depends(get_db)):
    email = body.email.lower()
    existing = await db.scalar(select(User).where(User.email == email))
    if existing is not None:
        raise HTTPException(status_code=409, detail="An account with that email already exists.")
    user = User(
        email=email,
        password_hash=hash_password(body.password),
        role="patient",
        preferred_name=body.name.strip(),
        full_name=body.name.strip(),
        contact_name="",
        contact_role="",
        contact_phone="",
        share_mood=False,
        share_reflections=False,
    )
    db.add(user)
    await db.flush()
    state = await build_state(db, user)
    return {**tokens_for(user), "role": public_role(user), "state": state}


@router.post("/login")
async def login(body: AuthRequest, db: AsyncSession = Depends(get_db)):
    user = await db.scalar(select(User).where(User.email == body.email.lower()))
    if user is None or not verify_password(body.password, user.password_hash):
        raise HTTPException(status_code=401, detail="That email and password did not match.")
    state = await build_state(db, user)
    return {**tokens_for(user), "role": public_role(user), "state": state}


@router.post("/refresh")
async def refresh(body: RefreshRequest, db: AsyncSession = Depends(get_db)):
    try:
        payload = decode_token(body.refresh_token)
    except JWTError:
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.")
    if payload.get("typ") != "refresh":
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.")
    user = await db.get(User, int(payload["sub"]))
    if user is None:
        raise HTTPException(status_code=401, detail="Sign in again.")
    return tokens_for(user)


@router.get("/me")
async def me(user: User = Depends(get_current_user)):
    return {"id": user.id, "email": user.email, "role": public_role(user), "name": user.preferred_name}
