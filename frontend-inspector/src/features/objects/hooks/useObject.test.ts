import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useObject } from './useObject';
import { mockObject } from '@/test/mocks/data';

const mockGetObject = vi.fn();
vi.mock('../api', () => ({
  objectsApi: {
    getObject: (...args: unknown[]) => mockGetObject(...args),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useObject', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetObject.mockResolvedValue(mockObject);
  });

  it('fetches object when id provided', async () => {
    const { result } = renderHook(() => useObject(1), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockGetObject).toHaveBeenCalledWith(1);
    expect(result.current.data?.name).toBe('Объект А');
  });

  it('does not fetch when id undefined', async () => {
    const { result } = renderHook(() => useObject(undefined), { wrapper: createWrapper() });
    expect(result.current.isFetching).toBe(false);
    expect(mockGetObject).not.toHaveBeenCalled();
  });

  it('handles error', async () => {
    mockGetObject.mockRejectedValue(new Error('Not found'));
    const { result } = renderHook(() => useObject(999), { wrapper: createWrapper() });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });

  it('handles loading state', () => {
    mockGetObject.mockImplementation(() => new Promise(() => {}));
    const { result } = renderHook(() => useObject(1), { wrapper: createWrapper() });
    expect(result.current.isLoading).toBe(true);
  });
});
