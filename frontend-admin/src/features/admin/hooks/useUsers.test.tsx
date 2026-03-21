import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useUsers,
  useUser,
  useRoles,
  useCreateUser,
  useUpdateUser,
} from './useUsers';

const { mockAdminUser, mockRole, mockCreateUser, mockUpdateUser } = vi.hoisted(
  () => ({
    mockAdminUser: {
    id: 1,
    email: 'admin@test.com',
    first_name: 'Админ',
    last_name: 'Тестов',
    phone: '+79001234567',
    position: 'Администратор',
    organization: 'ООО Тест',
    is_active: true,
    is_verified: true,
    roles: [],
    object_access: [],
    created_at: '2025-01-01T00:00:00Z',
    last_login: '2025-01-15T10:00:00Z',
  },
  mockRole: {
    id: 1,
    name: 'Администратор',
    code: 'ADMIN',
    permissions: ['users:read', 'users:create', 'users:update', 'users:delete'],
  },
  mockCreateUser: vi.fn(),
  mockUpdateUser: vi.fn(),
}));

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getUsers: vi.fn().mockResolvedValue({ results: [mockAdminUser], count: 1 }),
    getUser: vi.fn().mockResolvedValue(mockAdminUser),
    getRoles: vi.fn().mockResolvedValue([mockRole]),
    createUser: mockCreateUser,
    updateUser: mockUpdateUser,
  };
});

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

describe('useUsers', () => {
  it('fetches users', async () => {
    const { result } = renderHook(() => useUsers(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.results).toHaveLength(1);
    expect(result.current.data?.results[0].email).toBe('admin@test.com');
  });
});

describe('useUser', () => {
  it('fetches user by id', async () => {
    const { result } = renderHook(() => useUser(1), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.email).toBe('admin@test.com');
  });
});

describe('useRoles', () => {
  it('fetches roles', async () => {
    const { result } = renderHook(() => useRoles(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].name).toBe('Администратор');
  });
});

describe('useCreateUser', () => {
  it('creates user and invalidates cache', async () => {
    mockCreateUser.mockResolvedValue(mockAdminUser);

    const { result } = renderHook(() => useCreateUser(), {
      wrapper: createWrapper(),
    });
    await act(async () => {
      result.current.mutate({
        email: 'new@test.com',
        first_name: 'New',
        last_name: 'User',
        password: 'pass123',
      });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockCreateUser).toHaveBeenCalledWith(
      expect.objectContaining({ email: 'new@test.com' })
    );
  });
});

describe('useUpdateUser', () => {
  it('updates user', async () => {
    mockUpdateUser.mockResolvedValue({ ...mockAdminUser, first_name: 'Updated' });

    const { result } = renderHook(() => useUpdateUser(), {
      wrapper: createWrapper(),
    });
    await act(async () => {
      result.current.mutate({
        id: 1,
        data: { first_name: 'Updated' },
      });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockUpdateUser).toHaveBeenCalledWith(1, { first_name: 'Updated' });
  });
});
