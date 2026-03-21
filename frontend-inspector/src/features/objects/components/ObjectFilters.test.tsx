import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ObjectFilters } from './ObjectFilters';

vi.mock('../hooks', () => ({
  useObjectTypes: () => ({
    data: [{ id: 1, name: 'Здание' }, { id: 2, name: 'Сооружение' }],
  }),
}));

vi.mock('@/shared/hooks', () => ({
  useDebounce: (v: string) => v,
}));

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

describe('ObjectFilters', () => {
  it('renders search input', () => {
    renderWithProviders(
      <ObjectFilters filters={{}} onFiltersChange={vi.fn()} />
    );
    expect(screen.getByPlaceholderText(/поиск по названию, коду, адресу/i)).toBeInTheDocument();
  });

  it('renders type select', () => {
    renderWithProviders(
      <ObjectFilters filters={{}} onFiltersChange={vi.fn()} />
    );
    expect(screen.getByText('Все типы')).toBeInTheDocument();
    expect(screen.getByText('Здание')).toBeInTheDocument();
  });

  it('calls onFiltersChange when type selected', () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(
      <ObjectFilters filters={{}} onFiltersChange={onFiltersChange} />
    );
    const selects = screen.getAllByRole('combobox');
    const typeSelect = selects.find((s) => (s as HTMLSelectElement).value === '');
    if (typeSelect) fireEvent.change(typeSelect, { target: { value: '1' } });
    expect(onFiltersChange).toHaveBeenCalled();
  });

  it('calls onFiltersChange when status selected', () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(
      <ObjectFilters filters={{}} onFiltersChange={onFiltersChange} />
    );
    const selects = screen.getAllByRole('combobox');
    fireEvent.change(selects[1], { target: { value: 'active' } });
    expect(onFiltersChange).toHaveBeenCalledWith(
      expect.objectContaining({ is_active: true })
    );
  });

  it('clears filters when reset clicked', () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(
      <ObjectFilters
        filters={{ object_type: 1, is_active: true }}
        onFiltersChange={onFiltersChange}
      />
    );
    const resetBtn = screen.getByRole('button', { name: /сбросить фильтры/i });
    fireEvent.click(resetBtn);
    expect(onFiltersChange).toHaveBeenCalledWith({});
  });

  it('calls onFiltersChange when search input changed', async () => {
    const onFiltersChange = vi.fn();
    renderWithProviders(
      <ObjectFilters filters={{}} onFiltersChange={onFiltersChange} />
    );
    const input = screen.getByPlaceholderText(/поиск по названию, коду, адресу/i);
    fireEvent.change(input, { target: { value: 'test' } });
    await vi.waitFor(() => expect(onFiltersChange).toHaveBeenCalled());
  });
});
