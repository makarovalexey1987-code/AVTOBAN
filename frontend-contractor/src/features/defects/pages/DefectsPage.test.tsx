import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DefectsPage } from './DefectsPage';
import { mockDefect } from '@/test/mocks/data';

vi.mock('../hooks/useMyDefects', () => ({
  useMyDefects: () => ({
    data: { items: [mockDefect] },
    isLoading: false,
  }),
}));

vi.mock('../hooks/useDefectActions', () => ({
  useDefectActions: () => ({
    accept: vi.fn(),
    isAccepting: false,
    dispute: vi.fn(),
    isDisputing: false,
  }),
}));

vi.mock('@/shared/hooks/useMediaQuery', () => ({ useIsMobile: () => false }));
vi.mock('@/shared/hooks/useTheme', () => ({ useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }) }));
vi.mock('@/shared/hooks/usePullToRefresh', () => ({
  usePullToRefresh: () => ({ isRefreshing: false, pullDistance: 0, handlers: {} }),
}));

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({ logout: vi.fn() }),
}));

describe('DefectsPage', () => {
  it('renders page shell with search and defect actions on list tiles', () => {
    render(
      <MemoryRouter>
        <DefectsPage />
      </MemoryRouter>
    );
    expect(screen.getByPlaceholderText('Поиск по коду, названию, объекту...')).toBeInTheDocument();
    expect(screen.getByTestId('defect-accept-tile')).toBeInTheDocument();
    expect(screen.getByTestId('defect-dispute-tile')).toBeInTheDocument();
  });

  it('renders status filters', () => {
    render(
      <MemoryRouter>
        <DefectsPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Все')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Требуют реакции' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'В работе' })).toBeInTheDocument();
  });

  it('renders defect list', () => {
    render(
      <MemoryRouter>
        <DefectsPage />
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
  });
});
