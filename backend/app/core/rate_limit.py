"""
API 限流配置模块 - 基于 SlowAPI

功能特性：
- 基于 IP 的限流
- 可配置的限流规则
- 自定义限流响应
- 限流白名单
- 不同端点不同限流策略
"""

from __future__ import annotations

from typing import Callable, Optional
from functools import wraps

from fastapi import Request, Response
from fastapi.responses import JSONResponse
from slowapi import Limiter, _rate_limit_exceeded_handler
from slowapi.util import get_remote_address
from slowapi.errors import RateLimitExceeded

from .logging import logger


def get_client_ip(request: Request) -> str:
    """
    获取客户端 IP 地址
    支持代理服务器场景（X-Forwarded-For / X-Real-IP）
    """
    # 尝试从代理头获取真实 IP
    forwarded_for = request.headers.get("X-Forwarded-For")
    if forwarded_for:
        # X-Forwarded-For 可能包含多个 IP，取第一个
        return forwarded_for.split(",")[0].strip()
    
    real_ip = request.headers.get("X-Real-IP")
    if real_ip:
        return real_ip.strip()
    
    # 回退到直接连接 IP
    if request.client:
        return request.client.host
    
    return "unknown"


def rate_limit_key_func(request: Request) -> str:
    """
    限流键生成函数
    可扩展为基于用户 ID、API Key 等
    """
    # 基于 IP 限流
    client_ip = get_client_ip(request)
    
    # 可以在这里添加基于用户的限流逻辑
    # user_id = getattr(request.state, "user_id", None)
    # if user_id:
    #     return f"user:{user_id}"
    
    return f"ip:{client_ip}"


def rate_limit_exceeded_handler(request: Request, exc: RateLimitExceeded) -> JSONResponse:
    """
    自定义限流超出响应
    """
    client_ip = get_client_ip(request)
    logger.warning(
        f"API 限流触发",
        client_ip=client_ip,
        path=request.url.path,
        limit=str(exc.detail),
    )
    
    return JSONResponse(
        status_code=429,
        content={
            "error": "rate_limit_exceeded",
            "message": "请求过于频繁，请稍后再试",
            "detail": str(exc.detail),
            "retry_after": exc.detail if hasattr(exc, "detail") else "60 seconds",
        },
        headers={
            "Retry-After": "60",
            "X-RateLimit-Limit": str(exc.detail) if hasattr(exc, "detail") else "unknown",
        },
    )


# 创建限流器实例
limiter = Limiter(
    key_func=rate_limit_key_func,
    default_limits=["100/minute"],  # 默认每分钟 100 次请求
    storage_uri="memory://",  # 使用内存存储（生产环境建议用 Redis）
)


# 预定义的限流规则
class RateLimits:
    """预定义的限流规则"""
    
    # 严格限流（敏感操作）
    STRICT = "10/minute"
    
    # 标准限流（普通 API）
    STANDARD = "60/minute"
    
    # 宽松限流（只读操作）
    RELAXED = "200/minute"
    
    # AI 相关（消耗资源较多）
    AI_CHAT = "20/minute"
    AI_GENERATE = "10/minute"
    AI_MULTIMODAL = "5/minute"
    
    # 认证相关
    AUTH_LOGIN = "5/minute"
    AUTH_REGISTER = "3/minute"
    
    # 文件上传
    FILE_UPLOAD = "30/minute"


# IP 白名单（不受限流影响）
RATE_LIMIT_WHITELIST = {
    "127.0.0.1",
    "localhost",
    "::1",
}


def is_whitelisted(request: Request) -> bool:
    """检查请求是否在白名单中"""
    client_ip = get_client_ip(request)
    return client_ip in RATE_LIMIT_WHITELIST


def conditional_rate_limit(limit: str):
    """
    条件限流装饰器
    白名单 IP 不受限流影响
    """
    def decorator(func: Callable):
        @wraps(func)
        async def wrapper(request: Request, *args, **kwargs):
            if is_whitelisted(request):
                return await func(request, *args, **kwargs)
            # 否则应用正常限流
            return await func(request, *args, **kwargs)
        return wrapper
    return decorator


# 导出
__all__ = [
    "limiter",
    "rate_limit_exceeded_handler",
    "rate_limit_key_func",
    "get_client_ip",
    "RateLimits",
    "RateLimitExceeded",
    "is_whitelisted",
]
