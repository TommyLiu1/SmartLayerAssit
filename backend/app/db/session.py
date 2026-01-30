"""
数据库会话管理
"""

from __future__ import annotations

from typing import Generator

from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session

from ..core.config import settings
from ..core.logging import logger


# 创建数据库引擎
engine = create_engine(
    settings.mysql_url,
    pool_pre_ping=True,  # 连接池预检测
    pool_size=10,        # 连接池大小
    max_overflow=20,     # 最大溢出连接数
    pool_recycle=3600,   # 连接回收时间（秒）
    echo=False,          # 生产环境关闭 SQL 日志
)

# 创建会话工厂
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)


def get_db() -> Generator[Session, None, None]:
    """
    获取数据库会话（依赖注入）
    
    用法：
        @app.get("/users")
        def get_users(db: Session = Depends(get_db)):
            return db.query(User).all()
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """
    初始化数据库（创建所有表）
    
    在应用启动时调用
    """
    from .models import Base
    from sqlalchemy import inspect, text
    
    try:
        # 创建所有表（不会更新现有表结构）
        Base.metadata.create_all(bind=engine)
        logger.info("数据库表创建/检查完成")
        
        # 检查并添加缺失的列（简单的迁移）
        inspector = inspect(engine)
        
        if "user_settings" in inspector.get_table_names():
            existing_columns = {col["name"] for col in inspector.get_columns("user_settings")}
            
            # 需要添加的新列
            new_columns = {
                "email_notifications": "BOOLEAN DEFAULT TRUE",
                "case_updates": "BOOLEAN DEFAULT TRUE",
                "risk_alerts": "BOOLEAN DEFAULT TRUE",
                "document_reminders": "BOOLEAN DEFAULT TRUE",
            }
            
            with engine.connect() as conn:
                for col_name, col_def in new_columns.items():
                    if col_name not in existing_columns:
                        try:
                            conn.execute(text(f"ALTER TABLE user_settings ADD COLUMN {col_name} {col_def}"))
                            conn.commit()
                            logger.info(f"已添加列 user_settings.{col_name}")
                        except Exception as e:
                            logger.warning(f"添加列 {col_name} 失败（可能已存在）: {e}")
        
    except Exception as e:
        logger.error(f"数据库初始化失败: {e}")
        raise
