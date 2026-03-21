import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Breadcrumbs } from './Breadcrumbs';
import { ROUTER_BASENAME } from '@/shared/lib/routerPaths';

describe('Breadcrumbs', () => {
  it('returns null for single segment path', () => {
    const { container } = render(
      <MemoryRouter basename={ROUTER_BASENAME} initialEntries={['/admin']}>
        <Breadcrumbs />
      </MemoryRouter>
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders breadcrumbs for multi-segment path', () => {
    render(
      <MemoryRouter basename={ROUTER_BASENAME} initialEntries={['/admin/users']}>
        <Breadcrumbs />
      </MemoryRouter>
    );
    expect(screen.getByRole('navigation', { name: /breadcrumb/i })).toBeInTheDocument();
  });

  it('renders home link', () => {
    render(
      <MemoryRouter basename={ROUTER_BASENAME} initialEntries={['/admin/users']}>
        <Breadcrumbs />
      </MemoryRouter>
    );
    const homeLink = screen.getByRole('link', { name: '' });
    expect(homeLink).toHaveAttribute('href', '/admin');
  });
});
