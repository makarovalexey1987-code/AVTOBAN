import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ImportPage } from './ImportPage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getImportJobs: vi.fn().mockResolvedValue({ results: [], count: 0 }),
  };
});

describe('ImportPage', () => {
  it('renders import page', async () => {
    renderWithProviders(<ImportPage />, { initialEntries: ['/admin/import'] });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Импорт данных' })).toBeInTheDocument();
    });
  });
});
