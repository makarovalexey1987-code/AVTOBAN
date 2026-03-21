import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DefectCard } from './DefectCard';
import { mockDefect } from '@/test/mocks/data';
import type { Defect } from '../types';

describe('DefectCard', () => {
  it('renders defect code and title', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect as Defect} />
      </MemoryRouter>
    );
    expect(screen.getByText('DEF-001')).toBeInTheDocument();
    expect(screen.getByText('Трещина в стене')).toBeInTheDocument();
  });

  it('renders object name', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect as Defect} />
      </MemoryRouter>
    );
    expect(screen.getByText('Объект А')).toBeInTheDocument();
  });

  it('renders status badge', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect as Defect} />
      </MemoryRouter>
    );
    expect(screen.getByText('Назначен')).toBeInTheDocument();
  });

  it('renders criticality', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect as Defect} />
      </MemoryRouter>
    );
    expect(screen.getByText('Высокая')).toBeInTheDocument();
  });

  it('renders in compact mode', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect as Defect} compact />
      </MemoryRouter>
    );
    expect(screen.getByText('DEF-001')).toBeInTheDocument();
    expect(screen.getByText('Трещина в стене')).toBeInTheDocument();
  });

  it('exposes card as keyboard-navigable control for defect detail', () => {
    render(
      <MemoryRouter>
        <DefectCard defect={mockDefect as Defect} />
      </MemoryRouter>
    );
    const cardLink = screen.getByRole('link', { name: /трещина в стене/i });
    expect(cardLink).toHaveAttribute('tabIndex', '0');
  });
});
