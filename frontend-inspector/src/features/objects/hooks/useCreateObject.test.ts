import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useCreateObject } from './useCreateObject';
import { mockObject } from '@/test/mocks/data';

const mockCreateObject = vi.fn();
vi.mock('../api', () => ({
  objectsApi: {
    createObject: (...args: unknown[]) => mockCreateObject(...args),
  },
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useCreateObject', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCreateObject.mockResolvedValue(mockObject);
  });

  it('creates object on mutate', async () => {
    const { result } = renderHook(() => useCreateObject(), { wrapper: createWrapper() });
    result.current.mutate({
      name: 'Новый объект',
      code: 'OBJ-002',
      address: 'Адрес',
      object_type: 1,
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockCreateObject).toHaveBeenCalledWith({
      name: 'Новый объект',
      code: 'OBJ-002',
      address: 'Адрес',
      object_type: 1,
    });
  });

  it('handles error', async () => {
    mockCreateObject.mockRejectedValue(new Error('Create failed'));
    const { result } = renderHook(() => useCreateObject(), { wrapper: createWrapper() });
    result.current.mutate({
      name: 'Test',
      code: 'OBJ-002',
      address: 'Addr',
      object_type: 1,
    });
    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error).toBeDefined();
  });
});
