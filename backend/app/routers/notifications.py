from __future__ import annotations

from fastapi import APIRouter, Depends

from ..core.security import get_current_user, TokenData
from ..deps import get_store
from ..schemas import MarkAllReadResponse, NotificationOut
from ..store import DataStore

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("", response_model=list[NotificationOut])
def list_notifications(
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    return store.list_notifications()


@router.post("/mark-all-read", response_model=MarkAllReadResponse)
def mark_all_read(
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    changed = store.mark_all_notifications_read()
    return {"changed": changed}

