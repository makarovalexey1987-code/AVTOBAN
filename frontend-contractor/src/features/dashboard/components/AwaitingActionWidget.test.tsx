import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AwaitingActionWidget } from './AwaitingActionWidget';
import { mockDefect } from '@/test/mocks/data';

describe('AwaitingActionWidget', () => {
  it('renders title', () => {
    render(
      <MemoryRouter>
        <AwaitingActionWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('Ожидают действия')).toBeInTheDocument();
  });

  it('renders link to defects', () => {
    render(
      <MemoryRouter>
        <AwaitingActionWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('Смотреть все')).toHaveAttribute('href', '/defects?status=assigned');
  });

  it('shows empty state when no defects', () => {
    render(
      <MemoryRouter>
        <AwaitingActionWidget defects={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Нет дефектов, ожидающих действия')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <MemoryRouter>
        <AwaitingActionWidget isLoading />
      </MemoryRouter>
    );
    expect(screen.getByText('Ожидают действия')).toBeInTheDocument();
  });

  it('renders defects when provided', () => {
    render(
      <MemoryRouter>
        <AwaitingActionWidget defects={[mockDefect]} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
    expect(screen.getByText(mockDefect.object.name)).toBeInTheDocument();
  });
});
