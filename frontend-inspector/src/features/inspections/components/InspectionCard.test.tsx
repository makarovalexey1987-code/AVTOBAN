import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { InspectionCard } from './InspectionCard';

const mockInspection = {
  id: 1,
  code: 'INS-001',
  object: { id: 1, name: 'Объект А', address: 'Адрес 1' },
  status: { id: 1, name: 'Запланирован', code: 'PLANNED', color: '#3B82F6' },
  title: 'Осмотр объекта',
  planned_date: '2025-12-15',
  planned_time: '10:00',
  location: 'Место проведения',
  created_by: { id: 1, email: 'test@test.com', first_name: 'Test', last_name: 'User' },
  participants: [
    {
      id: 1,
      role: 'INSPECTOR' as const,
      confirmation_status: 'CONFIRMED' as const,
      invited_at: '2025-01-01T00:00:00Z',
    },
    {
      id: 2,
      role: 'CONTRACTOR_REP' as const,
      confirmation_status: 'PENDING' as const,
      invited_at: '2025-01-01T00:00:00Z',
    },
  ],
  defects: [],
  media: [],
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('InspectionCard', () => {
  it('renders inspection title and code', () => {
    render(
      <MemoryRouter>
        <InspectionCard inspection={mockInspection} />
      </MemoryRouter>
    );
    expect(screen.getByText('Осмотр объекта')).toBeInTheDocument();
    expect(screen.getByText('INS-001')).toBeInTheDocument();
  });

  it('renders object name', () => {
    render(
      <MemoryRouter>
        <InspectionCard inspection={mockInspection} />
      </MemoryRouter>
    );
    expect(screen.getByText('Объект А')).toBeInTheDocument();
  });

  it('renders status badge', () => {
    render(
      <MemoryRouter>
        <InspectionCard inspection={mockInspection} />
      </MemoryRouter>
    );
    expect(screen.getByText('Запланирован')).toBeInTheDocument();
  });

  it('renders in compact mode', () => {
    render(
      <MemoryRouter>
        <InspectionCard inspection={mockInspection} compact />
      </MemoryRouter>
    );
    expect(screen.getByText('Осмотр объекта')).toBeInTheDocument();
    expect(screen.getByText('INS-001')).toBeInTheDocument();
  });
});
