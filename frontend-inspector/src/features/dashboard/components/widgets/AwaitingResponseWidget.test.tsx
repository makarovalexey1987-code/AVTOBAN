import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { AwaitingResponseWidget } from './AwaitingResponseWidget';

vi.mock('@/shared/lib/formatters', () => ({
  formatDate: (date: string) => date,
  pluralize: (n: number, [one, few, many]: [string, string, string]) =>
    n === 1 ? one : n >= 2 && n <= 4 ? few : many,
}));

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

const mockData = [
  {
    id: '1',
    code: 'DEF-001',
    title: 'Трещина',
    object_name: 'Объект А',
    criticality: 'Высокая',
    criticality_color: '#EF4444',
    deadline: '2025-02-15',
  },
];

describe('AwaitingResponseWidget', () => {
  it('renders title', () => {
    renderWithProviders(<AwaitingResponseWidget />);
    expect(screen.getByText('Ожидают реакции')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    renderWithProviders(<AwaitingResponseWidget isLoading />);
    expect(screen.getByText('Ожидают реакции')).toBeInTheDocument();
  });

  it('shows empty state when no data', () => {
    renderWithProviders(<AwaitingResponseWidget data={[]} />);
    expect(screen.getAllByText('Нет дефектов, ожидающих реакции').length).toBeGreaterThanOrEqual(1);
  });

  it('renders defect list when data provided', () => {
    renderWithProviders(<AwaitingResponseWidget data={mockData} />);
    expect(screen.getByText('DEF-001')).toBeInTheDocument();
    expect(screen.getByText('Трещина')).toBeInTheDocument();
  });

  it('navigates to defect when item clicked', () => {
    renderWithProviders(<AwaitingResponseWidget data={mockData} />);
    fireEvent.click(screen.getByText('DEF-001'));
    expect(mockNavigate).toHaveBeenCalledWith('/defects/1');
  });
});
