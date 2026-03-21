import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { LoginPage } from './LoginPage';

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({
    isAuthenticated: false,
  }),
}));

describe('LoginPage', () => {
  it('renders LoginForm when not authenticated', () => {
    render(
      <MemoryRouter>
        <LoginPage />
      </MemoryRouter>
    );
    expect(screen.getByPlaceholderText(/электронная почта/i)).toBeInTheDocument();
  });

});
