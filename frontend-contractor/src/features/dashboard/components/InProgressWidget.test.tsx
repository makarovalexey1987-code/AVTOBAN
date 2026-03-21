import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { InProgressWidget } from './InProgressWidget';
import { mockDefectInProgress } from '@/test/mocks/data';

describe('InProgressWidget', () => {
  it('renders title', () => {
    render(
      <MemoryRouter>
        <InProgressWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('В работе')).toBeInTheDocument();
  });

  it('renders link to defects', () => {
    render(
      <MemoryRouter>
        <InProgressWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('Смотреть все')).toHaveAttribute('href', '/defects?status=in_progress');
  });

  it('shows empty state when no defects', () => {
    render(
      <MemoryRouter>
        <InProgressWidget defects={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Нет дефектов в работе')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <MemoryRouter>
        <InProgressWidget isLoading />
      </MemoryRouter>
    );
    expect(screen.getByText('В работе')).toBeInTheDocument();
  });

  it('renders defects when provided', () => {
    render(
      <MemoryRouter>
        <InProgressWidget defects={[mockDefectInProgress]} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefectInProgress.title)).toBeInTheDocument();
    expect(screen.getByText(mockDefectInProgress.object.name)).toBeInTheDocument();
  });
});
