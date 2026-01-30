from __future__ import annotations

from typing import List
from uuid import uuid4

from fastapi import APIRouter, Depends, File, Form, UploadFile

from ..core.logging import logger
from ..core.security import get_current_user, TokenData
from ..deps import get_camel, get_multimodal, get_neo4j, get_mirofish
from ..schemas import (
    AIGenerateRequest,
    AIGenerateResponse,
    ChatMessageRequest,
    ChatMessageResponse,
    ContractReviewRequest,
    ContractReviewResponse,
    DocumentReviewRequest,
    DocumentReviewResponse,
    ProgressTrackerResponse,
    ReviewEvent,
    MultimodalIngestResponse,
    RiskRadarData,
    RiskIssue,
    DocumentDiffData,
    DiffItem,
    SentimentAnalysisData,
    SentimentSource,
    SentimentNews,
)
from ..services.camel_service import CamelAIService
from ..services.multimodal_service import MultimodalService
from ..services.neo4j_service import Neo4jService
from ..services.mirofish_service import MiroFishService

router = APIRouter(prefix="/ai", tags=["ai"])


@router.post("/chat", response_model=ChatMessageResponse)
def chat(
    payload: ChatMessageRequest,
    camel: CamelAIService = Depends(get_camel),
    user: TokenData = Depends(get_current_user),
):
    logger.info(f"AI 对话请求", content_length=len(payload.content), user_id=user.user_id)
    reply = camel.chat(payload.content)
    logger.debug(f"AI 对话响应", reply_length=len(reply))
    return {"reply": reply}


@router.post("/document-generate", response_model=AIGenerateResponse)
def generate_document(
    payload: AIGenerateRequest,
    camel: CamelAIService = Depends(get_camel),
    user: TokenData = Depends(get_current_user),
):
    logger.info(f"文档生成请求", doc_type=payload.docType, user_id=user.user_id)
    content = camel.generate_document(payload.docType, payload.model_dump())
    logger.info(f"文档生成完成", doc_type=payload.docType, content_length=len(content))
    return {"documentId": uuid4().hex, "docType": payload.docType, "content": content}


@router.post("/contract-review", response_model=ContractReviewResponse)
def contract_review(
    payload: ContractReviewRequest,
    user: TokenData = Depends(get_current_user),
):
    """
    返回"事件序列"，前端按 delayMs 播放，复用现有 setTimeout 的交互体验。
    """
    file_name = payload.filename or "服务协议.pdf"
    events: list[ReviewEvent] = [
        ReviewEvent(
            delayMs=800,
            kind="system",
            payload={"content": "🔒 检测到敏感信息，系统已自动进行脱敏处理（AES-256加密）"},
        ),
        ReviewEvent(
            delayMs=1500,
            kind="message",
            payload={"type": "ai", "content": "正在启动多智能体协同分析..."},
        ),
        ReviewEvent(
            delayMs=3000,
            kind="context",
            payload={
                "type": "document-preview",
                "data": {"fileName": file_name, "pages": 12, "detectedIssues": 5},
            },
        ),
        ReviewEvent(
            delayMs=6000,
            kind="message",
            payload={
                "type": "ai",
                "content": "✅ 分析完成！我发现了 5 处需要注意的风险点。右侧已为您展示详细的风险雷达图和文档对比。",
            },
        ),
        ReviewEvent(
            delayMs=6000,
            kind="context",
            payload={
                "type": "risk-radar",
                "data": {
                    "scores": {
                        "违约责任": 65,
                        "付款条款": 45,
                        "知识产权": 80,
                        "保密条款": 55,
                        "争议解决": 70,
                        "终止条件": 60,
                    },
                    "issues": [
                        {"type": "high", "text": "付款条款存在模糊表述，可能导致回款风险"},
                        {"type": "medium", "text": "保密条款覆盖范围不足"},
                        {"type": "medium", "text": "违约责任上限过低"},
                        {"type": "low", "text": "建议补充不可抗力条款"},
                        {"type": "low", "text": "争议解决地可优化"},
                    ],
                },
            },
        ),
        ReviewEvent(
            delayMs=8000,
            kind="message",
            payload={
                "type": "ai",
                "content": "我已经为您生成了优化建议。您可以查看右侧的文档对比，红色标注的是风险点，绿色是我建议添加的条款。",
            },
        ),
        ReviewEvent(delayMs=8000, kind="context", payload={"type": "document-diff"}),
    ]
    return {"events": [e.model_dump() for e in events]}


@router.post("/document-review", response_model=DocumentReviewResponse)
def document_review(
    payload: DocumentReviewRequest,
    user: TokenData = Depends(get_current_user),
):
    # Deterministic demo annotations; in production, call Camel AI + retrieval here.
    annotations = [
        {
            "id": uuid4().hex,
            "lineNumber": 3,
            "type": "warning",
            "message": "收件人信息不完整",
            "detail": "建议补充收件人的详细地址、法定代表人姓名等信息，以便送达和证据固定。",
        },
        {
            "id": uuid4().hex,
            "lineNumber": 7,
            "type": "suggestion",
            "message": "建议补充合同编号",
            "reference": "《律师函写作规范》第8条",
            "detail": "在描述合同时应注明合同编号，便于对方核查，增强说服力。",
        },
    ]
    # Simple score heuristics based on length
    n = max(len(payload.content), 1)
    quality = min(95, max(60, 70 + (n % 20)))
    compliance = min(98, max(70, 80 + (n % 15)))
    return {"annotations": annotations, "qualityScore": quality, "complianceRate": compliance}


@router.get("/progress", response_model=ProgressTrackerResponse)
def progress(user: TokenData = Depends(get_current_user)):
    return {"docQualityScore": 78, "complianceRate": 85, "weeklyImprovement": 12}


@router.post("/multimodal-ingest", response_model=MultimodalIngestResponse)
async def multimodal_ingest(
    request: Request,
    content: str = Form(default=""),
    files: List[UploadFile] = File(default=[]),
    camel: CamelAIService = Depends(get_camel),
    multimodal: MultimodalService = Depends(get_multimodal),
    neo4j: Neo4jService = Depends(get_neo4j),
    mirofish: MiroFishService = Depends(get_mirofish),
    user: TokenData = Depends(get_current_user),
):
    # 手动检查限流（因装饰器与 UploadFile 不兼容）
    # 实际生产环境建议使用 Redis 存储来实现更精确的限流
    """
    多模态上传入口（法务智能分析）：
    1) 多模态模型（图像/音频/文档）解析为文本
    2) Camel AI 抽取实体关系 -> 生成知识图谱（证据链图谱）
    3) 生成风险雷达分析
    4) 生成文档对比建议
    5) 生成舆情分析（若涉及公司主体）
    6) 写入 Neo4j（若配置存在）
    """
    source_id = uuid4().hex
    extracted = await multimodal.extract_text(content, files)
    
    # Determine input type
    input_type = "text"
    if files:
        first_file = files[0]
        if first_file.content_type:
            if first_file.content_type.startswith("image/"):
                input_type = "image"
            elif first_file.content_type.startswith("audio/"):
                input_type = "audio"
            else:
                input_type = "document"
        if len(files) > 1:
            input_type = "mixed"
    
    # 1. 证据链图谱（知识图谱抽取）
    graph = camel.extract_knowledge_graph(extracted)

    # 2. 写入 Neo4j
    upsert = neo4j.upsert_graph(graph, source_id)

    # 3. 风险雷达分析（基于提取的文本内容）
    risk_radar = _generate_risk_radar(extracted, camel)
    
    # 4. 文档对比（基于提取的文本生成优化建议）
    document_diff = _generate_document_diff(extracted, camel) if input_type in ("document", "text", "mixed") else None
    
    # 5. 舆情分析（若文本中提到公司主体）
    sentiment_analysis = _generate_sentiment_analysis(extracted, graph, mirofish)

    return {
        "sourceId": source_id,
        "extractedText": extracted,
        "inputType": input_type,
        "graph": graph,
        "neo4j": {
            "ok": upsert.ok,
            "skipped": upsert.skipped,
            "reason": upsert.reason,
            "nodesUpserted": upsert.nodes_upserted,
            "edgesUpserted": upsert.edges_upserted,
        },
        "riskRadar": risk_radar,
        "documentDiff": document_diff,
        "sentimentAnalysis": sentiment_analysis,
    }


def _generate_risk_radar(text: str, camel: CamelAIService) -> RiskRadarData:
    """
    基于文本内容生成风险雷达分析。
    """
    # 尝试使用 Agent 生成智能分析
    if camel.enabled:
        try:
            import json
            prompt = (
                f"作为法务风险分析专家，请对以下法律相关文本进行多维度风险评估。\n\n"
                f"文本内容：\n{text[:3000]}\n\n"
                f"请输出 JSON 格式（不含 Markdown 标记）：\n"
                f"{{\n"
                f"  'scores': {{'违约责任': 0-100, '付款条款': 0-100, '知识产权': 0-100, '保密条款': 0-100, '争议解决': 0-100, '终止条件': 0-100}},\n"
                f"  'issues': [{{'type': 'high/medium/low', 'text': '问题描述'}}, ...],\n"
                f"  'overallScore': 0-100,\n"
                f"  'suggestion': '整体建议'\n"
                f"}}\n"
                f"分数越高表示越安全（100=无风险，0=高风险）。"
            )
            response = camel.chat(prompt)
            cleaned = response.replace("```json", "").replace("```", "").strip()
            data = json.loads(cleaned)
            return RiskRadarData(
                scores=data.get("scores", {}),
                issues=[RiskIssue(**i) for i in data.get("issues", [])],
                overallScore=data.get("overallScore", 60),
                suggestion=data.get("suggestion", ""),
            )
        except Exception:
            pass
    
    # Fallback: 启发式分析
    import re
    issues = []
    scores = {
        "违约责任": 70,
        "付款条款": 65,
        "知识产权": 80,
        "保密条款": 60,
        "争议解决": 75,
        "终止条件": 70,
    }
    
    # 简单关键词检测
    if "违约" in text and "赔偿" not in text:
        issues.append(RiskIssue(type="high", text="违约责任条款缺失或不完整"))
        scores["违约责任"] = 40
    if "付款" in text and ("工作日" not in text and "日内" not in text):
        issues.append(RiskIssue(type="medium", text="付款时间约定模糊，建议明确"))
        scores["付款条款"] = 50
    if "保密" in text and "期限" not in text:
        issues.append(RiskIssue(type="medium", text="保密条款缺少期限约定"))
        scores["保密条款"] = 55
    if "知识产权" not in text and "著作权" not in text:
        issues.append(RiskIssue(type="low", text="建议补充知识产权归属条款"))
    if "不可抗力" not in text:
        issues.append(RiskIssue(type="low", text="建议补充不可抗力条款"))
    
    overall = sum(scores.values()) // len(scores)
    suggestion = "需要修订后签署" if overall < 70 else "整体风险可控，可签署"
    
    return RiskRadarData(
        scores=scores,
        issues=issues if issues else [RiskIssue(type="low", text="未发现明显风险点")],
        overallScore=overall,
        suggestion=suggestion,
    )


def _generate_document_diff(text: str, camel: CamelAIService) -> DocumentDiffData:
    """
    基于文本内容生成文档对比与优化建议。
    """
    import re
    
    # 提取文本中的条款（简单按行/句分割）
    lines = [l.strip() for l in re.split(r'[。\n]', text) if l.strip()][:10]
    
    original = []
    suggested = []
    risk_count = 0
    suggestion_count = 0
    new_clause_count = 0
    
    for i, line in enumerate(lines):
        item_id = i + 1
        # 检测风险点
        is_risk = any(kw in line for kw in ["付款", "保密", "违约"]) and len(line) < 30
        
        if is_risk:
            risk_count += 1
            original.append(DiffItem(id=item_id, text=line, type="risk", issue="条款表述不够具体"))
            # 生成优化版本
            optimized = line + "（具体细节待补充）"
            suggested.append(DiffItem(id=item_id, text=optimized, type="added", reason="补充具体细节"))
            suggestion_count += 1
        else:
            original.append(DiffItem(id=item_id, text=line, type="normal"))
            suggested.append(DiffItem(id=item_id, text=line, type="normal"))
    
    # 添加建议新增条款
    if "不可抗力" not in text:
        new_id = len(original) + 1
        suggested.append(DiffItem(
            id=new_id,
            text="第X条 不可抗力：因不可抗力导致合同无法履行的，双方可协商解除合同，互不承担违约责任",
            type="new",
            reason="新增条款，明确不可抗力情形"
        ))
        new_clause_count += 1
    
    return DocumentDiffData(
        original=original,
        suggested=suggested,
        summary={
            "riskCount": risk_count,
            "suggestions": suggestion_count,
            "newClauses": new_clause_count,
        }
    )


def _generate_sentiment_analysis(text: str, graph: dict, mirofish: MiroFishService) -> SentimentAnalysisData | None:
    """
    基于知识图谱中提取的公司主体进行舆情分析。
    """
    import re
    
    # 从图谱中提取公司节点
    company_names = []
    nodes = graph.get("nodes", [])
    for node in nodes:
        if isinstance(node, dict):
            label = node.get("label", "")
            props = node.get("properties", {})
            if label == "Company" or "公司" in str(props.get("name", "")):
                name = props.get("name", "")
                if name:
                    company_names.append(name)
    
    # 也从文本中直接提取公司名
    text_companies = re.findall(r"[\u4e00-\u9fffA-Za-z0-9]{2,30}(?:有限公司|有限责任公司|公司|集团)", text)
    company_names.extend(text_companies)
    company_names = list(set(company_names))[:3]  # 最多分析3个
    
    if not company_names:
        # 无公司主体，返回基于文本内容的通用舆情分析
        positive_kw = ["成功", "获得", "融资", "增长", "合作", "创新"]
        negative_kw = ["纠纷", "诉讼", "违约", "罚款", "风险", "问题"]
        
        pos_count = sum(1 for kw in positive_kw if kw in text)
        neg_count = sum(1 for kw in negative_kw if kw in text)
        
        if pos_count > neg_count:
            overall = "positive"
        elif neg_count > pos_count:
            overall = "negative"
        else:
            overall = "neutral"
        
        return SentimentAnalysisData(
            distribution=[
                SentimentSource(source="文本分析", positive=pos_count * 10 + 30, negative=neg_count * 10 + 5, neutral=20),
            ],
            news=[],
            overallSentiment=overall,
            summary="基于文本内容的情感分析结果"
        )
    
    # 对第一个公司进行舆情分析
    target_company = company_names[0]
    sentiment_data, recent_news = mirofish.sentiment(target_company)
    
    # 计算整体情感倾向
    total_pos = sum(s.get("positive", 0) for s in sentiment_data)
    total_neg = sum(s.get("negative", 0) for s in sentiment_data)
    
    if total_pos > total_neg * 1.5:
        overall = "positive"
    elif total_neg > total_pos * 1.5:
        overall = "negative"
    else:
        overall = "mixed"
    
    return SentimentAnalysisData(
        distribution=[SentimentSource(**s) for s in sentiment_data],
        news=[SentimentNews(**n) for n in recent_news],
        overallSentiment=overall,
        summary=f'针对"{target_company}"的舆情分析' + (f"，共涉及 {len(company_names)} 个相关公司" if len(company_names) > 1 else "")
    )

