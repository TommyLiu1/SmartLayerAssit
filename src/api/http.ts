export class ApiError extends Error {
  status: number;
  body: any;

  constructor(message: string, status: number, body: any) {
    super(message);
    this.status = status;
    this.body = body;
  }
}

// 使用相对路径，由 Vite 代理转发到后端，避免 CORS 问题
const DEFAULT_BASE_URL = '';

// Token 存储 keys
const ACCESS_TOKEN_KEY = 'ai_legal_access_token';
const REFRESH_TOKEN_KEY = 'ai_legal_refresh_token';
const USER_KEY = 'ai_legal_user';

export function getApiBaseUrl() {
  return (import.meta as any).env?.VITE_API_BASE_URL || DEFAULT_BASE_URL;
}

// ============== Token 管理 ==============

export function getAccessToken(): string | null {
  return localStorage.getItem(ACCESS_TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  return localStorage.getItem(REFRESH_TOKEN_KEY);
}

export function setTokens(accessToken: string, refreshToken: string): void {
  localStorage.setItem(ACCESS_TOKEN_KEY, accessToken);
  localStorage.setItem(REFRESH_TOKEN_KEY, refreshToken);
}

export function clearTokens(): void {
  localStorage.removeItem(ACCESS_TOKEN_KEY);
  localStorage.removeItem(REFRESH_TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export function isAuthenticated(): boolean {
  return !!getAccessToken();
}

export function getStoredUser<T>(): T | null {
  const userStr = localStorage.getItem(USER_KEY);
  if (!userStr) return null;
  try {
    return JSON.parse(userStr) as T;
  } catch {
    return null;
  }
}

export function setStoredUser<T>(user: T): void {
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

// Token 过期检测（简化版，生产环境应解析 JWT 检查 exp）
export function isTokenExpired(token: string): boolean {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    const exp = payload.exp;
    if (!exp) return false;
    return Date.now() >= exp * 1000;
  } catch {
    return true;
  }
}

// ============== 刷新 Token ==============

let refreshPromise: Promise<boolean> | null = null;

export async function refreshAccessToken(): Promise<boolean> {
  // 防止并发刷新
  if (refreshPromise) {
    return refreshPromise;
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) {
    clearTokens();
    return false;
  }

  refreshPromise = (async () => {
    try {
      const baseUrl = getApiBaseUrl();
      const res = await fetch(`${baseUrl}/api/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });

      if (!res.ok) {
        clearTokens();
        return false;
      }

      const data = await res.json();
      setTokens(data.access_token, data.refresh_token);
      return true;
    } catch {
      clearTokens();
      return false;
    } finally {
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ============== 带认证的请求 ==============

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { baseUrl?: string; requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = true, ...restOptions } = options;
  const baseUrl = restOptions.baseUrl || getApiBaseUrl();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  // 构建请求头
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(restOptions.headers as Record<string, string> || {}),
  };

  // 添加认证头
  if (requireAuth) {
    let accessToken = getAccessToken();
    
    // 检查 token 是否过期，尝试刷新
    if (accessToken && isTokenExpired(accessToken)) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        throw new ApiError('认证已过期，请重新登录', 401, null);
      }
      accessToken = getAccessToken();
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    } else if (requireAuth) {
      throw new ApiError('未登录', 401, null);
    }
  }

  const res = await fetch(url, {
    ...restOptions,
    headers,
  });

  const contentType = res.headers.get('content-type');
  if (contentType && contentType.includes('text/html')) {
    throw new Error('API Request failed (returned HTML instead of JSON). Proxy might be misconfigured.');
  }

  const text = await res.text();
  const body = text ? safeJsonParse(text) : null;

  // 401 错误尝试刷新 token
  if (res.status === 401 && requireAuth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      // 重试请求
      return apiFetch<T>(path, options);
    }
    clearTokens();
    throw new ApiError('认证已过期，请重新登录', 401, body);
  }

  if (!res.ok) {
    throw new ApiError(body?.detail || res.statusText, res.status, body);
  }

  return body as T;
}

export async function apiFormFetch<T>(
  path: string,
  form: FormData,
  options: RequestInit & { baseUrl?: string; requireAuth?: boolean } = {}
): Promise<T> {
  const { requireAuth = true, ...restOptions } = options;
  const baseUrl = restOptions.baseUrl || getApiBaseUrl();
  const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;

  // 构建请求头
  const headers: Record<string, string> = {
    ...(restOptions.headers as Record<string, string> || {}),
    // DO NOT set Content-Type for FormData; browser will set boundary.
  };

  // 添加认证头
  if (requireAuth) {
    let accessToken = getAccessToken();
    
    if (accessToken && isTokenExpired(accessToken)) {
      const refreshed = await refreshAccessToken();
      if (!refreshed) {
        throw new ApiError('认证已过期，请重新登录', 401, null);
      }
      accessToken = getAccessToken();
    }

    if (accessToken) {
      headers['Authorization'] = `Bearer ${accessToken}`;
    } else if (requireAuth) {
      throw new ApiError('未登录', 401, null);
    }
  }

  const res = await fetch(url, {
    ...restOptions,
    method: restOptions.method || 'POST',
    body: form,
    headers,
  });

  const text = await res.text();
  const body = text ? safeJsonParse(text) : null;

  // 401 错误尝试刷新 token
  if (res.status === 401 && requireAuth) {
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return apiFormFetch<T>(path, form, options);
    }
    clearTokens();
    throw new ApiError('认证已过期，请重新登录', 401, body);
  }

  if (!res.ok) {
    throw new ApiError(body?.detail || res.statusText, res.status, body);
  }

  return body as T;
}

function safeJsonParse(text: string) {
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
}
