import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { UserEditPage } from './UserEditPage';
import { mockAdminUser } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useUser: () => ({ data: mockAdminUser, isLoading: false }),
  useRoles: () => ({ data: [], isLoading: false }),
  useUpdateUser: () => ({ mutateAsync: vi.fn(), isPending: false }),
}));

describe('UserEditPage', () => {
  it('renders edit user form', () => {
    render(
      <MemoryRouter initialEntries={['/admin/users/1/edit']}>
        <Routes>
          <Route path="/admin/users/:id/edit" element={<UserEditPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByRole('heading', { name: /редактирование пользователя/i })).toBeInTheDocument();
  });
});
