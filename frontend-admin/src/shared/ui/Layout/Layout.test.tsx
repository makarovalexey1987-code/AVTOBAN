import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './Layout';

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({
    user: { fullName: 'Админ', email: 'admin@test.com' },
    logout: vi.fn(),
  }),
}));

describe('AppLayout', () => {
  it('renders layout with outlet', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AppLayout />}>
            <Route index element={<p>Контент</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Контент')).toBeInTheDocument();
  });

  it('renders header', () => {
    render(
      <MemoryRouter initialEntries={['/admin']}>
        <Routes>
          <Route path="/admin" element={<AppLayout />}>
            <Route index element={<p>Контент</p>} />
          </Route>
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getAllByText('Avtoban Admin').length).toBeGreaterThan(0);
  });
});
