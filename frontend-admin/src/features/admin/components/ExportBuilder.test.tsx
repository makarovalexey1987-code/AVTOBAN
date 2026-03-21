import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ExportBuilder } from './ExportBuilder';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getExportJobs: vi.fn().mockResolvedValue({ results: [], count: 0 }),
  };
});

describe('ExportBuilder', () => {
  it('renders export form', async () => {
    renderWithProviders(<ExportBuilder />);
    await waitFor(() => {
      const elements = screen.getAllByText('Создать экспорт');
      expect(elements.length).toBeGreaterThan(0);
      expect(elements[0]).toBeInTheDocument();
    });
  });
});
