import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectsPage } from './DefectsPage';
import { mockDefect } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useDefects: () => ({
    data: {
      pages: [{ results: [{ ...mockDefect, id: '1', code: 'DEF-001', title: 'Тест' }] }],
    },
    isLoading: false,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: vi.fn(),
    isError: false,
    error: null,
  }),
  useCategories: () => ({ data: [] }),
  useCriticalities: () => ({ data: [] }),
  useStatuses: () => ({ data: [] }),
  useChangeStatus: () => ({
    mutateAsync: vi.fn().mockResolvedValue(undefined),
    isPending: false,
  }),
  useAssignContractor: () => ({
    mutateAsync: vi.fn().mockResolvedValue(undefined),
    isPending: false,
  }),
  useConfirmClosure: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
  useRejectClosure: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

vi.mock('@/features/objects/hooks', () => ({
  useContractors: () => ({ data: [] }),
}));

vi.mock('@/app/store/uiStore', () => ({
  useUIStore: (selector: (state: { addToast: ReturnType<typeof vi.fn> }) => unknown) =>
    selector({ addToast: vi.fn() }),
}));

vi.mock('@/shared/hooks', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/shared/hooks')>();
  return {
    ...actual,
    useMediaQuery: () => false,
    useDebounce: <T,>(value: T) => value,
  };
});

describe('DefectsPage', () => {
  it('renders DefectList with title', () => {
    renderWithProviders(<DefectsPage />, { initialEntries: ['/defects'] });
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
  });
});
