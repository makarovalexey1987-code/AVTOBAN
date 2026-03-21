import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { InspectionsPage } from './InspectionsPage';
import { mockInspection } from '@/test/mocks/data';

vi.mock('../hooks', () => ({
  useInspections: () => ({
    data: {
      pages: [{ results: [mockInspection], next_cursor: null, count: 1 }],
    },
    isLoading: false,
    isFetchingNextPage: false,
    hasNextPage: false,
    fetchNextPage: vi.fn(),
    isError: false,
    error: null,
  }),
  useInspectionStatuses: () => ({ data: [] }),
}));

describe('InspectionsPage', () => {
  it('renders InspectionList', () => {
    renderWithProviders(<InspectionsPage />, { initialEntries: ['/inspections'] });
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
  });

  it('renders legend for row indicators', () => {
    renderWithProviders(<InspectionsPage />, { initialEntries: ['/inspections'] });
    expect(screen.getByRole('button', { name: /условные обозначения/i })).toBeInTheDocument();
    expect(screen.getByText('Сегодня')).toBeInTheDocument();
    expect(screen.getByText('Дата прошла, осмотр не завершён')).toBeInTheDocument();
  });
});
