import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  useInspectionInvites,
  useInspection,
  useConfirmParticipation,
} from './useInspectionInvites';
import { mockInspectionInvite, mockInspection } from '@/test/mocks/data';

const mockFetchInspectionInvites = vi.hoisted(() => vi.fn());
const mockFetchInspection = vi.hoisted(() => vi.fn());
const mockConfirmParticipation = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

vi.mock('../api', () => ({
  fetchInspectionInvites: () => mockFetchInspectionInvites(),
  fetchInspection: (id: string) => mockFetchInspection(id),
  confirmParticipation: (id: string, data?: unknown) => mockConfirmParticipation(id, data),
}));

vi.mock('@/app/store/uiStore', () => ({
  useUIStore: () => ({ addToast: mockAddToast }),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useInspectionInvites', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchInspectionInvites.mockResolvedValue([mockInspectionInvite]);
  });

  it('fetches invites on mount', async () => {
    const { result } = renderHook(() => useInspectionInvites(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchInspectionInvites).toHaveBeenCalled();
    expect(result.current.data).toHaveLength(1);
    expect(result.current.data?.[0].id).toBe(mockInspectionInvite.id);
  });
});

describe('useInspection', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchInspection.mockResolvedValue(mockInspection);
  });

  it('fetches inspection on mount', async () => {
    const { result } = renderHook(() => useInspection('ins-1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchInspection).toHaveBeenCalledWith('ins-1');
    expect(result.current.data).toEqual(mockInspection);
  });

  it('does not fetch when id is empty', () => {
    renderHook(() => useInspection(''), { wrapper: createWrapper() });
    expect(mockFetchInspection).not.toHaveBeenCalled();
  });
});

describe('useConfirmParticipation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockConfirmParticipation.mockResolvedValue(mockInspectionInvite);
  });

  it('confirms participation and shows success toast', async () => {
    const { result } = renderHook(() => useConfirmParticipation('ins-1'), {
      wrapper: createWrapper(),
    });

    result.current.mutate({});

    await waitFor(() => {
      expect(mockConfirmParticipation).toHaveBeenCalledWith('ins-1', {});
    });

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'success',
          title: 'Участие подтверждено',
        })
      );
    });
  });

  it('shows error toast when confirm fails', async () => {
    mockConfirmParticipation.mockRejectedValueOnce(new Error('Confirm failed'));

    const { result } = renderHook(() => useConfirmParticipation('ins-1'), {
      wrapper: createWrapper(),
    });

    result.current.mutate();

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: 'Ошибка',
          message: 'Confirm failed',
        })
      );
    });
  });
});
