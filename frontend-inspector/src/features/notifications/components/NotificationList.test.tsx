import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { NotificationList } from './NotificationList';

vi.mock('../hooks', () => ({
  useNotifications: () => ({
    data: {
      pages: [
        {
          results: [
            {
              id: 1,
              subject: 'Новый дефект',
              body: 'Создан дефект DEF-001',
              is_read: false,
              created_at: '2025-01-15T10:00:00Z',
              type: 'DEFECT_CREATED',
            },
          ],
        },
      ],
    },
    isLoading: false,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: vi.fn(),
  }),
  useMarkAllAsRead: () => ({ mutate: vi.fn() }),
  useMarkAsRead: () => ({ mutate: vi.fn() }),
}));

describe('NotificationList', () => {
  it('renders filters button', () => {
    renderWithProviders(<NotificationList />);
    expect(screen.getByText('Фильтры')).toBeInTheDocument();
  });

  it('renders notification when data provided', () => {
    renderWithProviders(<NotificationList />);
    expect(screen.getByText('Новый дефект')).toBeInTheDocument();
  });

  it('renders notification body', () => {
    renderWithProviders(<NotificationList />);
    expect(screen.getByText('Создан дефект DEF-001')).toBeInTheDocument();
  });
});
