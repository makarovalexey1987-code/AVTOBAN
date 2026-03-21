import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectList } from './DefectList';
import { mockDefect } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useDefects: () => ({
    data: {
      pages: [
        {
          results: [{ ...mockDefect, id: '1', code: 'DEF-001', title: 'Тест дефект' }],
        },
      ],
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

describe('DefectList', () => {
  it('renders title and create button', () => {
    renderWithProviders(<DefectList />, { initialEntries: ['/defects'] });
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Создать дефект')).toBeInTheDocument();
  });

  it('renders defect cards when data loaded', () => {
    renderWithProviders(<DefectList />, { initialEntries: ['/defects'] });
    expect(screen.getByText('DEF-001')).toBeInTheDocument();
    expect(screen.getByText('Тест дефект')).toBeInTheDocument();
  });

  it('renders DefectFilters', () => {
    renderWithProviders(<DefectList />, { initialEntries: ['/defects'] });
    expect(screen.getByPlaceholderText(/поиск|код.*названи/i)).toBeInTheDocument();
  });

  it('renders legend for deadline indicators', () => {
    renderWithProviders(<DefectList />, { initialEntries: ['/defects'] });
    expect(screen.getByRole('button', { name: /условные обозначения/i })).toBeInTheDocument();
    expect(screen.getAllByText('Просрочен').length).toBeGreaterThan(0);
    expect(screen.getByText('Срок до 3 дней')).toBeInTheDocument();
  });
});
