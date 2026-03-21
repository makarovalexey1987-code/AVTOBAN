import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { WarrantyQuickActions } from './WarrantyQuickActions';
import { mockDefect } from '@/test/mocks/data';

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

describe('WarrantyQuickActions', () => {
  it('returns null when defect is not warranty case', () => {
    const defect = { ...mockDefect, isWarrantyCase: false };
    const { container } = render(
      <MemoryRouter>
        <WarrantyQuickActions defect={defect} />
      </MemoryRouter>
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders accept and dispute buttons for assigned warranty defect', () => {
    const defect = { ...mockDefect, status: 'assigned' as const, isWarrantyCase: true };
    render(
      <MemoryRouter>
        <WarrantyQuickActions defect={defect} />
      </MemoryRouter>
    );
    expect(screen.getByRole('button', { name: /принять/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /оспорить/i })).toBeInTheDocument();
  });

  it('renders submit resolution button for in_progress warranty defect', () => {
    const defect = { ...mockDefect, status: 'in_progress' as const, isWarrantyCase: true };
    render(
      <MemoryRouter>
        <WarrantyQuickActions defect={defect} />
      </MemoryRouter>
    );
    expect(screen.getByRole('button', { name: /подтвердить устранение/i })).toBeInTheDocument();
  });

  it('returns null for resolved warranty defect', () => {
    const defect = { ...mockDefect, status: 'resolved' as const, isWarrantyCase: true };
    const { container } = render(
      <MemoryRouter>
        <WarrantyQuickActions defect={defect} />
      </MemoryRouter>
    );
    expect(container.firstChild).toBeNull();
  });
});
