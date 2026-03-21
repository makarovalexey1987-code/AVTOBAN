import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ExportPage } from './ExportPage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getExportJobs: vi.fn().mockResolvedValue({ results: [], count: 0 }),
  };
});

describe('ExportPage', () => {
  it('renders export page', async () => {
    renderWithProviders(<ExportPage />, { initialEntries: ['/admin/export'] });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Экспорт данных' })).toBeInTheDocument();
    });
  });
});
