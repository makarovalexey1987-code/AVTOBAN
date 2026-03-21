import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useTasksCount } from './useTasksCount';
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

describe('useTasksCount', () => {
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

  it('returns task counts from dashboard data', async () => {
    const { result } = renderHook(() => useTasksCount(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.assigned).toBe(5);
    expect(result.current.overdue).toBe(1);
    expect(result.current.total).toBe(6);
  });

  it('returns zeros when data is empty', async () => {
    mockFetchDashboardData.mockResolvedValueOnce({
      stats: undefined,
      awaitingAction: [],
      inProgress: [],
      inspectionInvites: [],
      notifications: [],
    });

    const { result } = renderHook(() => useTasksCount(), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.assigned).toBe(0);
    expect(result.current.overdue).toBe(0);
    expect(result.current.total).toBe(0);
  });
});
