import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { ObjectList } from './ObjectList';
import { mockObject } from '@/test/mocks/data';

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

const mockData = {
  items: [mockObject],
  total: 1,
  total_pages: 1,
};

describe('ObjectList', () => {
  it('renders table with object data', () => {
    renderWithProviders(
      <ObjectList data={mockData} isLoading={false} page={1} onPageChange={vi.fn()} />
    );
    expect(screen.getByText('Объект А')).toBeInTheDocument();
    expect(screen.getByText('ул. Тестовая, 1')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    const { container } = renderWithProviders(
      <ObjectList data={undefined} isLoading onPageChange={vi.fn()} />
    );
    expect(container.querySelector('.animate-pulse')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderWithProviders(
      <ObjectList data={{ items: [], total: 0, total_pages: 0 }} isLoading={false} page={1} onPageChange={vi.fn()} />
    );
    expect(screen.getByText('Объекты не найдены')).toBeInTheDocument();
  });
});
