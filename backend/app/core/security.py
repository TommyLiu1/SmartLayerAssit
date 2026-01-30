"""
JWT 认证模块 - 基于 HS256 算法

功能特性：
- Access Token（短期令牌，用于 API 访问）
- Refresh Token（长期令牌，用于刷新 Access Token）
- 密码哈希与验证
- Token 黑名单（用于登出）
"""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from typing import Optional, Any, Dict
from uuid import uuid4

from jose import jwt, JWTError
from passlib.context import CryptContext
from fastapi import HTTPException, status, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from .config import settings
from .logging import logger

# 密码哈希上下文 - 使用 bcrypt 的截断选项以兼容长密码
pwd_context = CryptContext(
    schemes=["bcrypt"],
    deprecated="auto",
    bcrypt__rounds=12,  # 推荐的轮数
)

# Bearer Token 安全方案
security = HTTPBearer(auto_error=False)

# Token 黑名单（生产环境应使用 Redis）
token_blacklist: set[str] = set()


class TokenType:
    """Token 类型常量"""
    ACCESS = "access"
    REFRESH = "refresh"


def _truncate_password(password: str) -> str:
    """
    截断密码到 72 字节（bcrypt 的限制）
    
    bcrypt 只处理前 72 字节的密码，超出部分会被忽略。
    为了兼容性，我们在这里显式截断。
    """
    password_bytes = password.encode('utf-8')
    if len(password_bytes) > 72:
        # 截断到 72 字节，确保不会在多字节字符中间截断
        password_bytes = password_bytes[:72]
        # 尝试解码，如果失败则继续截断直到成功
        while password_bytes:
            try:
                return password_bytes.decode('utf-8')
            except UnicodeDecodeError:
                password_bytes = password_bytes[:-1]
        return password[:72]  # 降级方案
    return password


def verify_password(plain_password: str, hashed_password: str) -> bool:
    """验证密码"""
    truncated = _truncate_password(plain_password)
    return pwd_context.verify(truncated, hashed_password)


def hash_password(password: str) -> str:
    """哈希密码"""
    truncated = _truncate_password(password)
    return pwd_context.hash(truncated)


def create_access_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    创建 Access Token
    
    Args:
        data: 要编码的数据（通常包含 user_id, username 等）
        expires_delta: 过期时间增量
    
    Returns:
        JWT token 字符串
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            minutes=settings.jwt_access_token_expire_minutes
        )
    
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": TokenType.ACCESS,
        "jti": uuid4().hex,  # JWT ID，用于黑名单
    })
    
    encoded_jwt = jwt.encode(
        to_encode,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )
    
    logger.debug(f"创建 Access Token", user_id=data.get("sub"))
    return encoded_jwt


def create_refresh_token(
    data: Dict[str, Any],
    expires_delta: Optional[timedelta] = None,
) -> str:
    """
    创建 Refresh Token
    
    Args:
        data: 要编码的数据
        expires_delta: 过期时间增量
    
    Returns:
        JWT refresh token 字符串
    """
    to_encode = data.copy()
    
    if expires_delta:
        expire = datetime.now(timezone.utc) + expires_delta
    else:
        expire = datetime.now(timezone.utc) + timedelta(
            days=settings.jwt_refresh_token_expire_days
        )
    
    to_encode.update({
        "exp": expire,
        "iat": datetime.now(timezone.utc),
        "type": TokenType.REFRESH,
        "jti": uuid4().hex,
    })
    
    encoded_jwt = jwt.encode(
        to_encode,
        settings.jwt_secret_key,
        algorithm=settings.jwt_algorithm,
    )
    
    logger.debug(f"创建 Refresh Token", user_id=data.get("sub"))
    return encoded_jwt


def decode_token(token: str) -> Dict[str, Any]:
    """
    解码并验证 Token
    
    Args:
        token: JWT token 字符串
    
    Returns:
        解码后的数据
    
    Raises:
        HTTPException: Token 无效或已过期
    """
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
        )
        
        # 检查是否在黑名单中
        jti = payload.get("jti")
        if jti and jti in token_blacklist:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token 已失效",
                headers={"WWW-Authenticate": "Bearer"},
            )
        
        return payload
        
    except jwt.ExpiredSignatureError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token 已过期",
            headers={"WWW-Authenticate": "Bearer"},
        )
    except JWTError as e:
        logger.warning(f"Token 解码失败: {e}")
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效的 Token",
            headers={"WWW-Authenticate": "Bearer"},
        )


def invalidate_token(token: str) -> bool:
    """
    使 Token 失效（加入黑名单）
    
    Args:
        token: JWT token 字符串
    
    Returns:
        是否成功
    """
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret_key,
            algorithms=[settings.jwt_algorithm],
            options={"verify_exp": False},  # 即使过期也能获取 jti
        )
        jti = payload.get("jti")
        if jti:
            token_blacklist.add(jti)
            logger.info(f"Token 已加入黑名单", jti=jti)
            return True
    except JWTError:
        pass
    return False


class TokenData:
    """Token 数据模型"""
    def __init__(
        self,
        user_id: str,
        username: str,
        email: Optional[str] = None,
        role: str = "user",
        token_type: str = TokenType.ACCESS,
    ):
        self.user_id = user_id
        self.username = username
        self.email = email
        self.role = role
        self.token_type = token_type


async def get_current_user(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> TokenData:
    """
    获取当前用户（依赖注入）
    
    用法：
        @app.get("/protected")
        def protected_route(user: TokenData = Depends(get_current_user)):
            return {"user_id": user.user_id}
    """
    if not credentials:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="未提供认证凭证",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    payload = decode_token(token)
    
    # 验证是 Access Token
    if payload.get("type") != TokenType.ACCESS:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="无效的 Token 类型",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id = payload.get("sub")
    if not user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Token 中缺少用户信息",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return TokenData(
        user_id=user_id,
        username=payload.get("username", ""),
        email=payload.get("email"),
        role=payload.get("role", "user"),
        token_type=payload.get("type", TokenType.ACCESS),
    )


async def get_current_user_optional(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[TokenData]:
    """
    获取当前用户（可选，不强制要求认证）
    """
    if not credentials:
        return None
    
    try:
        return await get_current_user(credentials)
    except HTTPException:
        return None


def require_role(*roles: str):
    """
    角色权限装饰器
    
    用法：
        @app.get("/admin")
        @require_role("admin", "superadmin")
        def admin_route(user: TokenData = Depends(get_current_user)):
            return {"admin": True}
    """
    async def role_checker(user: TokenData = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="权限不足",
            )
        return user
    return role_checker


# 导出
__all__ = [
    "verify_password",
    "hash_password",
    "create_access_token",
    "create_refresh_token",
    "decode_token",
    "invalidate_token",
    "get_current_user",
    "get_current_user_optional",
    "require_role",
    "TokenData",
    "TokenType",
]
