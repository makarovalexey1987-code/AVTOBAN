import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders title', () => {
    render(<EmptyState title="No data" />);
    expect(screen.getByText('No data')).toBeInTheDocument();
  });

  it('renders description when provided', () => {
    render(
      <EmptyState title="Empty" description="Add items to get started" />
    );
    expect(screen.getByText('Add items to get started')).toBeInTheDocument();
  });

  it('renders action when provided', () => {
    render(
      <EmptyState
        title="Empty"
        action={<button type="button">Add item</button>}
      />
    );
    expect(screen.getByRole('button', { name: /add item/i })).toBeInTheDocument();
  });

  it('renders icon when provided', () => {
    const Icon = () => <span data-testid="icon">Icon</span>;
    render(<EmptyState title="Empty" icon={<Icon />} />);
    expect(screen.getByTestId('icon')).toBeInTheDocument();
  });

  it('renders only title when minimal props', () => {
    render(<EmptyState title="Minimal" />);
    expect(screen.getByText('Minimal')).toBeInTheDocument();
    expect(screen.queryByText('description')).not.toBeInTheDocument();
  });
});
