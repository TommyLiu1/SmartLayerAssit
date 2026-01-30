import { 
  apiFetch, 
  apiFormFetch, 
  setTokens, 
  clearTokens, 
  setStoredUser, 
  getStoredUser, 
  isAuthenticated 
} from './http';
import type {
  AIGenerateRequest,
  AIGenerateResponse,
  Case,
  CaseActivity,
  CaseCreate,
  CaseDocument,
  ChangePasswordRequest,
  ContractReviewResponse,
  DashboardOverview,
  DocumentReviewResponse,
  DueDiligenceResult,
  KnowledgeItem,
  LoginRequest,
  MultimodalIngestResponse,
  MyDocument,
  NotificationItem,
  ProgressTrackerResponse,
  SystemSettings,
  Template,
  TokenResponse,
  UpdateSettingsRequest,
  User,
  UserProfile,
  UserUpdate,
} from './types';

export const api = {
  health: () => apiFetch<{ ok: boolean }>('/api/health', { requireAuth: false }),

  // ============== 认证 ==============
  auth: {
    login: async (payload: LoginRequest): Promise<{ user: User; tokens: TokenResponse }> => {
      const tokens = await apiFetch<TokenResponse>('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify(payload),
        requireAuth: false,
      });
      setTokens(tokens.access_token, tokens.refresh_token);
      
      // 获取用户信息
      const user = await apiFetch<User>('/api/auth/me');
      setStoredUser(user);
      
      return { user, tokens };
    },
    
    logout: async (): Promise<void> => {
      try {
        await apiFetch<{ ok: boolean }>('/api/auth/logout', { method: 'POST' });
      } finally {
        clearTokens();
      }
    },
    
    me: () => apiFetch<User>('/api/auth/me'),
    
    isAuthenticated: () => isAuthenticated(),
    
    getStoredUser: () => getStoredUser<User>(),
  },

  // ============== 用户 ==============
  users: {
    profile: () => apiFetch<UserProfile>('/api/users/profile'),
    
    updateProfile: (payload: UserUpdate) =>
      apiFetch<User>('/api/users/profile', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
    
    changePassword: (payload: ChangePasswordRequest) =>
      apiFetch<{ ok: boolean }>('/api/users/password', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    
    getSettings: () => apiFetch<SystemSettings>('/api/users/settings'),
    
    updateSettings: (payload: UpdateSettingsRequest) =>
      apiFetch<SystemSettings>('/api/users/settings', {
        method: 'PUT',
        body: JSON.stringify(payload),
      }),
  },

  cases: {
    list: (params?: { q?: string; status?: string }) => {
      const sp = new URLSearchParams();
      if (params?.q) sp.set('q', params.q);
      if (params?.status) sp.set('status', params.status);
      const qs = sp.toString();
      return apiFetch<Case[]>(`/api/cases${qs ? `?${qs}` : ''}`);
    },
    create: (payload: CaseCreate) => apiFetch<Case>('/api/cases', { method: 'POST', body: JSON.stringify(payload) }),
    get: (id: string) => apiFetch<Case>(`/api/cases/${id}`),
    activities: (id: string) => apiFetch<CaseActivity[]>(`/api/cases/${id}/activities`),
    documents: (id: string) => apiFetch<CaseDocument[]>(`/api/cases/${id}/documents`),
  },

  templates: {
    list: (category?: string) => {
      const qs = category ? `?category=${encodeURIComponent(category)}` : '';
      return apiFetch<Template[]>(`/api/templates${qs}`);
    },
  },

  documents: {
    list: () => apiFetch<MyDocument[]>('/api/documents'),
  },

  notifications: {
    list: () => apiFetch<NotificationItem[]>('/api/notifications'),
    markAllRead: () => apiFetch<{ changed: number }>('/api/notifications/mark-all-read', { method: 'POST' }),
  },

  dueDiligence: {
    search: (companyName: string) =>
      apiFetch<DueDiligenceResult>('/api/due-diligence/search', {
        method: 'POST',
        body: JSON.stringify({ companyName }),
      }),
  },

  dashboard: {
    overview: () => apiFetch<DashboardOverview>('/api/dashboard/overview'),
  },

  knowledge: {
    search: (q?: string) => {
      const qs = q ? `?q=${encodeURIComponent(q)}` : '';
      return apiFetch<KnowledgeItem[]>(`/api/knowledge${qs}`);
    },
  },

  ai: {
    chat: (content: string) =>
      apiFetch<{ reply: string }>('/api/ai/chat', { method: 'POST', body: JSON.stringify({ content }) }),
    contractReview: (payload: { content?: string; filename?: string }) =>
      apiFetch<ContractReviewResponse>('/api/ai/contract-review', {
        method: 'POST',
        body: JSON.stringify(payload),
      }),
    generateDocument: (payload: AIGenerateRequest) =>
      apiFetch<AIGenerateResponse>('/api/ai/document-generate', { method: 'POST', body: JSON.stringify(payload) }),
    reviewDocument: (content: string) =>
      apiFetch<DocumentReviewResponse>('/api/ai/document-review', { method: 'POST', body: JSON.stringify({ content }) }),
    progress: () => apiFetch<ProgressTrackerResponse>('/api/ai/progress'),
    multimodalIngest: (payload: { content?: string; files?: File[] }) => {
      const form = new FormData();
      if (payload.content) form.append('content', payload.content);
      for (const f of payload.files || []) {
        form.append('files', f);
      }
      return apiFormFetch<MultimodalIngestResponse>('/api/ai/multimodal-ingest', form);
    },
  },
};

