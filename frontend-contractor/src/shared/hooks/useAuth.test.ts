import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { useAuth } from './useAuth';

const mockSetUser = vi.hoisted(() => vi.fn());
const mockSetLoading = vi.hoisted(() => vi.fn());
const mockClearAuth = vi.hoisted(() => vi.fn());
const mockPost = vi.hoisted(() => vi.fn());
const mockGet = vi.hoisted(() => vi.fn());
const mockSetTokens = vi.hoisted(() => vi.fn());
const mockClearTokens = vi.hoisted(() => vi.fn());
const mockGetAccessToken = vi.hoisted(() => vi.fn());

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
    post: (...args: unknown[]) => mockPost(...args),
    get: (...args: unknown[]) => mockGet(...args),
    setTokens: (...args: unknown[]) => mockSetTokens(...args),
    clearTokens: () => mockClearTokens(),
    getAccessToken: () => mockGetAccessToken(),
  },
  API_ENDPOINTS: {
    auth: {
      login: '/auth/login/',
      logout: '/auth/logout/',
      me: '/auth/me/',
    },
  },
}));

describe('useAuth', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('returns user, isAuthenticated, isLoading and actions', () => {
    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.isLoading).toBe(false);
    expect(typeof result.current.login).toBe('function');
    expect(typeof result.current.logout).toBe('function');
    expect(typeof result.current.checkAuth).toBe('function');
  });

  it('login calls API and sets user on success', async () => {
    mockPost.mockResolvedValue({
      accessToken: 'token',
      refreshToken: 'refresh',
      user: {
        id: '1',
        email: 'test@test.com',
        fullName: 'Test User',
        role: 'contractor',
        contractorId: 'c1',
      },
    });

    const { result } = renderHook(() => useAuth());
    result.current.login({ email: 'test@test.com', password: 'pass' });

    await waitFor(() => {
      expect(mockSetUser).toHaveBeenCalled();
    });

    expect(mockPost).toHaveBeenCalledWith(
      '/auth/login/',
      { email: 'test@test.com', password: 'pass' },
      { skipAuth: true }
    );
    expect(mockSetTokens).toHaveBeenCalledWith('token', 'refresh');
  });

  it('logout clears tokens and auth', async () => {
    mockPost.mockResolvedValue({});

    const { result } = renderHook(() => useAuth());
    result.current.logout();

    await waitFor(() => {
      expect(mockClearTokens).toHaveBeenCalled();
      expect(mockClearAuth).toHaveBeenCalled();
    });
  });

  it('checkAuth clears auth when no token', async () => {
    mockGetAccessToken.mockReturnValue(null);

    const { result } = renderHook(() => useAuth());
    result.current.checkAuth();

    await waitFor(() => {
      expect(mockClearAuth).toHaveBeenCalled();
    });
    expect(mockGet).not.toHaveBeenCalled();
  });

  it('checkAuth fetches user when token exists', async () => {
    mockGetAccessToken.mockReturnValue('token');
    mockGet.mockResolvedValue({
      id: '1',
      email: 'test@test.com',
      fullName: 'Test',
      role: 'contractor',
      contractorId: 'c1',
      isActive: true,
      createdAt: '2025-01-01',
      updatedAt: '2025-01-01',
    });

    const { result } = renderHook(() => useAuth());
    result.current.checkAuth();

    await waitFor(() => {
      expect(mockSetUser).toHaveBeenCalled();
    });
    expect(mockGet).toHaveBeenCalledWith('/auth/me/');
  });

  it('checkAuth clears auth when get fails', async () => {
    mockGetAccessToken.mockReturnValue('token');
    mockGet.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useAuth());
    result.current.checkAuth();

    await waitFor(() => {
      expect(mockClearTokens).toHaveBeenCalled();
      expect(mockClearAuth).toHaveBeenCalled();
    });
  });

  it('login calls setLoading false on error', async () => {
    mockPost.mockRejectedValueOnce(new Error('Invalid credentials'));

    const { result } = renderHook(() => useAuth());
    result.current.login({ email: 'bad@test.com', password: 'wrong' });

    await waitFor(() => {
      expect(mockSetLoading).toHaveBeenCalledWith(false);
    });
    expect(mockSetUser).not.toHaveBeenCalled();
  });
});
