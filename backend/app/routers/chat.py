from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.deps import require_patient
from app.models import User
from app.schemas import ChatRequest
from app.services.state import add_exchange, build_state

router = APIRouter(tags=["chat"])


@router.get("/messages")
async def history(user: User = Depends(require_patient), db: AsyncSession = Depends(get_db)):
    state = await build_state(db, user)
    return {"messages": state["messages"], "detected": state["detected"]}


@router.post("/messages")
async def send(body: ChatRequest, user: User = Depends(require_patient), db: AsyncSession = Depends(get_db)):
    try:
        await add_exchange(db, user, body.text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    return await build_state(db, user)
