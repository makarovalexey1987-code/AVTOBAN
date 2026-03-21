import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { CollapsibleCard } from './CollapsibleCard';

describe('CollapsibleCard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders title and children', () => {
    renderWithProviders(
      <CollapsibleCard id="test-1" title="Заголовок">
        <p>Содержимое</p>
      </CollapsibleCard>
    );
    expect(screen.getByText('Заголовок')).toBeInTheDocument();
    expect(screen.getByText('Содержимое')).toBeInTheDocument();
  });

  it('toggles content when chevron clicked', () => {
    renderWithProviders(
      <CollapsibleCard id="test-2" title="Заголовок" defaultOpen>
        <p>Содержимое</p>
      </CollapsibleCard>
    );
    const toggleButton = screen.getByRole('button', { expanded: true });
    fireEvent.click(toggleButton);
    expect(screen.getByRole('button', { expanded: false })).toBeInTheDocument();
  });

  it('renders badge when provided', () => {
    renderWithProviders(
      <CollapsibleCard id="test-3" title="Заголовок" badge={5}>
        <p>Содержимое</p>
      </CollapsibleCard>
    );
    expect(screen.getByText('5')).toBeInTheDocument();
  });

  it('calls onClick when header clicked', () => {
    const onClick = vi.fn();
    renderWithProviders(
      <CollapsibleCard id="test-4" title="Заголовок" onClick={onClick}>
        <p>Содержимое</p>
      </CollapsibleCard>
    );
    fireEvent.click(screen.getByText('Заголовок'));
    expect(onClick).toHaveBeenCalled();
  });
});
