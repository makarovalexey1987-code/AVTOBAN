import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useUpdateObject } from './useUpdateObject';
import { mockObject } from '@/test/mocks/data';

const mockUpdateObject = vi.fn();
vi.mock('../api', () => ({
  objectsApi: {
    updateObject: (...args: unknown[]) => mockUpdateObject(...args),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useUpdateObject', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockUpdateObject.mockResolvedValue({ ...mockObject, name: 'Updated' });
  });

  it('updates object on mutate', async () => {
    const { result } = renderHook(() => useUpdateObject(), { wrapper: createWrapper() });
    result.current.mutate({
      id: 1,
      data: { name: 'Обновленный объект' },
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockUpdateObject).toHaveBeenCalledWith(1, { name: 'Обновленный объект' });
  });

  it('handles error', async () => {
    mockUpdateObject.mockRejectedValue(new Error('Update failed'));
    const { result } = renderHook(() => useUpdateObject(), { wrapper: createWrapper() });
    result.current.mutate({ id: 1, data: { name: 'Test' } });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
