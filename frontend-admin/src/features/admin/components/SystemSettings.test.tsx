import { describe, it, expect, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { SystemSettings } from './SystemSettings';

vi.mock('@/features/admin/api', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/features/admin/api')>();
  return {
    ...actual,
    getSystemSettings: vi.fn().mockResolvedValue([
      { key: 'setting1', value: 'val1', description: 'Desc 1', is_editable: true },
    ]),
  };
});

describe('SystemSettings', () => {
  it('renders and loads settings', async () => {
    renderWithProviders(<SystemSettings />);
    await waitFor(() => {
      const elements = screen.getAllByText('setting1');
      expect(elements.length).toBeGreaterThan(0);
      expect(elements[0]).toBeInTheDocument();
    });
  });
});
