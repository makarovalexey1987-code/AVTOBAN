import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectFilters } from './DefectFilters';

vi.mock('../hooks', () => ({
  useCategories: () => ({
    data: [{ id: 'cat-1', name: 'Категория 1', code: 'CAT1' }],
  }),
  useCriticalities: () => ({
    data: [{ id: 'crit-1', name: 'Высокая', color: '#EF4444' }],
  }),
  useStatuses: () => ({
    data: [
      { id: 'status-1', name: 'Назначен', code: 'ASSIGNED', color: '#3B82F6' },
      { id: 'status-dispute', name: 'В споре', code: 'IN_DISPUTE', color: '#F59E0B' },
    ],
  }),
}));

vi.mock('@/shared/hooks', () => ({
  useMediaQuery: () => false,
  useDebounce: (value: string) => value,
}));

describe('DefectFilters', () => {
  it('renders search input and sort control', () => {
    renderWithProviders(<DefectFilters filters={{}} onChange={vi.fn()} />);

    expect(screen.getByPlaceholderText(/поиск по коду|код, название/i)).toBeInTheDocument();
    expect(screen.getByDisplayValue('По умолчанию')).toBeInTheDocument();
  });

  it('shows total count near search line', () => {
    renderWithProviders(<DefectFilters filters={{}} onChange={vi.fn()} totalCount={12} />);
    expect(screen.getByText('Найдено: 12')).toBeInTheDocument();
  });

  it('calls onChange when search changed', () => {
    const onChange = vi.fn();
    renderWithProviders(<DefectFilters filters={{}} onChange={onChange} />);

    const input = screen.getByPlaceholderText(/поиск по коду|код, название/i);
    fireEvent.change(input, { target: { value: 'test' } });
    expect(onChange).toHaveBeenCalledWith({ search: 'test' });
  });

  it('resets filters when reset clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <DefectFilters filters={{ search: 'test', status_code: 'assigned' }} onChange={onChange} />
    );

    const resetBtn = screen.getByRole('button', { name: /сбросить все/i });
    fireEvent.click(resetBtn);
    expect(onChange).toHaveBeenCalledWith({ exclude_completed: true });
  });

  it('renders status chips section on desktop', () => {
    renderWithProviders(<DefectFilters filters={{}} onChange={vi.fn()} />);
    expect(screen.getByText('Статус')).toBeInTheDocument();
  });

  it('shows В споре status chip when IN_DISPUTE exists in reference statuses', () => {
    renderWithProviders(<DefectFilters filters={{}} onChange={vi.fn()} />);
    expect(screen.getByRole('button', { name: /в споре/i })).toBeInTheDocument();
  });
});
