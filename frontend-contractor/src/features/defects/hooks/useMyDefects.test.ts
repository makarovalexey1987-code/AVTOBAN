import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useMyDefects } from './useMyDefects';
import { mockDefect } from '@/test/mocks/data';

const mockFetchMyDefects = vi.hoisted(() => vi.fn());

vi.mock('../api', () => ({
  fetchMyDefects: (params?: unknown) => mockFetchMyDefects(params),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useMyDefects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchMyDefects.mockResolvedValue({
      items: [mockDefect],
      total: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });
  });

  it('fetches defects on mount', async () => {
    const { result } = renderHook(() => useMyDefects(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchMyDefects).toHaveBeenCalled();
    expect(result.current.data?.items).toHaveLength(1);
    expect(result.current.data?.items[0].title).toBe(mockDefect.title);
  });

  it('passes params to API', async () => {
    const { result } = renderHook(
      () => useMyDefects({ status_code: 'assigned' }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockFetchMyDefects).toHaveBeenCalledWith({ status_code: 'assigned' });
  });

  it('returns error when fetch fails', async () => {
    mockFetchMyDefects.mockRejectedValueOnce(new Error('Fetch failed'));

    const { result } = renderHook(() => useMyDefects(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });
});
