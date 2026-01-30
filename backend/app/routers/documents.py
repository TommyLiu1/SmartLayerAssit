from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from ..core.security import get_current_user, TokenData
from ..deps import get_store
from ..schemas import MyDocumentOut
from ..store import DataStore

router = APIRouter(prefix="/documents", tags=["documents"])


@router.get("", response_model=list[MyDocumentOut])
def list_my_documents(
    folder: str | None = Query(default=None, description="按文件夹过滤"),
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    docs = store.list_my_documents()
    if folder:
        docs = [d for d in docs if d.get("folder") == folder]
    return docs

