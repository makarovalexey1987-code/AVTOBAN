import { useCallback } from 'react';
import { useAuthStore } from '@/app/store/authStore';
import { apiClient, API_ENDPOINTS } from '@/shared/api';
import type { LoginRequest, LoginResponse } from '@/shared/api/types';
import type { User } from '@/shared/types';

export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout: clearAuth } = useAuthStore();

  const login = useCallback(async (credentials: LoginRequest): Promise<void> => {
    setLoading(true);
    try {
      const response = await apiClient.post<LoginResponse>(
        API_ENDPOINTS.auth.login,
        credentials,
        { skipAuth: true }
      );

      apiClient.setTokens(response.accessToken, response.refreshToken);
      setUser({
        id: response.user.id,
        email: response.user.email,
        fullName: response.user.fullName,
        role: response.user.role as User['role'],
        contractorId: response.user.contractorId,
        organization: response.user.organization ?? null,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading]);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await apiClient.post(API_ENDPOINTS.auth.logout);
    } catch {
    } finally {
      apiClient.clearTokens();
      clearAuth();
    }
  }, [clearAuth]);

  const checkAuth = useCallback(async (): Promise<void> => {
    const token = apiClient.getAccessToken();
    if (!token) {
      setLoading(false);
      clearAuth();
      return;
    }

    setLoading(true);
    try {
      const user = await apiClient.get<User>(API_ENDPOINTS.auth.me);
      setUser(user);
    } catch {
      apiClient.clearTokens();
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading, clearAuth]);

  return {
    user,
    isAuthenticated,
    isLoading,
    login,
    logout,
    checkAuth,
  };
}
