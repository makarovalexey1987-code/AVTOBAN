import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Spinner, FullPageSpinner } from './Spinner';

describe('Spinner', () => {
  it('renders with default size', () => {
    render(<Spinner />);
    expect(screen.getByRole('status', { name: 'Загрузка' })).toBeInTheDocument();
  });

  it('renders with size variants', () => {
    const { rerender } = render(<Spinner size="sm" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    rerender(<Spinner size="lg" />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });
});

describe('FullPageSpinner', () => {
  it('renders spinner', () => {
    render(<FullPageSpinner />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('renders message when provided', () => {
    render(<FullPageSpinner message="Загрузка данных..." />);
    expect(screen.getByText('Загрузка данных...')).toBeInTheDocument();
  });
});
