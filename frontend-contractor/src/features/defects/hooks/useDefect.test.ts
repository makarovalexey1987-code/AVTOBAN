import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDefect } from './useDefect';
import { mockDefect, mockDefectHistory } from '@/test/mocks/data';

const mockFetchDefect = vi.hoisted(() => vi.fn());
const mockFetchDefectHistory = vi.hoisted(() => vi.fn());

vi.mock('../api', () => ({
  fetchDefect: (id: string) => mockFetchDefect(id),
  fetchDefectHistory: (id: string) => mockFetchDefectHistory(id),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useDefect', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockFetchDefect.mockResolvedValue(mockDefect);
    mockFetchDefectHistory.mockResolvedValue(mockDefectHistory);
  });

  it('fetches defect on mount', async () => {
    const { result } = renderHook(() => useDefect('1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchDefect).toHaveBeenCalledWith('1');
    expect(result.current.defect).toEqual(mockDefect);
  });

  it('fetches history', async () => {
    const { result } = renderHook(() => useDefect('1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(mockFetchDefectHistory).toHaveBeenCalledWith('1');
    expect(result.current.history).toEqual(mockDefectHistory);
  });

  it('does not fetch when id is empty', () => {
    renderHook(() => useDefect(''), { wrapper: createWrapper() });
    expect(mockFetchDefect).not.toHaveBeenCalled();
  });

  it('returns error when fetch fails', async () => {
    mockFetchDefect.mockRejectedValueOnce(new Error('Network error'));

    const { result } = renderHook(() => useDefect('1'), {
      wrapper: createWrapper(),
    });

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.error).toBeDefined();
    expect(result.current.defect).toBeUndefined();
  });

  it('returns isHistoryLoading from hook', async () => {
    const { result } = renderHook(() => useDefect('1'), {
      wrapper: createWrapper(),
    });

    expect(typeof result.current.isHistoryLoading).toBe('boolean');

    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });

    expect(result.current.isHistoryLoading).toBe(false);
  });
});
