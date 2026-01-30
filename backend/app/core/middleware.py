"""
企业级中间件模块

功能特性：
- 请求日志记录
- 请求 ID 追踪
- 性能监控
- 异常处理
"""

from __future__ import annotations

import time
import uuid
from typing import Callable

from fastapi import Request, Response
from starlette.middleware.base import BaseHTTPMiddleware

from .logging import logger, set_request_id, get_request_id, log_performance


class RequestLoggingMiddleware(BaseHTTPMiddleware):
    """
    请求日志中间件
    
    记录每个请求的：
    - 请求 ID（用于追踪）
    - 请求方法和路径
    - 客户端 IP
    - 响应状态码
    - 处理耗时
    """
    
    # 不记录日志的路径
    SKIP_PATHS = {
        "/health",
        "/api/health",
        "/favicon.ico",
        "/docs",
        "/redoc",
        "/openapi.json",
    }
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        # 跳过不需要记录的路径
        if request.url.path in self.SKIP_PATHS:
            return await call_next(request)
        
        # 生成请求 ID
        request_id = request.headers.get("X-Request-ID", str(uuid.uuid4())[:8])
        set_request_id(request_id)
        
        # 记录请求开始
        start_time = time.perf_counter()
        client_ip = self._get_client_ip(request)
        
        logger.info(
            f"[REQUEST] {request.method} {request.url.path}",
            client_ip=client_ip,
            query=str(request.query_params) if request.query_params else None,
        )
        
        # 处理请求
        try:
            response = await call_next(request)
            
            # 计算耗时
            duration_ms = (time.perf_counter() - start_time) * 1000
            
            # 根据状态码选择日志级别
            if response.status_code >= 500:
                log_level = "error"
            elif response.status_code >= 400:
                log_level = "warning"
            else:
                log_level = "info"
            
            # 记录响应
            getattr(logger, log_level)(
                f"[RESPONSE] {request.method} {request.url.path} -> {response.status_code} ({duration_ms:.2f}ms)",
                status_code=response.status_code,
                duration_ms=round(duration_ms, 2),
                client_ip=client_ip,
            )
            
            # 记录慢请求
            if duration_ms > 500:  # 超过 500ms 视为慢请求
                log_performance(
                    operation=f"{request.method} {request.url.path}",
                    duration_ms=duration_ms,
                    client_ip=client_ip,
                    status_code=response.status_code,
                )
            
            # 添加响应头
            response.headers["X-Request-ID"] = request_id
            response.headers["X-Response-Time"] = f"{duration_ms:.2f}ms"
            
            return response
            
        except Exception as e:
            duration_ms = (time.perf_counter() - start_time) * 1000
            logger.exception(
                f"[ERROR] {request.method} {request.url.path} 处理异常",
                error=str(e),
                duration_ms=round(duration_ms, 2),
                client_ip=client_ip,
            )
            raise
    
    def _get_client_ip(self, request: Request) -> str:
        """获取客户端 IP"""
        forwarded_for = request.headers.get("X-Forwarded-For")
        if forwarded_for:
            return forwarded_for.split(",")[0].strip()
        
        real_ip = request.headers.get("X-Real-IP")
        if real_ip:
            return real_ip.strip()
        
        if request.client:
            return request.client.host
        
        return "unknown"


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """
    安全头中间件
    添加常用的安全响应头
    """
    
    async def dispatch(self, request: Request, call_next: Callable) -> Response:
        response = await call_next(request)
        
        # 添加安全头
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        return response


# 导出
__all__ = [
    "RequestLoggingMiddleware",
    "SecurityHeadersMiddleware",
]
