import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DeadlinesPage } from './DeadlinesPage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getDeadlineConfigs: vi.fn().mockResolvedValue([]),
  };
});

describe('DeadlinesPage', () => {
  it('renders deadlines page', async () => {
    renderWithProviders(<DeadlinesPage />, { initialEntries: ['/admin/deadlines'] });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Настройка сроков' })).toBeInTheDocument();
    });
  });
});
