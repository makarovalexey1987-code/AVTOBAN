import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { Breadcrumbs } from './Breadcrumbs';

describe('Breadcrumbs', () => {
  it('returns null when on dashboard only', () => {
    const { container } = renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/dashboard'],
    });
    expect(container.querySelector('nav')).toBeNull();
  });

  it('returns null when single segment (defects, inspections)', () => {
    const { container } = renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects'],
    });
    expect(container.querySelector('nav')).toBeNull();
  });

  it('renders breadcrumbs for defects/new route', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects/new'],
    });
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Создание')).toBeInTheDocument();
  });

  it('renders breadcrumbs for inspections/new route', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/inspections/new'],
    });
    expect(screen.getByText('Осмотры')).toBeInTheDocument();
    expect(screen.getByText('Создание')).toBeInTheDocument();
  });

  it('has aria-label for accessibility', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects/new'],
    });
    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument();
  });

  it('skips numeric ID segments', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects/123/edit'],
    });
    expect(screen.getByText('Дефекты')).toBeInTheDocument();
    expect(screen.getByText('Редактирование')).toBeInTheDocument();
    expect(screen.queryByText('123')).not.toBeInTheDocument();
  });

  it('renders home icon link', () => {
    renderWithProviders(<Breadcrumbs />, {
      initialEntries: ['/defects/new'],
    });
    const homeLink = screen.getByRole('link', { name: '' });
    expect(homeLink).toHaveAttribute('href', '/dashboard');
  });
});
