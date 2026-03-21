import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DashboardPage } from './DashboardPage';

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({
    user: { fullName: 'Админ', email: 'admin@test.com' },
    login: vi.fn(),
    logout: vi.fn(),
    isAuthenticated: true,
    isLoading: false,
  }),
}));

describe('DashboardPage', () => {
  it('renders dashboard', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );
    expect(screen.getByText(/панель администратора/i)).toBeInTheDocument();
    expect(screen.getByText(/добро пожаловать/i)).toBeInTheDocument();
  });
});
