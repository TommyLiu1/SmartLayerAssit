from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from ..core.security import get_current_user, TokenData
from ..deps import get_store
from ..schemas import KnowledgeItem
from ..store import DataStore

router = APIRouter(prefix="/knowledge", tags=["knowledge"])


@router.get("", response_model=list[KnowledgeItem])
def search_knowledge(
    q: str | None = Query(default=None, description="搜索关键词（标题/分类/摘要/标签）"),
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    return store.search_knowledge(q)

