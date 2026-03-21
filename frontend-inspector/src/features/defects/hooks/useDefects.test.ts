import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDefects } from './useDefects';

const mockGetDefects = vi.hoisted(() => vi.fn());

vi.mock('../api', () => ({
  getDefects: (...args: unknown[]) => mockGetDefects(...args),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useDefects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetDefects.mockResolvedValue({
      results: [{ id: '1', code: 'DEF-001', title: 'Test defect' }],
      next_cursor: null,
      previous_cursor: null,
      count: 1,
    });
  });

  it('fetches defects on mount', async () => {
    const { result } = renderHook(() => useDefects(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockGetDefects).toHaveBeenCalled();
    expect(result.current.data?.pages[0].results).toHaveLength(1);
    expect(result.current.data?.pages[0].results[0].code).toBe('DEF-001');
  });

  it('passes filters to API', async () => {
    const { result } = renderHook(
      () => useDefects({ search: 'test', status: 1 }),
      { wrapper: createWrapper() }
    );

    await waitFor(() => {
      expect(result.current.isSuccess).toBe(true);
    });

    expect(mockGetDefects).toHaveBeenCalledWith(
      { search: 'test', status: 1 },
      undefined
    );
  });

  it('handles loading state', () => {
    mockGetDefects.mockImplementation(
      () => new Promise(() => {})
    );
    const { result } = renderHook(() => useDefects(), {
      wrapper: createWrapper(),
    });
    expect(result.current.isLoading).toBe(true);
  });

  it('handles error state', async () => {
    mockGetDefects.mockRejectedValue(new Error('API Error'));
    const { result } = renderHook(() => useDefects(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isError).toBe(true);
    });

    expect(result.current.error).toBeDefined();
  });
});
