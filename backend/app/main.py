from __future__ import annotations

import os
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .core.config import settings
from .core.logging import setup_logging, logger
from .core.rate_limit import limiter, rate_limit_exceeded_handler, RateLimitExceeded
from .core.middleware import RequestLoggingMiddleware, SecurityHeadersMiddleware
from .routers import ai, auth, cases, dashboard, documents, due_diligence, knowledge, notifications, templates, users


@asynccontextmanager
async def lifespan(app: FastAPI):
    """应用生命周期管理"""
    # 启动时
    logger.info("=" * 60)
    logger.info(f"🚀 {settings.app_name} 启动中...")
    logger.info(f"📝 环境: {'生产' if os.getenv('ENV') == 'production' else '开发'}")
    logger.info(f"🔑 智谱 API: {'已配置' if settings.zhipu_api_key else '未配置'}")
    logger.info(f"🔑 OpenAI API: {'已配置' if settings.openai_api_key else '未配置'}")
    logger.info(f"🗄️ Neo4j: {'已配置' if settings.neo4j_uri else '未配置'}")
    logger.info(f"🗄️ MySQL: {settings.mysql_host}:{settings.mysql_port}/{settings.mysql_database}")
    
    # 初始化 MySQL 数据库
    try:
        from .db.session import init_db, SessionLocal
        from .db.crud import init_default_users
        
        init_db()
        logger.info("✅ MySQL 数据库初始化成功")
        
        # 初始化默认用户
        db = SessionLocal()
        try:
            init_default_users(db)
            logger.info("✅ 默认用户初始化完成")
        finally:
            db.close()
    except Exception as e:
        logger.warning(f"⚠️ MySQL 数据库初始化失败: {e}")
        logger.warning("将使用 JSON 文件存储作为降级方案")
    
    logger.info("=" * 60)
    
    yield
    
    # 关闭时
    logger.info("👋 应用正在关闭...")


def create_app() -> FastAPI:
    # 初始化日志系统
    log_level = os.getenv("LOG_LEVEL", "INFO")
    json_logs = os.getenv("JSON_LOGS", "false").lower() == "true"
    setup_logging(level=log_level, json_logs=json_logs)
    
    app = FastAPI(
        title=settings.app_name,
        description="AI 法务系统后端 API",
        version="1.0.0",
        lifespan=lifespan,
    )
    
    # 注册限流器
    app.state.limiter = limiter
    app.add_exception_handler(RateLimitExceeded, rate_limit_exceeded_handler)
    
    # 添加安全头中间件
    app.add_middleware(SecurityHeadersMiddleware)
    
    # 添加请求日志中间件
    app.add_middleware(RequestLoggingMiddleware)
    
    # CORS 中间件（放在最后，确保先执行）
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
        expose_headers=["*", "X-Request-ID", "X-Response-Time"],
    )

    # 全局异常处理
    @app.exception_handler(Exception)
    async def global_exception_handler(request: Request, exc: Exception):
        logger.exception(f"未处理的异常: {exc}")
        return JSONResponse(
            status_code=500,
            content={
                "error": "internal_server_error",
                "message": "服务器内部错误，请稍后再试",
            },
        )

    # 健康检查端点
    @app.get("/api/health", tags=["system"])
    def health():
        return {
            "ok": True,
            "service": settings.app_name,
            "version": "1.0.0",
        }

    # 注册路由
    app.include_router(auth.router, prefix="/api")  # 认证路由（公开）
    app.include_router(users.router, prefix="/api")  # 用户路由（需认证）
    app.include_router(cases.router, prefix="/api")
    app.include_router(documents.router, prefix="/api")
    app.include_router(templates.router, prefix="/api")
    app.include_router(knowledge.router, prefix="/api")
    app.include_router(notifications.router, prefix="/api")
    app.include_router(due_diligence.router, prefix="/api")
    app.include_router(dashboard.router, prefix="/api")
    app.include_router(ai.router, prefix="/api")

    return app


app = create_app()

