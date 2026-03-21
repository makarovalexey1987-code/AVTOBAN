import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ReportFilters } from './ReportFilters';

describe('ReportFilters', () => {
  it('renders filter title', () => {
    renderWithProviders(
      <ReportFilters filters={{}} onChange={vi.fn()} />
    );
    expect(screen.getByText('Фильтры отчета')).toBeInTheDocument();
  });

  it('renders date labels', () => {
    renderWithProviders(
      <ReportFilters filters={{}} onChange={vi.fn()} />
    );
    expect(screen.getByText('Дата с')).toBeInTheDocument();
    expect(screen.getByText('Дата по')).toBeInTheDocument();
  });

  it('calls onChange when Apply clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ReportFilters filters={{}} onChange={onChange} />
    );
    fireEvent.click(screen.getByRole('button', { name: /применить/i }));
    expect(onChange).toHaveBeenCalled();
  });

  it('calls onChange with filters when date changed and Apply clicked', () => {
    const onChange = vi.fn();
    const { container } = renderWithProviders(
      <ReportFilters filters={{}} onChange={onChange} />
    );
    const dateInputs = container.querySelectorAll('input[type="date"]');
    fireEvent.change(dateInputs[0], { target: { value: '2025-01-01' } });
    fireEvent.click(screen.getByRole('button', { name: /применить/i }));
    expect(onChange).toHaveBeenCalledWith(expect.objectContaining({ date_from: '2025-01-01' }));
  });

  it('calls onChange with empty object when Reset clicked', () => {
    const onChange = vi.fn();
    renderWithProviders(
      <ReportFilters filters={{ date_from: '2025-01-01' }} onChange={onChange} />
    );
    fireEvent.click(screen.getByRole('button', { name: /сбросить/i }));
    expect(onChange).toHaveBeenCalledWith({});
  });
});
