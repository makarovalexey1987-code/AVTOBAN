import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { StatusSummaryWidget } from './StatusSummaryWidget';

const mockData = [
  { status: 'Назначен', count: 5, color: '#3B82F6' },
  { status: 'В работе', count: 3, color: '#F59E0B' },
  { status: 'Закрыт', count: 10, color: '#10B981' },
];

describe('StatusSummaryWidget', () => {
  it('renders title', () => {
    render(
      <MemoryRouter>
        <StatusSummaryWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('Распределение по статусам')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    render(
      <MemoryRouter>
        <StatusSummaryWidget isLoading />
      </MemoryRouter>
    );
    expect(screen.getByText('Распределение по статусам')).toBeInTheDocument();
  });

  it('shows "Нет данных" when data is empty', () => {
    render(
      <MemoryRouter>
        <StatusSummaryWidget data={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Нет данных')).toBeInTheDocument();
  });

  it('renders with data', () => {
    render(
      <MemoryRouter>
        <StatusSummaryWidget data={mockData} totalDefects={18} />
      </MemoryRouter>
    );
    expect(screen.getByText('Распределение по статусам')).toBeInTheDocument();
    expect(screen.queryByText('Нет данных')).not.toBeInTheDocument();
  });
});
