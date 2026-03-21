import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { NotificationCard } from './NotificationCard';
import type { Notification } from '../types';

vi.mock('../hooks', () => ({
  useMarkAsRead: () => ({
    mutate: vi.fn(),
    isPending: false,
  }),
}));

const mockNotification: Notification = {
  id: 1,
  subject: 'Новый дефект',
  body: 'Создан дефект DEF-001',
  channel: { id: 1, name: 'In App', code: 'IN_APP' },
  notification_type: { id: 1, code: 'DEFECT_CREATED', name: 'Дефект создан' },
  related_object_type: 'defect',
  related_object_id: 1,
  is_read: false,
  is_legally_significant: false,
  is_sent: true,
  created_at: '2025-01-15T10:00:00Z',
};

describe('NotificationCard', () => {
  it('renders subject and body', () => {
    render(
      <MemoryRouter>
        <NotificationCard notification={mockNotification} />
      </MemoryRouter>
    );
    expect(screen.getByText('Новый дефект')).toBeInTheDocument();
    expect(screen.getByText('Создан дефект DEF-001')).toBeInTheDocument();
  });

  it('renders in compact mode without body', () => {
    render(
      <MemoryRouter>
        <NotificationCard notification={mockNotification} compact />
      </MemoryRouter>
    );
    expect(screen.getByText('Новый дефект')).toBeInTheDocument();
  });

  it('calls onClick when clicked', () => {
    const onClick = vi.fn();
    render(
      <MemoryRouter>
        <NotificationCard notification={mockNotification} onClick={onClick} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('shows legally significant badge when applicable', () => {
    render(
      <MemoryRouter>
        <NotificationCard
          notification={{ ...mockNotification, is_legally_significant: true }}
        />
      </MemoryRouter>
    );
    expect(screen.getByText('Юридически значимое')).toBeInTheDocument();
  });
});
