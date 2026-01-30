"""
用户 CRUD 操作

提供用户和用户设置的增删改查功能
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional
from uuid import uuid4

from sqlalchemy.orm import Session

from ..core.logging import logger
from ..core.security import hash_password
from .models import User, UserSettings


# ============== 用户 CRUD ==============

def get_user_by_id(db: Session, user_id: str) -> Optional[User]:
    """根据 ID 获取用户"""
    return db.query(User).filter(User.id == user_id).first()


def get_user_by_username(db: Session, username: str) -> Optional[User]:
    """根据用户名获取用户"""
    return db.query(User).filter(User.username == username).first()


def get_user_by_email(db: Session, email: str) -> Optional[User]:
    """根据邮箱获取用户"""
    return db.query(User).filter(User.email == email).first()


def get_users(
    db: Session,
    skip: int = 0,
    limit: int = 100,
    role: Optional[str] = None,
    is_active: Optional[bool] = None,
) -> list[User]:
    """获取用户列表"""
    query = db.query(User)
    
    if role:
        query = query.filter(User.role == role)
    if is_active is not None:
        query = query.filter(User.is_active == is_active)
    
    return query.offset(skip).limit(limit).all()


def create_user(
    db: Session,
    username: str,
    password: str,
    display_name: str = "",
    email: Optional[str] = None,
    phone: Optional[str] = None,
    role: str = "user",
    department: Optional[str] = None,
) -> User:
    """创建新用户"""
    user_id = uuid4().hex
    password_hash = hash_password(password)
    
    user = User(
        id=user_id,
        username=username,
        password_hash=password_hash,
        display_name=display_name or username,
        email=email,
        phone=phone,
        role=role,
        department=department,
        is_active=True,
    )
    
    db.add(user)
    db.commit()
    db.refresh(user)
    
    logger.info(f"用户创建成功: user_id={user_id}, username={username}")
    return user


def update_user(
    db: Session,
    user: User,
    **kwargs,
) -> User:
    """更新用户信息"""
    allowed_fields = {
        "display_name", "email", "phone", "avatar", 
        "role", "department", "is_active"
    }
    
    for key, value in kwargs.items():
        if key in allowed_fields and value is not None:
            setattr(user, key, value)
    
    db.commit()
    db.refresh(user)
    
    logger.info(f"用户更新成功: user_id={user.id}")
    return user


def update_user_password(db: Session, user: User, new_password: str) -> User:
    """更新用户密码"""
    user.password_hash = hash_password(new_password)
    db.commit()
    db.refresh(user)
    
    logger.info(f"用户密码更新成功: user_id={user.id}")
    return user


def update_user_login_time(db: Session, user: User) -> User:
    """更新用户最后登录时间"""
    user.last_login_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(user)
    return user


def delete_user(db: Session, user: User) -> bool:
    """删除用户"""
    user_id = user.id
    db.delete(user)
    db.commit()
    
    logger.info(f"用户删除成功: user_id={user_id}")
    return True


# ============== 用户设置 CRUD ==============

def get_user_settings(db: Session, user_id: str) -> Optional[UserSettings]:
    """获取用户设置"""
    return db.query(UserSettings).filter(UserSettings.user_id == user_id).first()


def get_or_create_user_settings(db: Session, user_id: str) -> UserSettings:
    """获取或创建用户设置"""
    settings = get_user_settings(db, user_id)
    
    if not settings:
        settings = UserSettings(user_id=user_id)
        db.add(settings)
        db.commit()
        db.refresh(settings)
        logger.info(f"用户设置创建成功: user_id={user_id}")
    
    return settings


def update_user_settings(
    db: Session,
    settings: UserSettings,
    **kwargs,
) -> UserSettings:
    """更新用户设置"""
    allowed_fields = {
        "dark_mode", "notifications", "language", 
        "timezone", "ai_model", "auto_save", "auto_save_interval",
        # 通知偏好
        "email_notifications", "case_updates", "risk_alerts", "document_reminders"
    }
    
    for key, value in kwargs.items():
        if key in allowed_fields and value is not None:
            setattr(settings, key, value)
    
    db.commit()
    db.refresh(settings)
    
    logger.info(f"用户设置更新成功: user_id={settings.user_id}")
    return settings


# ============== 初始化默认用户 ==============

def init_default_users(db: Session) -> None:
    """
    初始化默认用户
    
    在首次启动时创建测试用户
    """
    default_users = [
        {
            "username": "zhang_lawyer",
            "password": "password123",
            "display_name": "张律师",
            "email": "zhang.lawyer@firm.com",
            "role": "lawyer",
            "department": "法务部",
            "phone": "138****1234",
        },
        {
            "username": "admin",
            "password": "password123",
            "display_name": "系统管理员",
            "email": "admin@firm.com",
            "role": "admin",
            "department": "技术部",
            "phone": "139****5678",
        },
        {
            "username": "demo",
            "password": "password123",
            "display_name": "演示用户",
            "email": "demo@firm.com",
            "role": "user",
            "department": None,
            "phone": None,
        },
    ]
    
    for user_data in default_users:
        existing = get_user_by_username(db, user_data["username"])
        if not existing:
            create_user(db, **user_data)
            logger.info(f"默认用户创建: {user_data['username']}")
        else:
            logger.debug(f"默认用户已存在: {user_data['username']}")
