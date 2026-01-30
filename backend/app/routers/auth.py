"""
认证路由 - 登录/登出/刷新令牌

提供完整的 JWT 认证流程：
- POST /auth/login: 用户登录，返回 access_token 和 refresh_token
- POST /auth/logout: 用户登出，使当前 token 失效
- POST /auth/refresh: 使用 refresh_token 获取新的 access_token
- GET /auth/me: 获取当前登录用户信息

支持 MySQL 数据库存储，如果 MySQL 不可用则降级到 JSON 文件存储
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..core.config import settings
from ..core.logging import logger
from ..core.security import (
    verify_password,
    hash_password,
    create_access_token,
    create_refresh_token,
    decode_token,
    invalidate_token,
    get_current_user,
    TokenData,
    TokenType,
)
from ..schemas import (
    LoginRequest,
    TokenResponse,
    RefreshTokenRequest,
    LogoutRequest,
    UserOut,
    OkResponse,
)

router = APIRouter(prefix="/auth", tags=["auth"])


# ============== 数据库依赖 ==============

def get_db_session() -> Optional[Session]:
    """尝试获取数据库会话，如果失败返回 None"""
    try:
        from ..db.session import SessionLocal
        db = SessionLocal()
        return db
    except Exception as e:
        logger.debug(f"无法连接 MySQL: {e}")
        return None


def _user_model_to_out(user) -> UserOut:
    """将 SQLAlchemy User 模型转换为 UserOut"""
    return UserOut(
        id=user.id,
        username=user.username,
        displayName=user.display_name,
        email=user.email,
        role=user.role,
        department=user.department,
        phone=user.phone,
        avatar=user.avatar,
        createdAt=user.created_at.isoformat() if user.created_at else "",
        lastLoginAt=user.last_login_at.isoformat() if user.last_login_at else None,
        isActive=user.is_active,
    )


def _user_dict_to_out(user: dict) -> UserOut:
    """将字典用户数据转换为 UserOut（JSON 存储降级方案）"""
    return UserOut(
        id=user["id"],
        username=user["username"],
        displayName=user.get("displayName", user["username"]),
        email=user.get("email"),
        role=user.get("role", "user"),
        department=user.get("department"),
        phone=user.get("phone"),
        avatar=user.get("avatar"),
        createdAt=user.get("createdAt", ""),
        lastLoginAt=user.get("lastLoginAt"),
        isActive=user.get("isActive", True),
    )


# ============== 登录 ==============

@router.post("/login", response_model=TokenResponse)
async def login(payload: LoginRequest):
    """
    用户登录
    
    - **username**: 用户名
    - **password**: 密码
    
    返回:
    - access_token: 访问令牌（30分钟有效）
    - refresh_token: 刷新令牌（7天有效）
    """
    logger.info(f"用户登录尝试: {payload.username}")
    
    db = get_db_session()
    
    if db:
        # 使用 MySQL 数据库
        try:
            from ..db.crud import get_user_by_username, update_user_login_time
            
            user = get_user_by_username(db, payload.username)
            
            if not user:
                logger.warning(f"登录失败 - 用户不存在: {payload.username}")
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="用户名或密码错误",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            
            if not verify_password(payload.password, user.password_hash):
                logger.warning(f"登录失败 - 密码错误: {payload.username}")
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="用户名或密码错误",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            
            if not user.is_active:
                logger.warning(f"登录失败 - 用户已禁用: {payload.username}")
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail="账户已被禁用",
                )
            
            # 更新最后登录时间
            update_user_login_time(db, user)
            
            # 生成 tokens
            token_data = {
                "sub": user.id,
                "username": user.username,
                "email": user.email,
                "role": user.role,
            }
            
            access_token = create_access_token(token_data)
            refresh_token = create_refresh_token(token_data)
            
            logger.info(f"用户登录成功 (MySQL): {payload.username}")
            
            return TokenResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                token_type="bearer",
                expires_in=settings.jwt_access_token_expire_minutes * 60,
            )
        finally:
            db.close()
    else:
        # 降级到 JSON 文件存储
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        user = _find_user_in_json(payload.username, store)
        
        if not user:
            logger.warning(f"登录失败 - 用户不存在: {payload.username}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="用户名或密码错误",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not verify_password(payload.password, user["password_hash"]):
            logger.warning(f"登录失败 - 密码错误: {payload.username}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="用户名或密码错误",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        if not user.get("isActive", True):
            logger.warning(f"登录失败 - 用户已禁用: {payload.username}")
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="账户已被禁用",
            )
        
        # 更新最后登录时间
        _update_login_time_json(user["id"], store)
        
        token_data = {
            "sub": user["id"],
            "username": user["username"],
            "email": user.get("email"),
            "role": user.get("role", "user"),
        }
        
        access_token = create_access_token(token_data)
        refresh_token = create_refresh_token(token_data)
        
        logger.info(f"用户登录成功 (JSON): {payload.username}")
        
        return TokenResponse(
            access_token=access_token,
            refresh_token=refresh_token,
            token_type="bearer",
            expires_in=settings.jwt_access_token_expire_minutes * 60,
        )


# ============== 登出 ==============

@router.post("/logout", response_model=OkResponse)
async def logout(
    request: Request,
    payload: LogoutRequest | None = None,
    user: TokenData = Depends(get_current_user),
):
    """
    用户登出
    
    使当前的 access_token 和可选的 refresh_token 失效
    """
    logger.info(f"用户登出: {user.username}")
    
    auth_header = request.headers.get("Authorization", "")
    if auth_header.startswith("Bearer "):
        access_token = auth_header[7:]
        invalidate_token(access_token)
    
    if payload and payload.refresh_token:
        invalidate_token(payload.refresh_token)
    
    return OkResponse()


# ============== 刷新令牌 ==============

@router.post("/refresh", response_model=TokenResponse)
async def refresh_token(payload: RefreshTokenRequest):
    """
    刷新访问令牌
    
    使用 refresh_token 获取新的 access_token
    """
    try:
        token_payload = decode_token(payload.refresh_token)
        
        if token_payload.get("type") != TokenType.REFRESH:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="无效的 refresh token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        user_id = token_payload.get("sub")
        if not user_id:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="无效的 token",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        db = get_db_session()
        
        if db:
            try:
                from ..db.crud import get_user_by_id
                
                user = get_user_by_id(db, user_id)
                
                if not user or not user.is_active:
                    raise HTTPException(
                        status_code=status.HTTP_401_UNAUTHORIZED,
                        detail="用户不存在或已被禁用",
                        headers={"WWW-Authenticate": "Bearer"},
                    )
                
                token_data = {
                    "sub": user.id,
                    "username": user.username,
                    "email": user.email,
                    "role": user.role,
                }
            finally:
                db.close()
        else:
            from ..deps import get_store as get_json_store
            
            store = get_json_store()
            users = store.data.get("users", {})
            user = users.get(user_id)
            
            if not user or not user.get("isActive", True):
                raise HTTPException(
                    status_code=status.HTTP_401_UNAUTHORIZED,
                    detail="用户不存在或已被禁用",
                    headers={"WWW-Authenticate": "Bearer"},
                )
            
            token_data = {
                "sub": user["id"],
                "username": user["username"],
                "email": user.get("email"),
                "role": user.get("role", "user"),
            }
        
        new_access_token = create_access_token(token_data)
        new_refresh_token = create_refresh_token(token_data)
        
        invalidate_token(payload.refresh_token)
        
        logger.info(f"Token 刷新成功: user_id={user_id}")
        
        return TokenResponse(
            access_token=new_access_token,
            refresh_token=new_refresh_token,
            token_type="bearer",
            expires_in=settings.jwt_access_token_expire_minutes * 60,
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Token 刷新失败: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token 刷新失败",
            headers={"WWW-Authenticate": "Bearer"},
        )


# ============== 获取当前用户 ==============

@router.get("/me", response_model=UserOut)
async def get_current_user_info(user: TokenData = Depends(get_current_user)):
    """
    获取当前登录用户信息
    """
    db = get_db_session()
    
    if db:
        try:
            from ..db.crud import get_user_by_id
            
            user_data = get_user_by_id(db, user.user_id)
            
            if not user_data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="用户不存在",
                )
            
            return _user_model_to_out(user_data)
        finally:
            db.close()
    else:
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        users = store.data.get("users", {})
        user_data = users.get(user.user_id)
        
        if not user_data:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="用户不存在",
            )
        
        return _user_dict_to_out(user_data)


# ============== JSON 存储辅助函数（降级方案）==============

def _find_user_in_json(username: str, store) -> Optional[dict]:
    """在 JSON 存储中查找用户"""
    _ensure_json_users(store)
    users = store.data.get("users", {})
    for user in users.values():
        if user["username"] == username:
            return user
    return None


def _update_login_time_json(user_id: str, store) -> None:
    """更新 JSON 存储中的登录时间"""
    if "users" in store.data and user_id in store.data["users"]:
        store.data["users"][user_id]["lastLoginAt"] = datetime.now(timezone.utc).isoformat()
        store._persist()


def _ensure_json_users(store) -> None:
    """确保 JSON 存储中有默认用户"""
    if "users" not in store.data:
        default_password_hash = hash_password("password123")
        store.data["users"] = {
            "user_001": {
                "id": "user_001",
                "username": "zhang_lawyer",
                "password_hash": default_password_hash,
                "displayName": "张律师",
                "email": "zhang.lawyer@firm.com",
                "role": "lawyer",
                "department": "法务部",
                "phone": "138****1234",
                "avatar": None,
                "createdAt": "2024-01-01T00:00:00Z",
                "lastLoginAt": None,
                "isActive": True,
            },
            "user_002": {
                "id": "user_002",
                "username": "admin",
                "password_hash": default_password_hash,
                "displayName": "系统管理员",
                "email": "admin@firm.com",
                "role": "admin",
                "department": "技术部",
                "phone": "139****5678",
                "avatar": None,
                "createdAt": "2024-01-01T00:00:00Z",
                "lastLoginAt": None,
                "isActive": True,
            },
            "user_003": {
                "id": "user_003",
                "username": "demo",
                "password_hash": default_password_hash,
                "displayName": "演示用户",
                "email": "demo@firm.com",
                "role": "user",
                "department": None,
                "phone": None,
                "avatar": None,
                "createdAt": "2024-01-01T00:00:00Z",
                "lastLoginAt": None,
                "isActive": True,
            },
        }
        store._persist()
