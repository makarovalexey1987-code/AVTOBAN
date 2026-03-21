import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { AuditPage } from './AuditPage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getAuditLogs: vi.fn().mockResolvedValue({ results: [], count: 0 }),
  };
});

describe('AuditPage', () => {
  it('renders audit page', async () => {
    renderWithProviders(<AuditPage />, { initialEntries: ['/admin/audit'] });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Журнал аудита' })).toBeInTheDocument();
    });
  });
});
