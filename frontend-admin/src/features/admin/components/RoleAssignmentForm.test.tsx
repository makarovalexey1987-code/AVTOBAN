import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { RoleAssignmentForm } from './RoleAssignmentForm';
import { mockAdminUser, mockRole } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useRoles: () => ({ data: [{ id: 1, name: 'Администратор', code: 'ADMIN', permissions: [] }], isLoading: false }),
  useAssignRole: () => ({ mutateAsync: vi.fn(), isPending: false }),
  useRevokeRole: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

describe('RoleAssignmentForm', () => {
  it('renders user roles', () => {
    render(<RoleAssignmentForm user={mockAdminUser} />);
    expect(screen.getByText('Роли пользователя')).toBeInTheDocument();
    expect(screen.getByText('Администратор')).toBeInTheDocument();
  });

  it('shows empty message when no roles', () => {
    render(<RoleAssignmentForm user={{ ...mockAdminUser, roles: [] }} />);
    expect(screen.getByText(/у пользователя нет назначенных ролей/i)).toBeInTheDocument();
  });
});
