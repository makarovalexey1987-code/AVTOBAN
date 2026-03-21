import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUnreadCount } from './useUnreadCount';

const mockGetUnreadCount = vi.fn();
vi.mock('../api', () => ({
  getUnreadCount: (...args: unknown[]) => mockGetUnreadCount(...args),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useUnreadCount', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetUnreadCount.mockResolvedValue({ count: 5 });
  });

  it('fetches unread count on mount', async () => {
    const { result } = renderHook(() => useUnreadCount(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetUnreadCount).toHaveBeenCalled();
    expect(result.current.data?.count).toBe(5);
  });

  it('handles error', async () => {
    mockGetUnreadCount.mockRejectedValue(new Error('API Error'));
    const { result } = renderHook(() => useUnreadCount(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
