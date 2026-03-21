import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Spinner, FullPageSpinner } from './Spinner';

describe('Spinner', () => {
  it('renders with default size', () => {
    renderWithProviders(<Spinner />);
    expect(screen.getByRole('status', { name: /loading/i })).toBeInTheDocument();
  });

  it('renders with sm size', () => {
    const { container } = renderWithProviders(<Spinner size="sm" />);
    const el = container.querySelector('.h-4');
    expect(el).toBeInTheDocument();
  });

  it('renders with lg size', () => {
    const { container } = renderWithProviders(<Spinner size="lg" />);
    const el = container.querySelector('.h-12');
    expect(el).toBeInTheDocument();
  });
});

describe('FullPageSpinner', () => {
  it('renders spinner', () => {
    renderWithProviders(<FullPageSpinner />);
    expect(screen.getByRole('status', { name: /loading/i })).toBeInTheDocument();
  });

  it('renders message when provided', () => {
    renderWithProviders(<FullPageSpinner message="Загрузка..." />);
    expect(screen.getByText('Загрузка...')).toBeInTheDocument();
  });
});
