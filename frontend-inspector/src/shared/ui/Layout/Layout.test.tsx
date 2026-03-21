import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Layout } from './Layout';

vi.mock('@/shared/hooks/useAuth', () => ({
  useAuth: () => ({
    user: { fullName: 'Test', email: 'test@test.com' },
    logout: vi.fn(),
  }),
}));

vi.mock('@/features/notifications', () => ({
  NotificationBell: () => <div>Bell</div>,
}));

describe('Layout', () => {
  it('renders header and main content area', () => {
    renderWithProviders(
      <Layout />,
      {
        initialEntries: ['/dashboard'],
      }
    );
    expect(screen.getAllByAltText('АВТОБАН').length).toBeGreaterThanOrEqual(1);
  });
});
