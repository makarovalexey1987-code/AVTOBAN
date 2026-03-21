import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders title and description', () => {
    render(
      <EmptyState
        icon={<span data-testid="icon">Icon</span>}
        title="Пусто"
        description="Нет данных"
      />
    );
    expect(screen.getByText('Пусто')).toBeInTheDocument();
    expect(screen.getByText('Нет данных')).toBeInTheDocument();
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(
      <EmptyState
        icon={<span>I</span>}
        title="Пусто"
        description="Описание"
        action={<button>Действие</button>}
      />
    );
    expect(screen.getByText('Действие')).toBeInTheDocument();
  });
});
