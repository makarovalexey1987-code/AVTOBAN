import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useDictionary,
  useDeadlineConfigs,
  useStatusTransitions,
  useCreateDictionaryItem,
} from './useDictionaries';

const { mockStatusTransitions } = vi.hoisted(() => ({
  mockStatusTransitions: [
    { id: 1, from_status: 'new', to_status: 'in_progress', is_allowed: true },
  ],
}));

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getDictionary: vi.fn().mockResolvedValue([
      { id: 1, name: 'Категория', code: 'cat', is_active: true },
    ]),
    getDeadlineConfigs: vi.fn().mockResolvedValue([]),
    getStatusTransitions: vi.fn().mockResolvedValue(mockStatusTransitions),
    createDictionaryItem: vi.fn().mockResolvedValue({
      id: 2,
      name: 'Новая',
      code: 'new',
      is_active: true,
    }),
  };
});

const createWrapper = () => {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
};

describe('useDictionary', () => {
  it('fetches dictionary items', async () => {
    const { result } = renderHook(() => useDictionary('defect-categories'), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].name).toBe('Категория');
  });
});

describe('useDeadlineConfigs', () => {
  it('fetches deadline configs', async () => {
    const { result } = renderHook(() => useDeadlineConfigs(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toEqual([]);
  });
});

describe('useStatusTransitions', () => {
  it('fetches status transitions', async () => {
    const { result } = renderHook(() => useStatusTransitions(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].from_status).toBe('new');
  });
});

describe('useCreateDictionaryItem', () => {
  it('creates dictionary item', async () => {
    const { result } = renderHook(() => useCreateDictionaryItem(), {
      wrapper: createWrapper(),
    });
    await act(async () => {
      result.current.mutate({
        type: 'defect-categories',
        data: { name: 'Новая', code: 'new', is_active: true },
      });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
  });
});
