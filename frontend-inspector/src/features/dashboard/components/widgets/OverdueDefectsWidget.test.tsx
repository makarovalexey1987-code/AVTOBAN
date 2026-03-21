import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { OverdueDefectsWidget } from './OverdueDefectsWidget';

const mockData = [
  {
    id: 1,
    code: 'DEF-001',
    title: 'Трещина в стене',
    object_name: 'Объект А',
    criticality: 'Высокая',
    criticality_color: '#EF4444',
    days_overdue: 3,
  },
];

describe('OverdueDefectsWidget', () => {
  it('renders title', () => {
    render(
      <MemoryRouter>
        <OverdueDefectsWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('Просроченные дефекты')).toBeInTheDocument();
  });

  it('shows skeleton when loading', () => {
    render(
      <MemoryRouter>
        <OverdueDefectsWidget isLoading />
      </MemoryRouter>
    );
    expect(screen.getByText('Просроченные дефекты')).toBeInTheDocument();
  });

  it('shows "Нет просроченных дефектов" when data is empty', () => {
    render(
      <MemoryRouter>
        <OverdueDefectsWidget data={[]} />
      </MemoryRouter>
    );
    expect(screen.getAllByText('Нет просроченных дефектов').length).toBeGreaterThanOrEqual(1);
  });

  it('renders defect list when data provided', () => {
    render(
      <MemoryRouter>
        <OverdueDefectsWidget data={mockData} />
      </MemoryRouter>
    );
    expect(screen.getByText('DEF-001')).toBeInTheDocument();
    expect(screen.getByText('Трещина в стене')).toBeInTheDocument();
    expect(screen.getByText('Объект А')).toBeInTheDocument();
  });

  it('shows "Показать все" when data exists', () => {
    render(
      <MemoryRouter>
        <OverdueDefectsWidget data={mockData} />
      </MemoryRouter>
    );
    expect(screen.getByText('Показать все')).toBeInTheDocument();
  });
});
