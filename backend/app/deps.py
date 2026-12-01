from fastapi import Depends, Header, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession

from app.database import get_db
from app.models import User
from app.security import JWTError, decode_token


async def get_current_user(
    authorization: str | None = Header(default=None),
    db: AsyncSession = Depends(get_db),
) -> User:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in to continue.")
    token = authorization.split(" ", 1)[1].strip()
    try:
        payload = decode_token(token)
    except JWTError:
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.")
    if payload.get("typ") != "access":
        raise HTTPException(status_code=401, detail="Your session expired. Sign in again.")
    user = await db.get(User, int(payload["sub"]))
    if user is None:
        raise HTTPException(status_code=401, detail="Sign in to continue.")
    return user


async def require_patient(user: User = Depends(get_current_user)) -> User:
    if user.role != "patient":
        raise HTTPException(status_code=403, detail="This action belongs to the child’s own space.")
    return user


async def require_caregiver(user: User = Depends(get_current_user)) -> User:
    if user.role != "caregiver":
        raise HTTPException(status_code=403, detail="This action belongs to the family view.")
    return user
