import { describe, it, expect, vi } from 'vitest';
import { renderHook, waitFor, act } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useImportJobs, useImportJob, useCreateImport } from './useImport';

const { mockGetImportJob, mockCreateImportJob } = vi.hoisted(() => ({
  mockGetImportJob: vi.fn(),
  mockCreateImportJob: vi.fn(),
}));

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getImportJobs: vi.fn().mockResolvedValue({ results: [], count: 0 }),
    getImportJob: mockGetImportJob,
    createImportJob: mockCreateImportJob,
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

describe('useImportJobs', () => {
  it('fetches import jobs', async () => {
    const { result } = renderHook(() => useImportJobs(), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.results).toEqual([]);
    expect(result.current.data?.count).toBe(0);
  });
});

describe('useImportJob', () => {
  it('fetches import job by id', async () => {
    mockGetImportJob.mockResolvedValue({
      id: 1,
      code: 'imp-1',
      import_type: 'defects',
      status: 'completed',
      total_rows: 10,
      processed_rows: 10,
      success_rows: 10,
      error_rows: 0,
      errors: [],
      created_at: '2025-01-01',
    });

    const { result } = renderHook(() => useImportJob(1), {
      wrapper: createWrapper(),
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(result.current.data?.code).toBe('imp-1');
  });
});

describe('useCreateImport', () => {
  it('creates import job', async () => {
    mockCreateImportJob.mockResolvedValue({
      id: 1,
      code: 'imp-1',
      import_type: 'defects',
      status: 'pending',
      total_rows: 0,
      processed_rows: 0,
      success_rows: 0,
      error_rows: 0,
      errors: [],
      created_at: '2025-01-01',
    });

    const file = new File(['content'], 'test.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    const { result } = renderHook(() => useCreateImport(), {
      wrapper: createWrapper(),
    });
    await act(async () => {
      result.current.mutate({ file, importType: 'defects' });
    });
    await waitFor(() => expect(result.current.isSuccess).toBe(true));
    expect(mockCreateImportJob).toHaveBeenCalledWith(
      file,
      'defects',
      undefined
    );
  });
});
