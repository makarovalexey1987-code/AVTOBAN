import { describe, it, expect, vi } from 'vitest';
import { renderHook } from '@testing-library/react';
import { usePermissions } from './usePermissions';

vi.mock('@/app/store/authStore', () => ({
  useAuthStore: () => ({ user: null }),
}));

describe('usePermissions', () => {
  it('returns empty permissions when no user', () => {
    const { result } = renderHook(() => usePermissions());
    expect(result.current.permissions).toEqual([]);
    expect(result.current.hasPermission('objects:read')).toBe(false);
  });
});
