import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AdminDashboardPage } from './AdminDashboardPage';

vi.mock('../hooks', () => ({
  useAdminStats: () => ({
    data: {
      total_users: 10,
      active_users: 8,
      new_users_today: 2,
      pending_imports: 0,
      recent_actions: [],
    },
    isLoading: false,
  }),
}));

describe('AdminDashboardPage', () => {
  it('renders dashboard with stats', () => {
    render(
      <MemoryRouter>
        <AdminDashboardPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Администрирование')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
    expect(screen.getByText(/всего пользователей/i)).toBeInTheDocument();
  });
});
