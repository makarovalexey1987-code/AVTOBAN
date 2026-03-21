import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDashboardData } from './useDashboardData';
import { mockContractorStats } from '@/test/mocks/data';

const mockFetchDashboardData = vi.hoisted(() => vi.fn());

vi.mock('../api', () => ({
  fetchDashboardData: () => mockFetchDashboardData(),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useDashboardData', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDashboardData.mockResolvedValue({
      stats: mockContractorStats,
      awaitingAction: [],
      inProgress: [],
      inspectionInvites: [],
      notifications: [],
    });
  });

  it('fetches data on mount', async () => {
    const { result } = renderHook(() => useDashboardData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchDashboardData).toHaveBeenCalled();
    expect(result.current.data?.stats).toEqual(mockContractorStats);
  });

  it('returns refresh function', async () => {
    const { result } = renderHook(() => useDashboardData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(typeof result.current.refresh).toBe('function');
  });

  it('refresh invalidates and refetches', async () => {
    const { result } = renderHook(() => useDashboardData(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    const initialCalls = mockFetchDashboardData.mock.calls.length;

    await result.current.refresh();

    expect(mockFetchDashboardData.mock.calls.length).toBeGreaterThan(initialCalls);
  });
});
