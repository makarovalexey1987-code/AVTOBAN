import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useInspection } from './useInspection';
import { mockInspection } from '@/test/mocks/data';

const mockGetInspection = vi.fn();
vi.mock('../api', () => ({
  getInspection: (...args: unknown[]) => mockGetInspection(...args),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useInspection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetInspection.mockResolvedValue(mockInspection);
  });

  it('fetches inspection when numeric id provided', async () => {
    const { result } = renderHook(() => useInspection(1), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetInspection).toHaveBeenCalledWith(1);
    expect(result.current.data?.code).toBe('INS-001');
  });

  it('fetches inspection when uuid id provided', async () => {
    const uuid = 'cb2e7cbe-a1b6-45da-98b2-6ca2bfba0dcf';
    const { result } = renderHook(() => useInspection(uuid), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetInspection).toHaveBeenCalledWith(uuid);
    expect(result.current.data?.code).toBe('INS-001');
  });

  it('does not fetch when id undefined', () => {
    const { result } = renderHook(() => useInspection(undefined), { wrapper: createWrapper() });
    expect(result.current.isFetching).toBe(false);
    expect(mockGetInspection).not.toHaveBeenCalled();
  });

  it('handles error', async () => {
    mockGetInspection.mockRejectedValue(new Error('Not found'));
    const { result } = renderHook(() => useInspection(999), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
