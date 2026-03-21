import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Layout } from './Layout';

vi.mock('@/shared/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { fullName: 'Test', email: 'test@test.com' },
    logout: vi.fn(),
  }),
}));

vi.mock('@/features/dashboard', () => ({
  useTasksCount: () => ({ assigned: 0, overdue: 0 }),
}));

describe('Layout', () => {
  it('renders header and main content area', () => {
    renderWithProviders(<Layout />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getAllByAltText('АВТОБАН').length).toBeGreaterThanOrEqual(1);
  });

  it('renders sidebar navigation', () => {
    renderWithProviders(<Layout />, {
      initialEntries: ['/dashboard'],
    });
    expect(screen.getByText('Главная')).toBeInTheDocument();
  });

  it('renders breadcrumbs component', () => {
    renderWithProviders(<Layout />, {
      initialEntries: ['/defects/new'],
    });
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
  });
});
