from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Query

from ..core.security import get_current_user, TokenData
from ..deps import get_store
from ..schemas import CaseActivity, CaseCreate, CaseDocument, CaseOut, CaseUpdate
from ..store import DataStore

router = APIRouter(prefix="/cases", tags=["cases"])


@router.get("", response_model=list[CaseOut])
def list_cases(
    q: str | None = Query(default=None, description="搜索：案件编号/标题/客户"),
    status: str | None = Query(default=None, description="状态过滤：pending/in-progress/waiting/closed/all"),
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    return store.list_cases(q=q, status=status)


@router.post("", response_model=CaseOut)
def create_case(
    payload: CaseCreate,
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    return store.create_case(payload.model_dump())


@router.get("/{case_id}", response_model=CaseOut)
def get_case(
    case_id: str,
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    c = store.get_case(case_id)
    if not c:
        raise HTTPException(status_code=404, detail="case_not_found")
    return c


@router.patch("/{case_id}", response_model=CaseOut)
def update_case(
    case_id: str,
    patch: CaseUpdate,
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    updated = store.update_case(case_id, {k: v for k, v in patch.model_dump().items() if v is not None})
    if not updated:
        raise HTTPException(status_code=404, detail="case_not_found")
    return updated


@router.delete("/{case_id}")
def delete_case(
    case_id: str,
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    ok = store.delete_case(case_id)
    if not ok:
        raise HTTPException(status_code=404, detail="case_not_found")
    return {"ok": True}


@router.get("/{case_id}/activities", response_model=list[CaseActivity])
def list_activities(
    case_id: str,
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    # Return empty when case missing to keep UI tolerant; still 404 is also reasonable.
    c = store.get_case(case_id)
    if not c:
        raise HTTPException(status_code=404, detail="case_not_found")
    return store.list_case_activities(case_id)


@router.get("/{case_id}/documents", response_model=list[CaseDocument])
def list_documents(
    case_id: str,
    store: DataStore = Depends(get_store),
    user: TokenData = Depends(get_current_user),
):
    c = store.get_case(case_id)
    if not c:
        raise HTTPException(status_code=404, detail="case_not_found")
    return store.list_case_documents(case_id)

