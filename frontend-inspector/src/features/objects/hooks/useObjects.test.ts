import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useObjects } from './useObjects';
import { mockObject } from '@/test/mocks/data';

const mockGetObjects = vi.fn();
vi.mock('../api', () => ({
  objectsApi: {
    getObjects: (...args: unknown[]) => mockGetObjects(...args),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useObjects', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetObjects.mockResolvedValue({
      items: [mockObject],
      total: 1,
      page: 1,
      total_pages: 1,
    });
  });

  it('fetches objects on mount', async () => {
    const { result } = renderHook(() => useObjects(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetObjects).toHaveBeenCalled();
    expect(result.current.data?.items).toHaveLength(1);
    expect(result.current.data?.items[0].name).toBe('Объект А');
  });

  it('passes filters to API', async () => {
    const { result } = renderHook(
      () => useObjects({ search: 'test', object_type: 1 }, 2),
      { wrapper: createWrapper() }
    );
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetObjects).toHaveBeenCalledWith({ search: 'test', object_type: 1 }, 2, 20);
  });

  it('handles error', async () => {
    mockGetObjects.mockRejectedValue(new Error('API Error'));
    const { result } = renderHook(() => useObjects(), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });

  it('handles loading state', () => {
    mockGetObjects.mockImplementation(() => new Promise(() => {}));
    const { result } = renderHook(() => useObjects(), { wrapper: createWrapper() });
    expect(result.current.isLoading).toBe(true);
  });
});
