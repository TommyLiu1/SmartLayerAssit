from __future__ import annotations

from uuid import uuid4

from fastapi import APIRouter, Depends

from ..core.security import get_current_user, TokenData
from ..deps import get_mirofish
from ..schemas import DueDiligenceSearchRequest, DueDiligenceSearchResponse
from ..services.mirofish_service import MiroFishService

router = APIRouter(prefix="/due-diligence", tags=["due-diligence"])


@router.post("/search", response_model=DueDiligenceSearchResponse)
def due_diligence_search(
    payload: DueDiligenceSearchRequest,
    mirofish: MiroFishService = Depends(get_mirofish),
    user: TokenData = Depends(get_current_user),
):
    company_name = payload.companyName.strip() or "科技有限公司"

    sentiment_data, recent_news = mirofish.sentiment(company_name)

    company = {
        "name": company_name,
        "legalPerson": "张某",
        "registeredCapital": "5000万元",
        "foundedDate": "2018-03-15",
        "status": "存续",
        "industry": "软件和信息技术服务业",
        "address": "北京市海淀区中关村大街1号",
        "employees": "200-500人",
        "score": 78,
    }

    relationships = [
        {"type": "shareholder", "name": "张某", "percent": "45%", "relation": "控股股东"},
        {"type": "shareholder", "name": "李某", "percent": "30%", "relation": "股东"},
        {"type": "subsidiary", "name": "子公司A", "percent": "100%", "relation": "全资子公司"},
        {"type": "subsidiary", "name": "子公司B", "percent": "51%", "relation": "控股子公司"},
        {"type": "investment", "name": "创投公司", "percent": "15%", "relation": "投资方"},
    ]

    risk_events = [
        {"id": uuid4().hex, "date": "2024-01-05", "level": "high", "title": "被监管约谈", "description": "因广告宣传问题"},
        {"id": uuid4().hex, "date": "2023-12-10", "level": "medium", "title": "劳动仲裁", "description": "1起劳动纠纷已结案"},
        {"id": uuid4().hex, "date": "2023-10-20", "level": "low", "title": "专利申请", "description": "新增3项发明专利"},
        {"id": uuid4().hex, "date": "2023-08-15", "level": "medium", "title": "合同纠纷", "description": "供应商合同争议"},
    ]

    legal_cases = [
        {"id": uuid4().hex, "caseNo": "(2023)京0108民初12345号", "type": "合同纠纷", "role": "被告", "status": "已结案", "result": "调解结案", "amount": "50万元", "date": "2023-11-20"},
        {"id": uuid4().hex, "caseNo": "(2023)京0108民初23456号", "type": "劳动争议", "role": "被告", "status": "已结案", "result": "败诉", "amount": "8万元", "date": "2023-12-15"},
        {"id": uuid4().hex, "caseNo": "(2024)京0108民初34567号", "type": "知识产权", "role": "原告", "status": "审理中", "result": "待判决", "amount": "200万元", "date": "2024-01-10"},
    ]

    compliance_items = [
        {"category": "工商登记", "status": "pass", "detail": "信息完整，无异常"},
        {"category": "税务合规", "status": "pass", "detail": "纳税正常"},
        {"category": "社保缴纳", "status": "warning", "detail": "存在1个月欠缴"},
        {"category": "环保资质", "status": "pass", "detail": "资质齐全"},
        {"category": "安全生产", "status": "fail", "detail": "2023年1起安全事故"},
        {"category": "知识产权", "status": "pass", "detail": "无侵权记录"},
    ]

    return {
        "company": company,
        "sentimentData": sentiment_data,
        "recentNews": recent_news,
        "relationships": relationships,
        "riskEvents": risk_events,
        "legalCases": legal_cases,
        "complianceItems": compliance_items,
    }

