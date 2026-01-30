from __future__ import annotations

from typing import Any, Literal

from pydantic import BaseModel, Field


# ---------- Common ----------
class OkResponse(BaseModel):
    ok: bool = True


# ---------- Cases ----------
CaseStatus = Literal["pending", "in-progress", "waiting", "closed"]
CasePriority = Literal["low", "medium", "high", "urgent"]


class CaseBase(BaseModel):
    title: str
    client: str
    type: str = "合同纠纷"
    status: CaseStatus = "pending"
    priority: CasePriority = "medium"
    lawyer: str = "张律师"
    deadline: str | None = None
    amount: str | None = None
    description: str = ""
    progress: int = Field(default=0, ge=0, le=100)


class CaseCreate(CaseBase):
    caseNumber: str | None = None


class CaseUpdate(BaseModel):
    title: str | None = None
    client: str | None = None
    type: str | None = None
    status: CaseStatus | None = None
    priority: CasePriority | None = None
    lawyer: str | None = None
    deadline: str | None = None
    amount: str | None = None
    description: str | None = None
    progress: int | None = Field(default=None, ge=0, le=100)


class CaseOut(CaseBase):
    id: str
    caseNumber: str
    createdAt: str
    updatedAt: str


class CaseActivity(BaseModel):
    id: str
    type: Literal["comment", "file", "status", "milestone"]
    user: str
    content: str
    time: str


class CaseDocument(BaseModel):
    id: str
    name: str
    type: str
    size: str
    date: str


# ---------- Documents ----------
class TemplateOut(BaseModel):
    id: str
    name: str
    category: str
    description: str
    downloads: int
    rating: float
    tags: list[str]


class MyDocumentOut(BaseModel):
    id: str
    name: str
    folder: str
    size: str
    date: str
    type: str


class AIGenerateRequest(BaseModel):
    docType: str
    scenario: str | None = None
    clientName: str | None = None
    targetName: str | None = None
    amount: str | None = None
    details: str | None = None


class AIGenerateResponse(BaseModel):
    documentId: str
    docType: str
    content: str


# ---------- Chat / Contract Review ----------
class ChatMessageRequest(BaseModel):
    content: str


class ChatMessageResponse(BaseModel):
    reply: str


class ContractReviewRequest(BaseModel):
    content: str | None = None
    filename: str | None = None


class ReviewEvent(BaseModel):
    delayMs: int = 0
    kind: Literal["message", "context", "system"]
    payload: dict[str, Any]


class ContractReviewResponse(BaseModel):
    events: list[ReviewEvent]


# ---------- Due diligence ----------
class DueDiligenceSearchRequest(BaseModel):
    companyName: str


class DueCompanyProfile(BaseModel):
    name: str
    legalPerson: str
    registeredCapital: str
    foundedDate: str
    status: str
    industry: str
    address: str
    employees: str
    score: int


class DueSentimentItem(BaseModel):
    source: str
    positive: int
    negative: int
    neutral: int


class DueNews(BaseModel):
    id: str
    title: str
    sentiment: Literal["positive", "negative", "neutral"]
    source: str
    date: str


class DueRelationship(BaseModel):
    type: Literal["shareholder", "subsidiary", "investment"]
    name: str
    percent: str
    relation: str


class DueRiskEvent(BaseModel):
    id: str
    date: str
    level: Literal["high", "medium", "low"]
    title: str
    description: str


class DueLegalCase(BaseModel):
    id: str
    caseNo: str
    type: str
    role: Literal["原告", "被告"]
    status: str
    result: str
    amount: str
    date: str


class DueComplianceItem(BaseModel):
    category: str
    status: Literal["pass", "warning", "fail"]
    detail: str


class DueDiligenceSearchResponse(BaseModel):
    company: DueCompanyProfile
    sentimentData: list[DueSentimentItem]
    recentNews: list[DueNews]
    relationships: list[DueRelationship]
    riskEvents: list[DueRiskEvent]
    legalCases: list[DueLegalCase]
    complianceItems: list[DueComplianceItem]


# ---------- Dashboard ----------
class DashboardStat(BaseModel):
    label: str
    value: str
    change: str
    trend: Literal["up", "down", "stable"]


class DashboardCasePieItem(BaseModel):
    name: str
    value: int
    color: str


class DashboardCaseBarItem(BaseModel):
    month: str
    合同纠纷: int
    知识产权: int
    劳动争议: int


class DashboardLawyer(BaseModel):
    id: str
    name: str
    avatar: str
    cases: int
    capacity: int
    efficiency: int


class DashboardCompliance(BaseModel):
    score: int
    documentComplianceRate: int
    riskControlRate: int
    processStandardRate: int
    monthDelta: int


class DashboardTokenUsageItem(BaseModel):
    day: str
    tokens: int


class DashboardAlert(BaseModel):
    id: str
    type: Literal["urgent", "warning", "info"]
    title: str
    content: str
    time: str


class DashboardTimelineEvent(BaseModel):
    id: str
    case: str
    title: str
    date: str
    status: Literal["completed", "upcoming", "scheduled", "pending"]
    description: str


class DashboardOverviewResponse(BaseModel):
    stats: list[DashboardStat]
    caseDistributionPie: list[DashboardCasePieItem]
    caseDistributionBar: list[DashboardCaseBarItem]
    lawyers: list[DashboardLawyer]
    compliance: DashboardCompliance
    tokenUsage: list[DashboardTokenUsageItem]
    realtimeAlerts: list[DashboardAlert]
    caseTimeline: list[DashboardTimelineEvent]


# ---------- Notifications ----------
class NotificationOut(BaseModel):
    id: str
    type: Literal["urgent", "warning", "info", "success"]
    title: str
    message: str
    time: str
    read: bool


class MarkAllReadResponse(BaseModel):
    changed: int


# ---------- Knowledge ----------
class KnowledgeItem(BaseModel):
    id: str
    title: str
    category: str
    summary: str
    tags: list[str]


# ---------- AI Assistant / Review ----------
class AnnotationOut(BaseModel):
    id: str
    lineNumber: int
    type: Literal["error", "warning", "suggestion", "learn"]
    message: str
    reference: str | None = None
    detail: str | None = None


class DocumentReviewRequest(BaseModel):
    content: str


class DocumentReviewResponse(BaseModel):
    annotations: list[AnnotationOut]
    qualityScore: int = Field(ge=0, le=100)
    complianceRate: int = Field(ge=0, le=100)


class ProgressTrackerResponse(BaseModel):
    docQualityScore: int = Field(ge=0, le=100)
    complianceRate: int = Field(ge=0, le=100)
    weeklyImprovement: int


# ---------- Knowledge Graph / Multimodal Ingest ----------
class KnowledgeGraphNode(BaseModel):
    id: str
    label: str
    properties: dict[str, Any] = {}


class KnowledgeGraphEdge(BaseModel):
    source: str
    target: str
    type: str
    properties: dict[str, Any] = {}


class KnowledgeGraph(BaseModel):
    nodes: list[KnowledgeGraphNode]
    edges: list[KnowledgeGraphEdge]


class Neo4jUpsertInfo(BaseModel):
    ok: bool
    skipped: bool
    reason: str | None = None
    nodesUpserted: int = 0
    edgesUpserted: int = 0


# ---------- Risk Radar ----------
class RiskIssue(BaseModel):
    type: Literal["high", "medium", "low"]
    text: str


class RiskRadarData(BaseModel):
    scores: dict[str, int]
    issues: list[RiskIssue]
    overallScore: int = 0
    suggestion: str = ""


# ---------- Document Diff ----------
class DiffItem(BaseModel):
    id: int
    text: str
    type: Literal["normal", "risk", "added", "new"]
    issue: str | None = None
    reason: str | None = None


class DocumentDiffData(BaseModel):
    original: list[DiffItem]
    suggested: list[DiffItem]
    summary: dict[str, int]  # e.g. {"riskCount": 3, "suggestions": 3, "newClauses": 2}


# ---------- Sentiment Analysis ----------
class SentimentSource(BaseModel):
    source: str
    positive: int
    negative: int
    neutral: int


class SentimentNews(BaseModel):
    id: str
    title: str
    sentiment: Literal["positive", "negative", "neutral"]
    source: str
    date: str


class SentimentAnalysisData(BaseModel):
    distribution: list[SentimentSource]
    news: list[SentimentNews]
    overallSentiment: Literal["positive", "negative", "neutral", "mixed"]
    summary: str = ""


# ---------- Comprehensive Analysis Response ----------
class MultimodalIngestResponse(BaseModel):
    sourceId: str
    extractedText: str
    inputType: Literal["text", "image", "audio", "document", "mixed"]
    # 证据链图谱
    graph: KnowledgeGraph
    neo4j: Neo4jUpsertInfo
    # 风险雷达
    riskRadar: RiskRadarData | None = None
    # 文档对比
    documentDiff: DocumentDiffData | None = None
    # 舆情分析
    sentimentAnalysis: SentimentAnalysisData | None = None


# ---------- Authentication ----------
class LoginRequest(BaseModel):
    """登录请求"""
    username: str = Field(..., min_length=1, max_length=50)
    password: str = Field(..., min_length=1)


class TokenResponse(BaseModel):
    """Token 响应"""
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int  # 秒


class RefreshTokenRequest(BaseModel):
    """刷新 Token 请求"""
    refresh_token: str


class LogoutRequest(BaseModel):
    """登出请求"""
    refresh_token: str | None = None


# ---------- User ----------
UserRole = Literal["user", "lawyer", "admin", "superadmin"]


class UserBase(BaseModel):
    """用户基础信息"""
    username: str
    email: str | None = None
    displayName: str = ""
    avatar: str | None = None
    role: UserRole = "user"
    department: str | None = None
    phone: str | None = None


class UserCreate(UserBase):
    """创建用户请求"""
    password: str = Field(..., min_length=6)


class UserUpdate(BaseModel):
    """更新用户信息请求"""
    displayName: str | None = None
    email: str | None = None
    avatar: str | None = None
    phone: str | None = None
    department: str | None = None


class UserOut(UserBase):
    """用户输出"""
    id: str
    createdAt: str
    lastLoginAt: str | None = None
    isActive: bool = True


class UserProfileResponse(BaseModel):
    """用户资料响应"""
    user: UserOut
    stats: dict[str, Any] = {}


class ChangePasswordRequest(BaseModel):
    """修改密码请求"""
    oldPassword: str
    newPassword: str = Field(..., min_length=6)


# ---------- System Settings ----------
class SystemSettings(BaseModel):
    """系统设置"""
    darkMode: bool = False
    notifications: bool = True
    language: str = "zh-CN"
    timezone: str = "Asia/Shanghai"
    aiModel: str = "glm-4-flash"
    autoSave: bool = True
    autoSaveInterval: int = 30  # 秒
    # 通知偏好
    emailNotifications: bool = True
    caseUpdates: bool = True
    riskAlerts: bool = True
    documentReminders: bool = True


class UpdateSettingsRequest(BaseModel):
    """更新设置请求"""
    darkMode: bool | None = None
    notifications: bool | None = None
    language: str | None = None
    timezone: str | None = None
    aiModel: str | None = None
    autoSave: bool | None = None
    autoSaveInterval: int | None = None
    # 通知偏好
    emailNotifications: bool | None = None
    caseUpdates: bool | None = None
    riskAlerts: bool | None = None
    documentReminders: bool | None = None

