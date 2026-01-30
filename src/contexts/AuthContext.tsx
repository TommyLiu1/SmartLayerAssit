/**
 * 认证上下文 - 管理用户登录状态
 * 
 * 功能：
 * - 登录/登出
 * - 自动检查登录状态
 * - Token 过期自动跳转登录页
 * - 提供用户信息
 */

import React, { createContext, useContext, useState, useEffect, useCallback, ReactNode } from 'react';
import { api } from '../api';
import { User } from '../api/types';
import { clearTokens, isAuthenticated, getStoredUser, setStoredUser } from '../api/http';

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
  onAuthRequired?: () => void;
}

export function AuthProvider({ children, onAuthRequired }: AuthProviderProps) {
  const [user, setUser] = useState<User | null>(() => getStoredUser<User>());
  const [isLoading, setIsLoading] = useState(true);

  // 检查登录状态
  const checkAuth = useCallback(async () => {
    if (!isAuthenticated()) {
      setUser(null);
      setIsLoading(false);
      return;
    }

    try {
      const currentUser = await api.auth.me();
      setUser(currentUser);
      setStoredUser(currentUser);
    } catch (error: any) {
      console.error('认证检查失败:', error);
      // 如果是 401 错误，清除 token
      if (error?.status === 401) {
        clearTokens();
        setUser(null);
        onAuthRequired?.();
      }
    } finally {
      setIsLoading(false);
    }
  }, [onAuthRequired]);

  // 初始化时检查登录状态
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  // 登录
  const login = useCallback(async (username: string, password: string) => {
    setIsLoading(true);
    try {
      const { user: loggedInUser } = await api.auth.login({ username, password });
      setUser(loggedInUser);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // 登出
  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await api.auth.logout();
    } catch (error) {
      console.error('登出请求失败:', error);
    } finally {
      clearTokens();
      setUser(null);
      setIsLoading(false);
    }
  }, []);

  // 刷新用户信息
  const refreshUser = useCallback(async () => {
    if (!isAuthenticated()) return;
    
    try {
      const currentUser = await api.auth.me();
      setUser(currentUser);
      setStoredUser(currentUser);
    } catch (error) {
      console.error('刷新用户信息失败:', error);
    }
  }, []);

  const value: AuthContextType = {
    user,
    isLoading,
    isLoggedIn: !!user,
    login,
    logout,
    refreshUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

// 监听 401 错误，触发登出
export function setupAuthInterceptor(onUnauthorized: () => void) {
  // 监听全局 fetch 错误
  const originalFetch = window.fetch;
  window.fetch = async (...args) => {
    const response = await originalFetch(...args);
    if (response.status === 401) {
      // 检查是否是 API 请求
      const url = typeof args[0] === 'string' ? args[0] : (args[0] as Request).url;
      if (url.includes('/api/') && !url.includes('/api/auth/login')) {
        onUnauthorized();
      }
    }
    return response;
  };
}
