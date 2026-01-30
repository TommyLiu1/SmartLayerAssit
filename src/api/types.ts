export type CaseStatus = 'pending' | 'in-progress' | 'waiting' | 'closed';
export type CasePriority = 'low' | 'medium' | 'high' | 'urgent';

export interface Case {
  id: string;
  caseNumber: string;
  title: string;
  client: string;
  type: string;
  status: CaseStatus;
  priority: CasePriority;
  lawyer: string;
  createdAt: string;
  updatedAt: string;
  deadline?: string;
  amount?: string;
  description: string;
  progress: number;
}

export interface CaseCreate {
  caseNumber?: string;
  title: string;
  client: string;
  type: string;
  priority: CasePriority;
  lawyer: string;
  amount?: string;
  deadline?: string;
  description: string;
}

export interface CaseActivity {
  id: string;
  type: 'comment' | 'file' | 'status' | 'milestone';
  user: string;
  content: string;
  time: string;
}

export interface CaseDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  date: string;
}

export interface Template {
  id: string;
  name: string;
  category: string;
  description: string;
  downloads: number;
  rating: number;
  tags: string[];
}

export interface MyDocument {
  id: string;
  name: string;
  folder: string;
  size: string;
  date: string;
  type: string;
}

export interface NotificationItem {
  id: string;
  type: 'urgent' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  time: string;
  read: boolean;
}

export interface DueCompanyProfile {
  name: string;
  legalPerson: string;
  registeredCapital: string;
  foundedDate: string;
  status: string;
  industry: string;
  address: string;
  employees: string;
  score: number;
}

export interface DueSentimentItem {
  source: string;
  positive: number;
  negative: number;
  neutral: number;
}

export interface DueNews {
  id: string;
  title: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  source: string;
  date: string;
}

export interface DueRelationship {
  type: 'shareholder' | 'subsidiary' | 'investment';
  name: string;
  percent: string;
  relation: string;
}

export interface DueRiskEvent {
  id: string;
  date: string;
  level: 'high' | 'medium' | 'low';
  title: string;
  description: string;
}

export interface DueLegalCase {
  id: string;
  caseNo: string;
  type: string;
  role: '原告' | '被告';
  status: string;
  result: string;
  amount: string;
  date: string;
}

export interface DueComplianceItem {
  category: string;
  status: 'pass' | 'warning' | 'fail';
  detail: string;
}

export interface DueDiligenceResult {
  company: DueCompanyProfile;
  sentimentData: DueSentimentItem[];
  recentNews: DueNews[];
  relationships: DueRelationship[];
  riskEvents: DueRiskEvent[];
  legalCases: DueLegalCase[];
  complianceItems: DueComplianceItem[];
}

export interface DashboardStat {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'stable';
}

export interface DashboardCasePieItem {
  name: string;
  value: number;
  color: string;
}

export interface DashboardCaseBarItem {
  month: string;
  合同纠纷: number;
  知识产权: number;
  劳动争议: number;
}

export interface DashboardLawyer {
  id: string;
  name: string;
  avatar: string;
  cases: number;
  capacity: number;
  efficiency: number;
}

export interface DashboardCompliance {
  score: number;
  documentComplianceRate: number;
  riskControlRate: number;
  processStandardRate: number;
  monthDelta: number;
}

export interface DashboardTokenUsageItem {
  day: string;
  tokens: number;
}

export interface DashboardAlert {
  id: string;
  type: 'urgent' | 'warning' | 'info';
  title: string;
  content: string;
  time: string;
}

export interface DashboardTimelineEvent {
  id: string;
  case: string;
  title: string;
  date: string;
  status: 'completed' | 'upcoming' | 'scheduled' | 'pending';
  description: string;
}

export interface DashboardOverview {
  stats: DashboardStat[];
  caseDistributionPie: DashboardCasePieItem[];
  caseDistributionBar: DashboardCaseBarItem[];
  lawyers: DashboardLawyer[];
  compliance: DashboardCompliance;
  tokenUsage: DashboardTokenUsageItem[];
  realtimeAlerts: DashboardAlert[];
  caseTimeline: DashboardTimelineEvent[];
}

export interface AIGenerateRequest {
  docType: string;
  scenario?: string;
  clientName?: string;
  targetName?: string;
  amount?: string;
  details?: string;
}

export interface AIGenerateResponse {
  documentId: string;
  docType: string;
  content: string;
}

export interface KnowledgeItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  tags: string[];
}

export interface Annotation {
  id: string;
  lineNumber: number;
  type: 'error' | 'warning' | 'suggestion' | 'learn';
  message: string;
  reference?: string;
  detail?: string;
}

export interface DocumentReviewResponse {
  annotations: Annotation[];
  qualityScore: number;
  complianceRate: number;
}

export interface ProgressTrackerResponse {
  docQualityScore: number;
  complianceRate: number;
  weeklyImprovement: number;
}

export type ContextContentType = 'idle' | 'document-preview' | 'risk-radar' | 'document-diff' | 'report';

export interface ContractReviewEvent {
  delayMs: number;
  kind: 'message' | 'context' | 'system';
  payload: any;
}

export interface ContractReviewResponse {
  events: ContractReviewEvent[];
}

export interface KnowledgeGraphNode {
  id: string;
  label: string;
  properties: Record<string, any>;
}

export interface KnowledgeGraphEdge {
  source: string;
  target: string;
  type: string;
  properties: Record<string, any>;
}

export interface KnowledgeGraph {
  nodes: KnowledgeGraphNode[];
  edges: KnowledgeGraphEdge[];
}

export interface Neo4jUpsertInfo {
  ok: boolean;
  skipped: boolean;
  reason?: string | null;
  nodesUpserted: number;
  edgesUpserted: number;
}

// 风险雷达
export interface RiskIssue {
  type: 'high' | 'medium' | 'low';
  text: string;
}

export interface RiskRadarData {
  scores: Record<string, number>;
  issues: RiskIssue[];
  overallScore: number;
  suggestion: string;
}

// 文档对比
export interface DiffItem {
  id: number;
  text: string;
  type: 'normal' | 'risk' | 'added' | 'new';
  issue?: string;
  reason?: string;
}

export interface DocumentDiffData {
  original: DiffItem[];
  suggested: DiffItem[];
  summary: {
    riskCount: number;
    suggestions: number;
    newClauses: number;
  };
}

// 舆情分析
export interface SentimentSource {
  source: string;
  positive: number;
  negative: number;
  neutral: number;
}

export interface SentimentNews {
  id: string;
  title: string;
  sentiment: 'positive' | 'negative' | 'neutral';
  source: string;
  date: string;
}

export interface SentimentAnalysisData {
  distribution: SentimentSource[];
  news: SentimentNews[];
  overallSentiment: 'positive' | 'negative' | 'neutral' | 'mixed';
  summary: string;
}

// 综合分析响应
export interface MultimodalIngestResponse {
  sourceId: string;
  extractedText: string;
  inputType: 'text' | 'image' | 'audio' | 'document' | 'mixed';
  graph: KnowledgeGraph;
  neo4j: Neo4jUpsertInfo;
  riskRadar?: RiskRadarData | null;
  documentDiff?: DocumentDiffData | null;
  sentimentAnalysis?: SentimentAnalysisData | null;
}

// ============== 认证相关 ==============
export interface LoginRequest {
  username: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  expires_in: number;
}

export interface RefreshTokenRequest {
  refresh_token: string;
}

export type UserRole = 'user' | 'lawyer' | 'admin' | 'superadmin';

export interface User {
  id: string;
  username: string;
  displayName: string;
  email?: string | null;
  avatar?: string | null;
  role: UserRole;
  department?: string | null;
  phone?: string | null;
  createdAt: string;
  lastLoginAt?: string | null;
  isActive: boolean;
}

export interface UserProfile {
  user: User;
  stats: {
    inProgress: number;
    completed: number;
    monthlyProcessed: number;
    efficiency: number;
  };
}

export interface UserUpdate {
  displayName?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  department?: string;
}

export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export interface SystemSettings {
  darkMode: boolean;
  notifications: boolean;
  language: string;
  timezone: string;
  aiModel: string;
  autoSave: boolean;
  autoSaveInterval: number;
  // 通知偏好
  emailNotifications: boolean;
  caseUpdates: boolean;
  riskAlerts: boolean;
  documentReminders: boolean;
}

export interface UpdateSettingsRequest {
  darkMode?: boolean;
  notifications?: boolean;
  language?: string;
  timezone?: string;
  aiModel?: string;
  autoSave?: boolean;
  autoSaveInterval?: number;
  // 通知偏好
  emailNotifications?: boolean;
  caseUpdates?: boolean;
  riskAlerts?: boolean;
  documentReminders?: boolean;
}
