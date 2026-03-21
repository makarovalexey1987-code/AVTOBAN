import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { UserCreatePage } from './UserCreatePage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getRoles: vi.fn().mockResolvedValue([]),
  };
});

describe('UserCreatePage', () => {
  it('renders create user form', async () => {
    renderWithProviders(<UserCreatePage />, { initialEntries: ['/admin/users/new'] });
    await waitFor(() => {
      const headings = screen.getAllByRole('heading', { name: 'Создание пользователя' });
      expect(headings.length).toBeGreaterThan(0);
      expect(headings[0]).toBeInTheDocument();
    });
  });
});
