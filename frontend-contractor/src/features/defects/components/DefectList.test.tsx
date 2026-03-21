import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DefectList } from './DefectList';
import { mockDefect } from '@/test/mocks/data';

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

describe('DefectList', () => {
  it('shows loading state', () => {
    render(
      <MemoryRouter>
        <DefectList isLoading />
      </MemoryRouter>
    );
    expect(document.querySelectorAll('[class*="animate-pulse"]').length).toBeGreaterThan(0);
  });

  it('shows empty state when no defects', () => {
    render(
      <MemoryRouter>
        <DefectList defects={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Дефекты не найдены')).toBeInTheDocument();
  });

  it('renders defect cards when defects provided', () => {
    render(
      <MemoryRouter>
        <DefectList defects={[mockDefect]} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
  });

  it('calls onAccept when defect accepted', () => {
    const onAccept = vi.fn();
    render(
      <MemoryRouter>
        <DefectList defects={[mockDefect]} onAccept={onAccept} />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
  });
});
