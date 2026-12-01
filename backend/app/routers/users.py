from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.schemas import ProfilePatch
from app.services.state import apply_profile, build_state

router = APIRouter(tags=["users"])


@router.get("/me")
async def me(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await build_state(db, user)


@router.patch("/me")
async def update_me(body: ProfilePatch, user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    payload = body.model_dump(exclude_none=True)
    if user.role == "patient":
        apply_profile(user, user, payload)
    else:
        comfort = payload.get("comfort") or {}
        if "dyslexia" in comfort:
            user.dyslexia_font = bool(comfort["dyslexia"])
        if "contrast" in comfort:
            user.high_contrast = bool(comfort["contrast"])
    await db.flush()
    return await build_state(db, user)
