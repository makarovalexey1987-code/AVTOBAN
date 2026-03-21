import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePermissions } from './usePermissions';

vi.mock('@/app/store/authStore', () => ({
  useAuthStore: () => ({
    user: { id: '1', email: 'a@b.com', fullName: 'Admin', role: 'admin' as const, isActive: true, createdAt: '', updatedAt: '' },
  }),
}));

describe('usePermissions', () => {
  it('returns permissions for admin', () => {
    const { result } = renderHook(() => usePermissions());
    expect(result.current.isAdmin).toBe(true);
    expect(result.current.hasPermission('users:read')).toBe(true);
    expect(result.current.hasPermission('users:delete')).toBe(true);
  });

  it('hasAnyPermission returns true when one matches', () => {
    const { result } = renderHook(() => usePermissions());
    expect(result.current.hasAnyPermission(['users:read', 'unknown'])).toBe(true);
  });

  it('hasAllPermissions returns true when all match', () => {
    const { result } = renderHook(() => usePermissions());
    expect(result.current.hasAllPermissions(['users:read', 'users:create'])).toBe(true);
  });
});
