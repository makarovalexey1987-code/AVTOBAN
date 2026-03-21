import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

vi.mock('@/app/store/uiStore', () => ({
  useUIStore: () => ({
    theme: 'light',
    setTheme: vi.fn(),
  }),
}));

describe('useTheme', () => {
  it('returns theme and toggleTheme', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    expect(typeof result.current.toggleTheme).toBe('function');
  });
});
