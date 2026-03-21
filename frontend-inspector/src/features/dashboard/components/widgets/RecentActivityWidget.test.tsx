import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { RecentActivityWidget } from './RecentActivityWidget';

vi.mock('@/shared/lib/formatters', () => ({
  formatRelativeTime: (date: string) => `относительно ${date}`,
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockActivity = [
  {
    id: '1',
    type: 'defect_created' as const,
    description: 'Создан дефект DEF-001',
    created_at: '2025-01-15T10:00:00Z',
  },
];

describe('RecentActivityWidget', () => {
  it('renders title', () => {
    renderWithProviders(<RecentActivityWidget />);
    expect(screen.getByText('Последняя активность')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    renderWithProviders(<RecentActivityWidget isLoading />);
    expect(screen.getByText('Последняя активность')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderWithProviders(<RecentActivityWidget data={[]} />);
    expect(screen.getByText('Нет активности')).toBeInTheDocument();
  });

  it('renders activity items when data provided', () => {
    renderWithProviders(<RecentActivityWidget data={mockActivity} />);
    expect(screen.getByText('Создан дефект DEF-001')).toBeInTheDocument();
  });

  it('navigates to /activity when view all clicked', () => {
    renderWithProviders(<RecentActivityWidget data={mockActivity} />);
    fireEvent.click(screen.getByText('Вся активность'));
    expect(mockNavigate).toHaveBeenCalledWith('/activity');
  });
});
