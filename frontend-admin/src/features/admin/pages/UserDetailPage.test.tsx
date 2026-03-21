import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { UserDetailPage } from './UserDetailPage';
import { mockAdminUser } from '@/test/mocks/data';

const mockMutate = vi.fn();
vi.mock('../hooks', () => ({
  useUser: () => ({
    data: mockAdminUser,
    isLoading: false,
  }),
  useUserRoles: () => ({ data: [], isLoading: false }),
  useRoles: () => ({ data: [], isLoading: false }),
  useAssignRole: () => ({ mutateAsync: mockMutate, isPending: false }),
  useRevokeRole: () => ({ mutateAsync: mockMutate, isPending: false }),
}));

describe('UserDetailPage', () => {
  it('renders user details', () => {
    render(
      <MemoryRouter initialEntries={['/admin/users/1']}>
        <Routes>
          <Route path="/admin/users/:id" element={<UserDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('admin@test.com')).toBeInTheDocument();
  });
});
