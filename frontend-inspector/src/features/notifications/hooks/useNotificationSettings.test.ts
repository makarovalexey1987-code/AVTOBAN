import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useNotificationSettings } from './useNotificationSettings';

const mockGetSettings = vi.fn();
vi.mock('../api', () => ({
  getSettings: (...args: unknown[]) => mockGetSettings(...args),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useNotificationSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSettings.mockResolvedValue({
      email_enabled: true,
      push_enabled: false,
    });
  });

  it('fetches settings on mount', async () => {
    const { result } = renderHook(() => useNotificationSettings(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetSettings).toHaveBeenCalled();
    expect(result.current.data?.email_enabled).toBe(true);
  });

  it('handles error', async () => {
    mockGetSettings.mockRejectedValue(new Error('API Error'));
    const { result } = renderHook(() => useNotificationSettings(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
