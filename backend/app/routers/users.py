"""
用户路由 - 用户信息和系统设置管理

提供用户相关功能：
- GET /users/profile: 获取当前用户详细资料
- PUT /users/profile: 更新用户资料
- POST /users/password: 修改密码
- GET /users/settings: 获取系统设置
- PUT /users/settings: 更新系统设置

支持 MySQL 数据库存储，如果 MySQL 不可用则降级到 JSON 文件存储
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session

from ..core.logging import logger
from ..core.security import (
    verify_password,
    hash_password,
    get_current_user,
    TokenData,
)
from ..schemas import (
    UserOut,
    UserUpdate,
    UserProfileResponse,
    ChangePasswordRequest,
    SystemSettings,
    UpdateSettingsRequest,
    OkResponse,
)

router = APIRouter(prefix="/users", tags=["users"])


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
    """将字典用户数据转换为 UserOut"""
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


# ============== 用户资料 ==============

@router.get("/profile", response_model=UserProfileResponse)
async def get_user_profile(user: TokenData = Depends(get_current_user)):
    """
    获取当前用户详细资料
    
    包含用户基本信息和统计数据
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
            
            # 获取统计数据（从 JSON store 获取案件数据）
            stats = _get_user_stats_from_json(user.user_id)
            
            return UserProfileResponse(
                user=_user_model_to_out(user_data),
                stats=stats,
            )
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
        
        stats = _get_user_stats_from_json(user.user_id)
        
        return UserProfileResponse(
            user=_user_dict_to_out(user_data),
            stats=stats,
        )


@router.put("/profile", response_model=UserOut)
async def update_user_profile(
    payload: UserUpdate,
    user: TokenData = Depends(get_current_user),
):
    """
    更新用户资料
    
    可更新字段：
    - displayName: 显示名称
    - email: 邮箱
    - phone: 手机号
    - avatar: 头像 URL
    - department: 部门
    """
    db = get_db_session()
    
    if db:
        try:
            from ..db.crud import get_user_by_id, update_user
            
            user_data = get_user_by_id(db, user.user_id)
            
            if not user_data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="用户不存在",
                )
            
            # 映射字段名
            update_kwargs = {}
            if payload.displayName is not None:
                update_kwargs["display_name"] = payload.displayName
            if payload.email is not None:
                update_kwargs["email"] = payload.email
            if payload.phone is not None:
                update_kwargs["phone"] = payload.phone
            if payload.avatar is not None:
                update_kwargs["avatar"] = payload.avatar
            if payload.department is not None:
                update_kwargs["department"] = payload.department
            
            updated_user = update_user(db, user_data, **update_kwargs)
            
            logger.info(f"用户资料更新 (MySQL): user_id={user.user_id}")
            
            return _user_model_to_out(updated_user)
        finally:
            db.close()
    else:
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        users = store.data.get("users", {})
        
        if user.user_id not in users:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="用户不存在",
            )
        
        user_data = users[user.user_id]
        
        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if value is not None:
                user_data[key] = value
        
        users[user.user_id] = user_data
        store.data["users"] = users
        store._persist()
        
        logger.info(f"用户资料更新 (JSON): user_id={user.user_id}")
        
        return _user_dict_to_out(user_data)


# ============== 密码修改 ==============

@router.post("/password", response_model=OkResponse)
async def change_password(
    payload: ChangePasswordRequest,
    user: TokenData = Depends(get_current_user),
):
    """
    修改密码
    
    需要提供旧密码验证身份
    """
    db = get_db_session()
    
    if db:
        try:
            from ..db.crud import get_user_by_id, update_user_password
            
            user_data = get_user_by_id(db, user.user_id)
            
            if not user_data:
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail="用户不存在",
                )
            
            if not verify_password(payload.oldPassword, user_data.password_hash):
                logger.warning(f"密码修改失败 - 旧密码错误: user_id={user.user_id}")
                raise HTTPException(
                    status_code=status.HTTP_400_BAD_REQUEST,
                    detail="旧密码错误",
                )
            
            update_user_password(db, user_data, payload.newPassword)
            
            logger.info(f"密码修改成功 (MySQL): user_id={user.user_id}")
            
            return OkResponse()
        finally:
            db.close()
    else:
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        users = store.data.get("users", {})
        
        if user.user_id not in users:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="用户不存在",
            )
        
        user_data = users[user.user_id]
        
        if not verify_password(payload.oldPassword, user_data["password_hash"]):
            logger.warning(f"密码修改失败 - 旧密码错误: user_id={user.user_id}")
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="旧密码错误",
            )
        
        user_data["password_hash"] = hash_password(payload.newPassword)
        users[user.user_id] = user_data
        store.data["users"] = users
        store._persist()
        
        logger.info(f"密码修改成功 (JSON): user_id={user.user_id}")
        
        return OkResponse()


# ============== 系统设置 ==============

@router.get("/settings", response_model=SystemSettings)
async def get_user_settings(user: TokenData = Depends(get_current_user)):
    """
    获取用户系统设置
    """
    db = get_db_session()
    
    if db:
        try:
            from ..db.crud import get_or_create_user_settings
            
            settings = get_or_create_user_settings(db, user.user_id)
            
            return SystemSettings(**settings.to_dict())
        finally:
            db.close()
    else:
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        user_settings = _get_or_create_json_settings(user.user_id, store)
        
        return SystemSettings(**user_settings)


@router.put("/settings", response_model=SystemSettings)
async def update_user_settings(
    payload: UpdateSettingsRequest,
    user: TokenData = Depends(get_current_user),
):
    """
    更新用户系统设置
    """
    db = get_db_session()
    
    if db:
        try:
            from ..db.crud import get_or_create_user_settings, update_user_settings
            
            settings = get_or_create_user_settings(db, user.user_id)
            
            # 映射字段名
            update_kwargs = {}
            if payload.darkMode is not None:
                update_kwargs["dark_mode"] = payload.darkMode
            if payload.notifications is not None:
                update_kwargs["notifications"] = payload.notifications
            if payload.language is not None:
                update_kwargs["language"] = payload.language
            if payload.timezone is not None:
                update_kwargs["timezone"] = payload.timezone
            if payload.aiModel is not None:
                update_kwargs["ai_model"] = payload.aiModel
            if payload.autoSave is not None:
                update_kwargs["auto_save"] = payload.autoSave
            if payload.autoSaveInterval is not None:
                update_kwargs["auto_save_interval"] = payload.autoSaveInterval
            # 通知偏好
            if payload.emailNotifications is not None:
                update_kwargs["email_notifications"] = payload.emailNotifications
            if payload.caseUpdates is not None:
                update_kwargs["case_updates"] = payload.caseUpdates
            if payload.riskAlerts is not None:
                update_kwargs["risk_alerts"] = payload.riskAlerts
            if payload.documentReminders is not None:
                update_kwargs["document_reminders"] = payload.documentReminders
            
            updated_settings = update_user_settings(db, settings, **update_kwargs)
            
            logger.info(f"用户设置更新 (MySQL): user_id={user.user_id}")
            
            return SystemSettings(**updated_settings.to_dict())
        except Exception as e:
            logger.error(f"更新用户设置失败 (MySQL): {e}")
            db.rollback()
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail=f"更新设置失败: {str(e)}"
            )
        finally:
            db.close()
    else:
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        
        if "user_settings" not in store.data:
            store.data["user_settings"] = {}
        
        user_settings = _get_or_create_json_settings(user.user_id, store)
        
        update_data = payload.model_dump(exclude_unset=True)
        for key, value in update_data.items():
            if value is not None:
                user_settings[key] = value
        
        store.data["user_settings"][user.user_id] = user_settings
        store._persist()
        
        logger.info(f"用户设置更新 (JSON): user_id={user.user_id}")
        
        return SystemSettings(**user_settings)


# ============== 辅助函数 ==============

def _get_user_stats_from_json(user_id: str) -> dict:
    """从 JSON 存储获取用户统计数据"""
    try:
        from ..deps import get_store as get_json_store
        
        store = get_json_store()
        cases = store.data.get("cases", {})
        
        user_cases = [
            c for c in cases.values() 
            if c.get("lawyer") == user_id or c.get("assignedTo") == user_id
        ]
        
        in_progress = len([c for c in user_cases if c.get("status") == "in-progress"])
        completed = len([c for c in user_cases if c.get("status") == "closed"])
        total = len(user_cases)
        
        efficiency = int((completed / total * 100) if total > 0 else 0)
        
        return {
            "inProgress": in_progress,
            "completed": completed,
            "monthlyProcessed": completed + in_progress,
            "efficiency": max(efficiency, 75),
        }
    except Exception:
        return {
            "inProgress": 0,
            "completed": 0,
            "monthlyProcessed": 0,
            "efficiency": 75,
        }


def _get_or_create_json_settings(user_id: str, store) -> dict:
    """获取或创建 JSON 用户设置"""
    if "user_settings" not in store.data:
        store.data["user_settings"] = {}
    
    default_settings = {
        "darkMode": False,
        "notifications": True,
        "language": "zh-CN",
        "timezone": "Asia/Shanghai",
        "aiModel": "glm-4-flash",
        "autoSave": True,
        "autoSaveInterval": 30,
        "emailNotifications": True,
        "caseUpdates": True,
        "riskAlerts": True,
        "documentReminders": True,
    }
    
    if user_id not in store.data["user_settings"]:
        store.data["user_settings"][user_id] = default_settings.copy()
        store._persist()
    else:
        # 确保旧数据包含新字段
        current = store.data["user_settings"][user_id]
        for key, value in default_settings.items():
            if key not in current:
                current[key] = value
        store.data["user_settings"][user_id] = current
    
    return store.data["user_settings"][user_id]
