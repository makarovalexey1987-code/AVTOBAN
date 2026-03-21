import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DictionaryEditor } from './DictionaryEditor';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getDictionary: vi.fn().mockResolvedValue([
      { id: 1, name: 'Категория 1', code: 'cat1', is_active: true },
    ]),
  };
});

describe('DictionaryEditor', () => {
  it('renders title and loads items', async () => {
    renderWithProviders(
      <DictionaryEditor type="defect-categories" title="Категории дефектов" />
    );
    await waitFor(() => {
      expect(screen.getByText('Категории дефектов')).toBeInTheDocument();
      expect(screen.getByText('Категория 1')).toBeInTheDocument();
    });
  });
});
