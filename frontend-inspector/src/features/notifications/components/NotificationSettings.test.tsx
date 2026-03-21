import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { NotificationSettings } from './NotificationSettings';

const mockMutate = vi.fn();
vi.mock('../hooks', () => ({
  useNotificationSettings: () => ({
    data: {
      email_enabled: true,
      in_app_enabled: true,
      email_digest: 'INSTANT',
    },
    isLoading: false,
  }),
  useUpdateSettings: () => ({ mutate: mockMutate }),
}));

describe('NotificationSettings', () => {
  it('renders channels title', () => {
    renderWithProviders(<NotificationSettings />);
    expect(screen.getByText('Каналы уведомлений')).toBeInTheDocument();
  });

  it('renders email checkbox', () => {
    renderWithProviders(<NotificationSettings />);
    expect(screen.getByText('Email-уведомления')).toBeInTheDocument();
  });

  it('has save button', () => {
    renderWithProviders(<NotificationSettings />);
    expect(screen.getByRole('button', { name: /сохранить настройки/i })).toBeInTheDocument();
  });

  it('calls mutate when save clicked', () => {
    renderWithProviders(<NotificationSettings />);
    fireEvent.click(screen.getByRole('button', { name: /сохранить настройки/i }));
    expect(mockMutate).toHaveBeenCalled();
  });
});
