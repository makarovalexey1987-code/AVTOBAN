import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Header } from './Header';

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({
    user: { fullName: 'Тест Админ', email: 'admin@test.com' },
    logout: vi.fn(),
  }),
}));

describe('Header', () => {
  it('renders logo link', () => {
    render(
      <MemoryRouter>
        <Header onMenuClick={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText('Avtoban Admin')).toBeInTheDocument();
  });

  it('renders menu button', () => {
    render(
      <MemoryRouter>
        <Header onMenuClick={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByLabelText(/открыть меню/i)).toBeInTheDocument();
  });

  it('calls onMenuClick when menu button clicked', () => {
    const onMenuClick = vi.fn();
    render(
      <MemoryRouter>
        <Header onMenuClick={onMenuClick} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByLabelText(/открыть меню/i));
    expect(onMenuClick).toHaveBeenCalled();
  });

  it('shows user name', () => {
    render(
      <MemoryRouter>
        <Header onMenuClick={vi.fn()} />
      </MemoryRouter>
    );
    expect(screen.getByText('Тест Админ')).toBeInTheDocument();
  });
});
