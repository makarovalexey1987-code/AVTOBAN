import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useDefectActions } from './useDefectActions';

const mockAcceptDefect = vi.hoisted(() => vi.fn());
const mockSubmitResolution = vi.hoisted(() => vi.fn());
const mockAddToast = vi.hoisted(() => vi.fn());

const mockUploadDefectMediaFromFile = vi.hoisted(() => vi.fn().mockResolvedValue({ id: 'm1' }));

vi.mock('../api', () => ({
  acceptDefect: (id: string) => mockAcceptDefect(id),
  initiateDispute: vi.fn().mockResolvedValue({}),
  submitResolution: (id: string, data: unknown) => mockSubmitResolution(id, data),
  uploadDefectMediaFromFile: (...args: unknown[]) => mockUploadDefectMediaFromFile(...args),
}));

vi.mock('@/app/store/uiStore', () => ({
  useUIStore: () => ({ addToast: mockAddToast }),
}));

function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: { mutations: { retry: false } },
  });
  return ({ children }: { children: ReactNode }) =>
    createElement(QueryClientProvider, { client: queryClient }, children);
}

describe('useDefectActions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAcceptDefect.mockResolvedValue({});
    mockSubmitResolution.mockResolvedValue({});
  });

  it('calls acceptDefect when accept is invoked', async () => {
    const { result } = renderHook(() => useDefectActions('1'), {
      wrapper: createWrapper(),
    });

    result.current.accept();

    await waitFor(() => {
      expect(mockAcceptDefect).toHaveBeenCalledWith('1');
    });
  });

  it('calls submitResolution when submitResolution is invoked', async () => {
    const { result } = renderHook(() => useDefectActions('1'), {
      wrapper: createWrapper(),
    });

    const data = { comment: 'Done', photoIds: [], actualCompletionDate: '2025-01-20' };
    result.current.submitResolution(data);

    await waitFor(() => {
      expect(mockSubmitResolution).toHaveBeenCalledWith('1', data);
    });
  });

  it('uploads files before submitResolution when files provided', async () => {
    const { result } = renderHook(() => useDefectActions('1'), {
      wrapper: createWrapper(),
    });

    const file = new File(['content'], 'photo.jpg', { type: 'image/jpeg' });
    const data = {
      comment: 'Done',
      photoIds: [],
      actualCompletionDate: '2025-01-20',
      files: [file],
    };
    result.current.submitResolution(data);

    await waitFor(() => {
      expect(mockUploadDefectMediaFromFile).toHaveBeenCalledWith('1', file);
      expect(mockSubmitResolution).toHaveBeenCalledWith('1', {
        comment: 'Done',
        photoIds: [],
        actualCompletionDate: '2025-01-20',
      });
    });
  });

  it('shows error toast when accept fails', async () => {
    mockAcceptDefect.mockRejectedValueOnce(new Error('Accept failed'));

    const { result } = renderHook(() => useDefectActions('1'), {
      wrapper: createWrapper(),
    });

    result.current.accept();

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: 'Ошибка',
          message: 'Accept failed',
        })
      );
    });
  });

  it('shows error toast when submitResolution fails', async () => {
    mockSubmitResolution.mockRejectedValueOnce(new Error('Submit failed'));

    const { result } = renderHook(() => useDefectActions('1'), {
      wrapper: createWrapper(),
    });

    const data = { comment: 'Done', photoIds: [], actualCompletionDate: '2025-01-20' };
    result.current.submitResolution(data);

    await waitFor(() => {
      expect(mockAddToast).toHaveBeenCalledWith(
        expect.objectContaining({
          type: 'error',
          title: 'Ошибка',
          message: 'Submit failed',
        })
      );
    });
  });
});
