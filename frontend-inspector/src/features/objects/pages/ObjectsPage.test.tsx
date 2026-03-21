import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ObjectsPage } from './ObjectsPage';
import { mockObject } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useObjects: () => ({
    data: { items: [mockObject], total: 1, total_pages: 1 },
    isLoading: false,
  }),
  useObjectTypes: () => ({ data: [{ id: 1, name: 'Здание' }] }),
}));

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

vi.mock('@/shared/hooks', () => ({
  useDebounce: (v: string) => v,
}));

describe('ObjectsPage', () => {
  it('renders title and create button', () => {
    renderWithProviders(<ObjectsPage />, { initialEntries: ['/objects'] });
    expect(screen.getByText('Объекты')).toBeInTheDocument();
    expect(screen.getByText('Создать объект')).toBeInTheDocument();
  });

  it('renders object list', () => {
    renderWithProviders(<ObjectsPage />, { initialEntries: ['/objects'] });
    expect(screen.getByText('Объект А')).toBeInTheDocument();
  });
});
