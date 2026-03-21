import { describe, it, expect, vi } from 'vitest';
import { screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Header } from './Header';

const mockUser = {
  id: 1,
  email: 'contractor@test.com',
  fullName: 'Тестовый Подрядчик',
  role: { id: 2, name: 'Подрядчик', code: 'CONTRACTOR' },
};

vi.mock('@/shared/hooks/useAuth', () => ({
  useAuth: () => ({
    user: mockUser,
    logout: vi.fn().mockResolvedValue(undefined),
  }),
}));

describe('Header', () => {
  it('renders logo and user name', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />);
    expect(screen.getByAltText('АВТОБАН')).toBeInTheDocument();
    expect(screen.getByText('Тестовый Подрядчик')).toBeInTheDocument();
  });

  it('calls onMenuClick when menu button clicked', () => {
    const onMenuClick = vi.fn();
    renderWithProviders(<Header onMenuClick={onMenuClick} />, {
      initialEntries: ['/dashboard'],
    });
    fireEvent.click(screen.getByLabelText('Открыть меню'));
    expect(onMenuClick).toHaveBeenCalled();
  });

  it('shows profile dropdown when profile clicked', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />);
    const profileButton = screen.getByText('Тестовый Подрядчик').closest('button');
    if (profileButton) fireEvent.click(profileButton);
    expect(screen.getByText('Выйти')).toBeInTheDocument();
  });

  it('displays user email in dropdown', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />);
    const profileButton = screen.getByText('Тестовый Подрядчик').closest('button');
    if (profileButton) fireEvent.click(profileButton);
    expect(screen.getByText('contractor@test.com')).toBeInTheDocument();
  });

  it('renders notification link', () => {
    renderWithProviders(<Header onMenuClick={vi.fn()} />);
    expect(screen.getByLabelText('Уведомления')).toBeInTheDocument();
  });
});
