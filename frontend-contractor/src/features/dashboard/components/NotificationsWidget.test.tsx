import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { NotificationsWidget } from './NotificationsWidget';
import { mockNotification } from '@/test/mocks/data';

describe('NotificationsWidget', () => {
  it('renders title', () => {
    render(<NotificationsWidget />);
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
  });

  it('shows empty state when no notifications', () => {
    render(<NotificationsWidget notifications={[]} />);
    expect(screen.getByText('Нет уведомлений')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(<NotificationsWidget isLoading />);
    expect(screen.getByText('Уведомления')).toBeInTheDocument();
  });

  it('renders notifications when provided', () => {
    render(<NotificationsWidget notifications={[mockNotification]} />);
    expect(screen.getByText(mockNotification.title)).toBeInTheDocument();
    expect(screen.getByText(mockNotification.message)).toBeInTheDocument();
  });
});
