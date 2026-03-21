import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { SettingsPage } from './SettingsPage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getSystemSettings: vi.fn().mockResolvedValue([]),
  };
});

describe('SettingsPage', () => {
  it('renders settings page', async () => {
    renderWithProviders(<SettingsPage />, { initialEntries: ['/admin/settings'] });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Системные настройки' })).toBeInTheDocument();
    });
  });
});
