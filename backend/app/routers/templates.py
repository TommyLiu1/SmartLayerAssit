from __future__ import annotations

from fastapi import APIRouter, Depends, Query

from ..core.security import get_current_user, TokenData
from ..deps import get_store
from ..schemas import TemplateOut
from ..store import DataStore

router = APIRouter(prefix="/templates", tags=["templates"])


@router.get("", response_model=list[TemplateOut])
def list_templates(
    category: str | None = Query(default=None, description="模板分类：合同协议/诉讼文书/催告函件/all"),
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    return store.list_templates(category=category)

