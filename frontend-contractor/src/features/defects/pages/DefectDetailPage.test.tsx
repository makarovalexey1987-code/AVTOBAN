import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { DefectDetailPage } from './DefectDetailPage';
import { mockDefect, mockDefectHistory } from '@/test/mocks/data';

vi.mock('../hooks/useDefect', () => ({
  useDefect: () => ({
    defect: mockDefect,
    history: mockDefectHistory,
    isLoading: false,
  }),
}));

vi.mock('../hooks/useDefectActions', () => ({
  useDefectActions: () => ({
    accept: vi.fn(),
    isAccepting: false,
    dispute: vi.fn(),
    isDisputing: false,
    submitResolution: vi.fn(),
    isSubmittingResolution: false,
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

describe('DefectDetailPage', () => {
  it('renders defect title', () => {
    render(
      <MemoryRouter initialEntries={['/defects/1']}>
        <Routes>
          <Route path="/defects/:id" element={<DefectDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.title)).toBeInTheDocument();
  });

  it('renders defect status', () => {
    render(
      <MemoryRouter initialEntries={['/defects/1']}>
        <Routes>
          <Route path="/defects/:id" element={<DefectDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('Назначено')).toBeInTheDocument();
  });

  it('renders defect description', () => {
    render(
      <MemoryRouter initialEntries={['/defects/1']}>
        <Routes>
          <Route path="/defects/:id" element={<DefectDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(mockDefect.description!)).toBeInTheDocument();
  });

  it('renders history when present', () => {
    render(
      <MemoryRouter initialEntries={['/defects/1']}>
        <Routes>
          <Route path="/defects/:id" element={<DefectDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText('История')).toBeInTheDocument();
  });
});
