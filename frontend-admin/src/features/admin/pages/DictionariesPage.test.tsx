import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DictionariesPage } from './DictionariesPage';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getDictionary: vi.fn().mockResolvedValue([]),
    getStatusTransitions: vi.fn().mockResolvedValue([]),
  };
});

describe('DictionariesPage', () => {
  it('renders dictionaries page', async () => {
    renderWithProviders(<DictionariesPage />, { initialEntries: ['/admin/dictionaries'] });
    await waitFor(() => {
      expect(screen.getByRole('heading', { name: 'Справочники' })).toBeInTheDocument();
    });
  });
});
