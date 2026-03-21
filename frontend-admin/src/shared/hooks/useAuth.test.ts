import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useAuth } from './useAuth';

const {
  mockSetUser,
  mockSetLoading,
  mockClearAuth,
  mockPost,
  mockGet,
  mockSetTokens,
  mockClearTokens,
  mockGetAccessToken,
} = vi.hoisted(() => ({
  mockSetUser: vi.fn(),
  mockSetLoading: vi.fn(),
  mockClearAuth: vi.fn(),
  mockPost: vi.fn(),
  mockGet: vi.fn(),
  mockSetTokens: vi.fn(),
  mockClearTokens: vi.fn(),
  mockGetAccessToken: vi.fn(),
}));

vi.mock('@/app/store/authStore', () => ({
  useAuthStore: () => ({
    user: null,
    isAuthenticated: false,
    isLoading: false,
    setUser: mockSetUser,
    setLoading: mockSetLoading,
    logout: mockClearAuth,
  }),
}));

vi.mock('@/shared/api', () => ({
  apiClient: {
    post: mockPost,
    get: mockGet,
    setTokens: mockSetTokens,
    clearTokens: mockClearTokens,
    getAccessToken: mockGetAccessToken,
  },
  API_ENDPOINTS: {
    auth: { login: '/auth/login/', logout: '/auth/logout/', me: '/auth/me/' },
  },
}));

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns user state', () => {
    const { result } = renderHook(() => useAuth());
    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isAdmin).toBe(false);
  });

  it('login calls api and sets user on success', async () => {
    mockPost.mockResolvedValue({
      user: { id: '1', email: 'a@b.com', fullName: 'Admin', role: 'admin' },
      accessToken: 'token',
      refreshToken: 'refresh',
    });

    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.login({ email: 'a@b.com', password: 'pass' });
    });

    expect(mockPost).toHaveBeenCalledWith('/auth/login/', {
      email: 'a@b.com',
      password: 'pass',
    }, expect.any(Object));
    expect(mockSetTokens).toHaveBeenCalledWith('token', 'refresh');
    expect(mockSetUser).toHaveBeenCalled();
  });

  it('login throws for non-admin role', async () => {
    mockPost.mockResolvedValue({
      user: { id: '1', email: 'a@b.com', fullName: 'User', role: 'inspector' },
      accessToken: 'token',
      refreshToken: 'refresh',
    });

    const { result } = renderHook(() => useAuth());
    await expect(
      act(async () => {
        await result.current.login({ email: 'a@b.com', password: 'pass' });
      })
    ).rejects.toThrow('Доступ разрешен только для администраторов');
  });

  it('logout clears auth', async () => {
    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.logout();
    });
    expect(mockClearTokens).toHaveBeenCalled();
    expect(mockClearAuth).toHaveBeenCalled();
  });

  it('checkAuth clears auth when no token', async () => {
    mockGetAccessToken.mockReturnValue(null);

    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.checkAuth();
    });
    expect(mockClearAuth).toHaveBeenCalled();
  });

  it('checkAuth sets user when token valid and admin', async () => {
    mockGetAccessToken.mockReturnValue('valid-token');
    mockGet.mockResolvedValue({
      id: '1',
      email: 'a@b.com',
      fullName: 'Admin',
      role: 'admin',
      isActive: true,
      createdAt: '',
      updatedAt: '',
    });

    const { result } = renderHook(() => useAuth());
    await act(async () => {
      await result.current.checkAuth();
    });
    expect(mockSetUser).toHaveBeenCalled();
  });
});
