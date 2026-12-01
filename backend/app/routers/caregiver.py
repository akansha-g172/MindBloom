from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import require_caregiver
from app.models import AlertAck, User
from app.services.state import build_state

router = APIRouter(tags=["caregiver"])


@router.post("/alerts/{alert_id}/ack")
async def acknowledge(alert_id: str, user: User = Depends(require_caregiver), db: AsyncSession = Depends(get_db)):
    existing = await db.scalar(select(AlertAck).where(AlertAck.user_id == user.id, AlertAck.alert_key == alert_id))
    if existing is None:
        db.add(AlertAck(user_id=user.id, alert_key=alert_id))
        await db.flush()
    return await build_state(db, user)
