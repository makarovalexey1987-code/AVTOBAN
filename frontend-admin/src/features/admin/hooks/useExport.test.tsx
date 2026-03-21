import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useExportJobs, useCreateExport } from './useExport';

const { mockCreateExportJob } = vi.hoisted(() => ({
  mockCreateExportJob: vi.fn(),
}));

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getExportJobs: vi.fn().mockResolvedValue({ results: [], count: 0 }),
    createExportJob: mockCreateExportJob,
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

describe('useExportJobs', () => {
  it('fetches export jobs', async () => {
    const { result } = renderHook(() => useExportJobs(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.results).toEqual([]);
    expect(result.current.data?.count).toBe(0);
  });
});

describe('useCreateExport', () => {
  it('creates export job', async () => {
    mockCreateExportJob.mockResolvedValue({
      id: 1,
      code: 'exp-1',
      export_type: 'defects',
      format: 'xlsx',
      status: 'pending',
      created_at: '2025-01-01',
    });

    const { result } = renderHook(() => useCreateExport(), {
      wrapper: createWrapper(),
    });
    await act(async () => {
      result.current.mutate({
        exportType: 'defects',
        filters: {},
        format: 'xlsx',
      });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockCreateExportJob).toHaveBeenCalledWith(
      'defects',
      {},
      'xlsx'
    );
  });
});
