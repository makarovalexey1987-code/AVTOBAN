import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Breadcrumbs } from './Breadcrumbs';

describe('Breadcrumbs', () => {
  it('returns null when on dashboard only', () => {
    const { container } = renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/dashboard'],
    });
    expect(container.querySelector('nav')).toBeNull();
  });

  it('returns null when single segment (objects, defects)', () => {
    const { container } = renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/objects'],
    });
    expect(container.querySelector('nav')).toBeNull();
  });

  it('renders breadcrumbs for nested route', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects/new'],
    });
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Создание')).toBeInTheDocument();
  });

  it('has aria-label for accessibility', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects/new'],
    });
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });
});
