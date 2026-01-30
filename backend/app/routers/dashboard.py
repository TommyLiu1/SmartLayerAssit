from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends

from ..core.security import get_current_user, TokenData
from ..schemas import DashboardOverviewResponse

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("/overview", response_model=DashboardOverviewResponse)
def overview(user: TokenData = Depends(get_current_user)):
    stats = [
        {"label": "进行中案件", "value": "23", "change": "+3", "trend": "up"},
        {"label": "活跃律师", "value": "8", "change": "100%", "trend": "stable"},
        {"label": "本月处理量", "value": "47", "change": "+12%", "trend": "up"},
        {"label": "高风险预警", "value": "5", "change": "-2", "trend": "down"},
    ]

    case_pie = [
        {"name": "合同纠纷", "value": 12, "color": "#007AFF"},
        {"name": "知识产权", "value": 5, "color": "#AF52DE"},
        {"name": "劳动争议", "value": 3, "color": "#FF2D55"},
        {"name": "公司诉讼", "value": 2, "color": "#FF9500"},
        {"name": "其他", "value": 1, "color": "#8E8E93"},
    ]

    case_bar = [
        {"month": "1月", "合同纠纷": 8, "知识产权": 3, "劳动争议": 2},
        {"month": "2月", "合同纠纷": 10, "知识产权": 4, "劳动争议": 2},
        {"month": "3月", "合同纠纷": 12, "知识产权": 5, "劳动争议": 3},
    ]

    lawyers = [
        {"id": uuid4().hex, "name": "张律师", "avatar": "👨‍⚖️", "cases": 8, "capacity": 10, "efficiency": 92},
        {"id": uuid4().hex, "name": "李律师", "avatar": "👩‍⚖️", "cases": 6, "capacity": 10, "efficiency": 88},
        {"id": uuid4().hex, "name": "王律师", "avatar": "👨‍💼", "cases": 5, "capacity": 8, "efficiency": 95},
        {"id": uuid4().hex, "name": "陈律师", "avatar": "👩‍💼", "cases": 4, "capacity": 8, "efficiency": 85},
    ]

    compliance = {
        "score": 78,
        "documentComplianceRate": 95,
        "riskControlRate": 82,
        "processStandardRate": 88,
        "monthDelta": 5,
    }

    token_usage = [
        {"day": "周一", "tokens": 12000},
        {"day": "周二", "tokens": 15000},
        {"day": "周三", "tokens": 18000},
        {"day": "周四", "tokens": 14000},
        {"day": "周五", "tokens": 22000},
        {"day": "周六", "tokens": 8000},
        {"day": "周日", "tokens": 6000},
    ]

    realtime_alerts = [
        {"id": uuid4().hex, "type": "urgent", "title": "合同即将到期", "content": "甲公司服务协议将于3天后到期", "time": "2分钟前"},
        {"id": uuid4().hex, "type": "warning", "title": "开庭提醒", "content": "案件 2024-123 明日上午9:00开庭", "time": "1小时前"},
        {"id": uuid4().hex, "type": "info", "title": "文档待审核", "content": "3份律师函等待合伙人审批", "time": "3小时前"},
    ]

    timeline = [
        {"id": uuid4().hex, "case": "案件 2024-045", "title": "判决书已送达", "date": "2024-01-15", "status": "completed", "description": "一审判决，我方胜诉"},
        {"id": uuid4().hex, "case": "案件 2024-123", "title": "开庭审理", "date": "2024-01-19", "status": "upcoming", "description": "明日上午9:00，第二法庭"},
        {"id": uuid4().hex, "case": "案件 2024-156", "title": "证据交换", "date": "2024-01-22", "status": "scheduled", "description": "需准备相关证据材料"},
        {"id": uuid4().hex, "case": "案件 2024-178", "title": "立案申请", "date": "2024-01-25", "status": "pending", "description": "等待法院受理通知"},
    ]

    return {
        "stats": stats,
        "caseDistributionPie": case_pie,
        "caseDistributionBar": case_bar,
        "lawyers": lawyers,
        "compliance": compliance,
        "tokenUsage": token_usage,
        "realtimeAlerts": realtime_alerts,
        "caseTimeline": timeline,
    }

