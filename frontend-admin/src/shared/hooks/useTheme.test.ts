import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useTheme } from './useTheme';

const mockSetTheme = vi.fn();
vi.mock('@/app/store/uiStore', () => ({
  useUIStore: () => ({
    theme: 'light',
    setTheme: mockSetTheme,
    toggleSidebar: vi.fn(),
    setSidebarOpen: vi.fn(),
  }),
}));

describe('useTheme', () => {
  beforeEach(() => {
    mockSetTheme.mockClear();
  });

  it('returns theme and isDark', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe('light');
    expect(result.current.isDark).toBe(false);
  });

  it('toggleTheme calls setTheme with opposite value', () => {
    const { result } = renderHook(() => useTheme());
    act(() => {
      result.current.toggleTheme();
    });
    expect(mockSetTheme).toHaveBeenCalledWith('dark');
  });
});
