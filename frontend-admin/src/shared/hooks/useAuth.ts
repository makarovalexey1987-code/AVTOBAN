import { useCallback } from 'react';
import { useAuthStore } from '@/app/store/authStore';
import { apiClient, API_ENDPOINTS } from '@/shared/api';
import type { LoginRequest, LoginResponse } from '@/shared/api/types';
import type { User } from '@/shared/types';
import { ROUTER_BASENAME } from '@/shared/lib/routerPaths';

const ADMIN_ROLE = 'admin';
const LOGIN_PATH = `${ROUTER_BASENAME}/login`;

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

      const role = (response.user.role || '').toLowerCase();
      if (role !== ADMIN_ROLE) {
        throw new Error('Доступ разрешен только для администраторов');
      }

      apiClient.setTokens(response.accessToken, response.refreshToken);
      setUser({
        id: response.user.id,
        email: response.user.email,
        fullName: response.user.fullName,
        role: role as User['role'],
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
      // ignore logout errors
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
      const userData = await apiClient.get<User>(API_ENDPOINTS.auth.me);
      const role = (userData.role || '').toLowerCase();
      if (role !== ADMIN_ROLE) {
        apiClient.clearTokens();
        clearAuth();
        window.location.href = LOGIN_PATH;
        return;
      }
      setUser({ ...userData, role: role as User['role'] });
    } catch {
      apiClient.clearTokens();
      clearAuth();
    } finally {
      setLoading(false);
    }
  }, [setUser, setLoading, clearAuth]);

  const isAdmin = (user?.role ?? '').toLowerCase() === ADMIN_ROLE;

  return {
    user,
    isAuthenticated,
    isLoading,
    isAdmin,
    login,
    logout,
    checkAuth,
  };
}
