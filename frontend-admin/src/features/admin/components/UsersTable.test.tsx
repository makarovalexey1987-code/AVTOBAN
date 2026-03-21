import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { UsersTable } from './UsersTable';
import { mockAdminUser } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useActivateUser: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useDeactivateUser: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
  useResetPassword: () => ({
    mutateAsync: vi.fn(),
    isPending: false,
  }),
}));

describe('UsersTable', () => {
  it('renders users', () => {
    render(
      <MemoryRouter>
        <UsersTable users={[mockAdminUser]} />
      </MemoryRouter>
    );
    expect(screen.getByText('admin@test.com')).toBeInTheDocument();
    expect(screen.getByText('Тестов Админ')).toBeInTheDocument();
    expect(screen.getByText('Администратор')).toBeInTheDocument();
    expect(screen.getByText('Активен')).toBeInTheDocument();
  });

  it('shows empty message when no users', () => {
    render(
      <MemoryRouter>
        <UsersTable users={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText(/пользователи не найдены/i)).toBeInTheDocument();
  });

  it('shows loading state', () => {
    const { container } = render(
      <MemoryRouter>
        <UsersTable users={[]} isLoading />
      </MemoryRouter>
    );
    expect(container.querySelector('.animate-spin')).toBeInTheDocument();
  });

  it('calls onSort when column header clicked', () => {
    const onSort = vi.fn();
    render(
      <MemoryRouter>
        <UsersTable users={[mockAdminUser]} onSort={onSort} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByText('Email'));
    expect(onSort).toHaveBeenCalledWith('email');
  });
});
