import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { PageLayout } from './PageLayout';

describe('PageLayout', () => {
  it('renders children', () => {
    render(
      <MemoryRouter>
        <PageLayout>
          <p>Контент страницы</p>
        </PageLayout>
      </MemoryRouter>
    );
    expect(screen.getByText('Контент страницы')).toBeInTheDocument();
  });

  it('renders title when provided', () => {
    render(
      <MemoryRouter>
        <PageLayout title="Заголовок страницы">
          <p>Контент</p>
        </PageLayout>
      </MemoryRouter>
    );
    expect(screen.getByText('Заголовок страницы')).toBeInTheDocument();
  });

  it('renders breadcrumbs when provided', () => {
    render(
      <MemoryRouter>
        <PageLayout
          breadcrumbs={[
            { label: 'Главная', href: '/' },
            { label: 'Текущая' },
          ]}
        >
          <p>Контент</p>
        </PageLayout>
      </MemoryRouter>
    );
    expect(screen.getByText('Главная')).toBeInTheDocument();
    expect(screen.getByText('Текущая')).toBeInTheDocument();
  });
});
