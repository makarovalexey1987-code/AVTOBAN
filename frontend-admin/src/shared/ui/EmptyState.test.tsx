import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState';
import { Button } from './Button';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="Нет данных" />);
    expect(screen.getByText('Нет данных')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(
      <EmptyState title="Заголовок" description="Описание" />
    );
    expect(screen.getByText('Описание')).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(
      <EmptyState
        title="Заголовок"
        action={<Button>Действие</Button>}
      />
    );
    expect(screen.getByRole('button', { name: /действие/i })).toBeInTheDocument();
  });

  it('renders icon when provided', () => {
    render(
      <EmptyState title="Заголовок" icon={<span data-testid="icon">Icon</span>} />
    );
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });
});
