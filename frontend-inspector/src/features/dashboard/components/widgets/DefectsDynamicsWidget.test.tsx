import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DefectsDynamicsWidget } from './DefectsDynamicsWidget';

describe('DefectsDynamicsWidget', () => {
  it('renders title', () => {
    renderWithProviders(<DefectsDynamicsWidget />);
    expect(screen.getByText('Динамика дефектов')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    renderWithProviders(<DefectsDynamicsWidget isLoading />);
    expect(screen.getByText('Динамика дефектов')).toBeInTheDocument();
  });

  it('shows period buttons', () => {
    renderWithProviders(<DefectsDynamicsWidget />);
    expect(screen.getByText('7 дней')).toBeInTheDocument();
    expect(screen.getByText('30 дней')).toBeInTheDocument();
    expect(screen.getByText('90 дней')).toBeInTheDocument();
    expect(screen.getByText('Год')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderWithProviders(<DefectsDynamicsWidget data={[]} />);
    expect(screen.getByText('Нет данных за выбранный период')).toBeInTheDocument();
  });

  it('calls onPeriodChange when period clicked', () => {
    const onPeriodChange = vi.fn();
    renderWithProviders(
      <DefectsDynamicsWidget data={[]} onPeriodChange={onPeriodChange} />
    );
    fireEvent.click(screen.getByText('7 дней'));
    expect(onPeriodChange).toHaveBeenCalledWith('7d');
  });
});
