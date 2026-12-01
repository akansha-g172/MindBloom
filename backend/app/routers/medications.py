from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user, require_patient
from app.models import User
from app.services.state import build_state, mark_taken, patient_for

router = APIRouter(tags=["medications"])


@router.get("")
async def today(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await build_state(db, user)


@router.post("/{slug}/taken")
async def taken(slug: str, user: User = Depends(require_patient), db: AsyncSession = Depends(get_db)):
    try:
        await mark_taken(db, await patient_for(db, user), slug)
    except LookupError as exc:
        raise HTTPException(status_code=404, detail=str(exc)) from exc
    return await build_state(db, user)
