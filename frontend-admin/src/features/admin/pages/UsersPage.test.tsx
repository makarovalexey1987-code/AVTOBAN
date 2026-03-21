import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { UsersPage } from './UsersPage';
import { mockAdminUser } from '@/test/mocks/data';

const mockMutate = vi.fn();
vi.mock('../hooks', () => ({
  useUsers: () => ({
    data: { results: [mockAdminUser], count: 1 },
    isLoading: false,
  }),
  useRoles: () => ({ data: [], isLoading: false }),
  useActivateUser: () => ({ mutateAsync: mockMutate, isPending: false }),
  useDeactivateUser: () => ({ mutateAsync: mockMutate, isPending: false }),
  useResetPassword: () => ({ mutateAsync: mockMutate, isPending: false }),
}));

describe('UsersPage', () => {
  it('renders users page', () => {
    render(
      <MemoryRouter>
        <UsersPage />
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /пользователи/i })).toBeInTheDocument();
    expect(screen.getByText('admin@test.com')).toBeInTheDocument();
  });
});
