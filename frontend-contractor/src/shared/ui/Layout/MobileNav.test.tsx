import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { MobileNav } from './MobileNav';

vi.mock('@/features/dashboard', () => ({
  useTasksCount: () => ({ assigned: 3, overdue: 2 }),
}));

describe('MobileNav', () => {
  it('renders bottom navigation items', () => {
    renderWithProviders(<MobileNav />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
  });

  it('highlights active nav item', () => {
    renderWithProviders(<MobileNav />, {
      initialEntries: ['/defects'],
    });
    const defectsLink = screen.getByText('Дефекты').closest('a');
    expect(defectsLink).toHaveClass('text-accent-500');
  });

  it('shows badge on defects when tasks exist', () => {
    renderWithProviders(<MobileNav />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('navigates to correct routes', () => {
    renderWithProviders(<MobileNav />, {
      initialEntries: ['/dashboard'],
    });
    const defectsLink = screen.getByText('Дефекты').closest('a');
    expect(defectsLink).toHaveAttribute('href', '/defects');

    const inspectionsLink = screen.getByText('Осмотры').closest('a');
    expect(inspectionsLink).toHaveAttribute('href', '/inspections');

    const notificationsLink = screen.getByText('Уведомления').closest('a');
    expect(notificationsLink).toHaveAttribute('href', '/notifications');
  });
});
