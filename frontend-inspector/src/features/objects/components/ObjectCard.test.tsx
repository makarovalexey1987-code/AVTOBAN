import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { ObjectCard } from './ObjectCard';

const mockNavigate = vi.fn();
vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual<typeof import('react-router-dom')>('react-router-dom');
  return { ...actual, useNavigate: () => mockNavigate };
});
import type { InspectionObject } from '../types';

const mockObject: InspectionObject = {
  id: 1,
  name: 'Объект А',
  code: 'OBJ-001',
  object_type: { id: 1, name: 'Жилой дом', description: '' },
  address: 'ул. Примерная, 1',
  is_active: true,
  created_at: '2025-01-01T00:00:00Z',
  updated_at: '2025-01-01T00:00:00Z',
};

describe('ObjectCard', () => {
  beforeEach(() => {
    mockNavigate.mockClear();
  });

  it('renders object name and code', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={mockObject} />
      </MemoryRouter>
    );
    expect(screen.getByText('Объект А')).toBeInTheDocument();
    expect(screen.getByText('OBJ-001')).toBeInTheDocument();
  });

  it('renders active badge for active object', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={mockObject} />
      </MemoryRouter>
    );
    expect(screen.getByText('Активен')).toBeInTheDocument();
  });

  it('renders archive badge for inactive object', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={{ ...mockObject, is_active: false }} />
      </MemoryRouter>
    );
    expect(screen.getByText('Архив')).toBeInTheDocument();
  });

  it('renders object type', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={mockObject} />
      </MemoryRouter>
    );
    expect(screen.getByText('Жилой дом')).toBeInTheDocument();
  });

  it('renders address', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={mockObject} />
      </MemoryRouter>
    );
    expect(screen.getByText(/ул. Примерная, 1/)).toBeInTheDocument();
  });

  it('links to object detail page', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={mockObject} />
      </MemoryRouter>
    );
    const link = screen.getByRole('link', { name: /объект а/i });
    expect(link).toHaveAttribute('href', '/objects/1');
  });

  it('has create defect button that navigates to defects/new with object id', () => {
    render(
      <MemoryRouter>
        <ObjectCard object={mockObject} />
      </MemoryRouter>
    );
    const createBtn = screen.getByRole('button', { name: /создать дефект/i });
    fireEvent.click(createBtn);
    expect(mockNavigate).toHaveBeenCalledWith('/defects/new?object=1');
  });
});
