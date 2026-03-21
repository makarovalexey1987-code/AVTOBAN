import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectFormStep2 } from './DefectFormStep2';

const mockCategories = [
  { id: 1, name: 'Конструктив', code: 'STRUCT' },
  { id: 2, name: 'Отделка', code: 'FINISH' },
  ...Array.from({ length: 15 }, (_, i) => ({
    id: i + 3,
    name: `Категория ${i + 3}`,
    code: `CAT${i + 3}`,
  })),
];

vi.mock('../../hooks', () => ({
  useCategories: () => ({
    data: mockCategories,
    isLoading: false,
  }),
  useCriticalities: () => ({
    data: [
      {
        id: 1,
        name: 'Высокая',
        code: 'HIGH',
        level: 1,
        color: '#EF4444',
        response_days: 3,
        resolution_days: 14,
      },
      {
        id: 2,
        name: 'Средняя',
        code: 'MED',
        level: 2,
        color: '#F59E0B',
        response_days: 7,
        resolution_days: 30,
      },
    ],
    isLoading: false,
  }),
}));

describe('DefectFormStep2', () => {
  it('renders category and criticality sections', () => {
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={vi.fn()}
        onCriticalityChange={vi.fn()}
      />
    );
    expect(screen.getByText('Категория дефекта')).toBeInTheDocument();
    expect(screen.getByText('Критичность')).toBeInTheDocument();
    expect(screen.getByText('Конструктив')).toBeInTheDocument();
    expect(screen.getByText('Высокая')).toBeInTheDocument();
  });

  it('calls onCategoryChange when category clicked', () => {
    const onCategoryChange = vi.fn();
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={onCategoryChange}
        onCriticalityChange={vi.fn()}
      />
    );
    fireEvent.click(screen.getByText('Конструктив'));
    expect(onCategoryChange).toHaveBeenCalledWith(1);
  });

  it('calls onCriticalityChange when criticality clicked', () => {
    const onCriticalityChange = vi.fn();
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={vi.fn()}
        onCriticalityChange={onCriticalityChange}
      />
    );
    fireEvent.click(screen.getByText('Высокая'));
    expect(onCriticalityChange).toHaveBeenCalledWith(1);
  });

  it('shows selection hint and summary block', () => {
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={vi.fn()}
        onCriticalityChange={vi.fn()}
      />
    );
    expect(screen.getByText('Выберите 1 категорию')).toBeInTheDocument();
    expect(screen.getByText('Выберите 1 критичность')).toBeInTheDocument();
    expect(screen.getByText('Текущий выбор:')).toBeInTheDocument();
    expect(screen.getAllByText('не выбрана')).toHaveLength(2);
  });

  it('shows selected state with Выбрано badge when category and criticality selected', () => {
    renderWithProviders(
      <DefectFormStep2
        categoryId={1}
        criticalityId={1}
        onCategoryChange={vi.fn()}
        onCriticalityChange={vi.fn()}
      />
    );
    const badges = screen.getAllByText('Выбрано');
    expect(badges).toHaveLength(2);
    const summary = screen.getByRole('status');
    expect(within(summary).getByText('Конструктив')).toBeInTheDocument();
    expect(within(summary).getByText('Высокая')).toBeInTheDocument();
  });

  it('filters categories by search query', () => {
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={vi.fn()}
        onCriticalityChange={vi.fn()}
      />
    );
    const searchInput = screen.getByPlaceholderText('Поиск по названию или коду...');
    fireEvent.change(searchInput, { target: { value: 'Конструктив' } });
    expect(screen.getByText('Конструктив')).toBeInTheDocument();
    expect(screen.queryByText('Отделка')).not.toBeInTheDocument();
  });

  it('shows Показать ещё when there are more categories than initial limit', () => {
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={vi.fn()}
        onCriticalityChange={vi.fn()}
      />
    );
    const showMoreBtn = screen.getByRole('button', { name: /Показать ещё/ });
    expect(showMoreBtn).toBeInTheDocument();
    fireEvent.click(showMoreBtn);
    expect(screen.getByText('Категория 15')).toBeInTheDocument();
  });

  it('shows Ничего не найдено when search has no matches', () => {
    renderWithProviders(
      <DefectFormStep2
        categoryId={undefined}
        criticalityId={undefined}
        onCategoryChange={vi.fn()}
        onCriticalityChange={vi.fn()}
      />
    );
    const searchInput = screen.getByPlaceholderText('Поиск по названию или коду...');
    fireEvent.change(searchInput, { target: { value: 'НетТакойКатегории' } });
    expect(screen.getByText('Ничего не найдено. Измените запрос поиска.')).toBeInTheDocument();
  });
});
