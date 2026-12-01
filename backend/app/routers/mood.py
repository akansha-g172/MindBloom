from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import require_patient
from app.models import User
from app.schemas import MoodRequest
from app.services.state import build_state, save_mood

router = APIRouter(tags=["mood"])


@router.get("")
async def mood_history(user: User = Depends(require_patient), db: AsyncSession = Depends(get_db)):
    return await build_state(db, user)


@router.post("")
async def save_today(body: MoodRequest, user: User = Depends(require_patient), db: AsyncSession = Depends(get_db)):
    try:
        await save_mood(db, user, body.mood, body.intensity, body.reflection)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return await build_state(db, user)
