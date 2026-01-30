"""
数据库模型定义

使用 SQLAlchemy ORM 定义所有数据表
"""

from __future__ import annotations

from datetime import datetime
from typing import Optional

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Enum,
    ForeignKey,
    Integer,
    String,
    Text,
    func,
)
from sqlalchemy.orm import DeclarativeBase, relationship


class Base(DeclarativeBase):
    """SQLAlchemy 声明性基类"""
    pass


class User(Base):
    """用户表"""
    
    __tablename__ = "users"
    
    id = Column(String(36), primary_key=True, index=True, comment="用户ID（UUID）")
    username = Column(String(50), unique=True, nullable=False, index=True, comment="用户名")
    password_hash = Column(String(255), nullable=False, comment="密码哈希")
    display_name = Column(String(100), nullable=False, default="", comment="显示名称")
    email = Column(String(100), unique=True, nullable=True, index=True, comment="邮箱")
    phone = Column(String(20), nullable=True, comment="手机号")
    avatar = Column(String(500), nullable=True, comment="头像URL")
    role = Column(
        Enum("user", "lawyer", "admin", "superadmin", name="user_role"),
        nullable=False,
        default="user",
        comment="用户角色",
    )
    department = Column(String(100), nullable=True, comment="部门")
    is_active = Column(Boolean, nullable=False, default=True, comment="是否激活")
    
    # 时间戳
    created_at = Column(
        DateTime,
        nullable=False,
        default=func.now(),
        comment="创建时间",
    )
    updated_at = Column(
        DateTime,
        nullable=False,
        default=func.now(),
        onupdate=func.now(),
        comment="更新时间",
    )
    last_login_at = Column(DateTime, nullable=True, comment="最后登录时间")
    
    # 关联
    settings = relationship("UserSettings", back_populates="user", uselist=False, cascade="all, delete-orphan")
    
    def __repr__(self) -> str:
        return f"<User(id={self.id}, username={self.username}, role={self.role})>"
    
    def to_dict(self) -> dict:
        """转换为字典"""
        return {
            "id": self.id,
            "username": self.username,
            "displayName": self.display_name,
            "email": self.email,
            "phone": self.phone,
            "avatar": self.avatar,
            "role": self.role,
            "department": self.department,
            "isActive": self.is_active,
            "createdAt": self.created_at.isoformat() if self.created_at else None,
            "lastLoginAt": self.last_login_at.isoformat() if self.last_login_at else None,
        }


class UserSettings(Base):
    """用户设置表"""
    
    __tablename__ = "user_settings"
    
    id = Column(Integer, primary_key=True, autoincrement=True, comment="设置ID")
    user_id = Column(
        String(36),
        ForeignKey("users.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
        index=True,
        comment="用户ID",
    )
    
    # 设置项
    dark_mode = Column(Boolean, nullable=False, default=False, comment="深色模式")
    notifications = Column(Boolean, nullable=False, default=True, comment="推送通知")
    language = Column(String(10), nullable=False, default="zh-CN", comment="语言")
    timezone = Column(String(50), nullable=False, default="Asia/Shanghai", comment="时区")
    ai_model = Column(String(50), nullable=False, default="glm-4-flash", comment="AI模型")
    auto_save = Column(Boolean, nullable=False, default=True, comment="自动保存")
    auto_save_interval = Column(Integer, nullable=False, default=30, comment="自动保存间隔（秒）")
    
    # 通知偏好
    email_notifications = Column(Boolean, nullable=False, default=True, comment="邮件通知")
    case_updates = Column(Boolean, nullable=False, default=True, comment="案件更新通知")
    risk_alerts = Column(Boolean, nullable=False, default=True, comment="风险预警通知")
    document_reminders = Column(Boolean, nullable=False, default=True, comment="文档提醒通知")
    
    # 时间戳
    created_at = Column(DateTime, nullable=False, default=func.now(), comment="创建时间")
    updated_at = Column(DateTime, nullable=False, default=func.now(), onupdate=func.now(), comment="更新时间")
    
    # 关联
    user = relationship("User", back_populates="settings")
    
    def __repr__(self) -> str:
        return f"<UserSettings(user_id={self.user_id})>"
    
    def to_dict(self) -> dict:
        """转换为字典"""
        return {
            "darkMode": self.dark_mode,
            "notifications": self.notifications,
            "language": self.language,
            "timezone": self.timezone,
            "aiModel": self.ai_model,
            "autoSave": self.auto_save,
            "autoSaveInterval": self.auto_save_interval,
            "emailNotifications": self.email_notifications,
            "caseUpdates": self.case_updates,
            "riskAlerts": self.risk_alerts,
            "documentReminders": self.document_reminders,
        }
