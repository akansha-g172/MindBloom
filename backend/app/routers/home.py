from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import get_current_user
from app.models import User
from app.services.state import build_state

router = APIRouter(tags=["home"])


@router.get("")
async def home(user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    return await build_state(db, user)
