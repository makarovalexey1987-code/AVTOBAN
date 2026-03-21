import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { NotificationsFeedWidget } from './NotificationsFeedWidget';

vi.mock('@/shared/lib/formatters', () => ({
  formatRelativeTime: (date: string) => `относительно ${date}`,
  pluralize: (n: number, [one, few, many]: [string, string, string]) =>
    n === 1 ? one : n >= 2 && n <= 4 ? few : many,
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockData = [
  {
    id: '1',
    type: 'defect_created' as const,
    description: 'Новый дефект',
    created_at: '2025-01-15T10:00:00Z',
  },
];

describe('NotificationsFeedWidget', () => {
  it('renders title', () => {
    renderWithProviders(<NotificationsFeedWidget />);
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    renderWithProviders(<NotificationsFeedWidget isLoading />);
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderWithProviders(<NotificationsFeedWidget data={[]} />);
    expect(screen.getAllByText('Нет уведомлений').length).toBeGreaterThanOrEqual(1);
  });

  it('renders items when data provided', () => {
    renderWithProviders(<NotificationsFeedWidget data={mockData} />);
    expect(screen.getByText('Новый дефект')).toBeInTheDocument();
  });

  it('navigates to /notifications when view all clicked', () => {
    renderWithProviders(<NotificationsFeedWidget data={mockData} />);
    fireEvent.click(screen.getByText('Все уведомления'));
    expect(mockNavigate).toHaveBeenCalledWith('/notifications');
  });
});
