import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { FilterChips } from './FilterChips';

const options = [
  { id: 1, name: 'Вариант 1', color: '#3B82F6' },
  { id: 2, name: 'Вариант 2', color: '#EF4444' },
];

describe('FilterChips', () => {
  it('renders label when provided', () => {
    renderWithProviders(
      <FilterChips
        label="Фильтр"
        options={options}
        onChange={vi.fn()}
      />
    );
    expect(screen.getByText('Фильтр')).toBeInTheDocument();
  });

  it('renders all options', () => {
    renderWithProviders(
      <FilterChips options={options} onChange={vi.fn()} />
    );
    expect(screen.getByText('Вариант 1')).toBeInTheDocument();
    expect(screen.getByText('Вариант 2')).toBeInTheDocument();
  });

  it('renders default "Все" button', () => {
    renderWithProviders(
      <FilterChips options={options} onChange={vi.fn()} />
    );
    expect(screen.getByText('Все')).toBeInTheDocument();
  });

  it('uses custom allLabel', () => {
    renderWithProviders(
      <FilterChips options={options} onChange={vi.fn()} allLabel="Все варианты" />
    );
    expect(screen.getByText('Все варианты')).toBeInTheDocument();
  });

  it('calls onChange when option clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <FilterChips options={options} onChange={onChange} />
    );
    fireEvent.click(screen.getByText('Вариант 1'));
    expect(onChange).toHaveBeenCalledWith(1);
  });

  it('calls onChange with undefined when "Все" clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <FilterChips options={options} value={1} onChange={onChange} />
    );
    fireEvent.click(screen.getByText('Все'));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });

  it('deselects when same option clicked again', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <FilterChips options={options} value={1} onChange={onChange} />
    );
    fireEvent.click(screen.getByText('Вариант 1'));
    expect(onChange).toHaveBeenCalledWith(undefined);
  });
});
