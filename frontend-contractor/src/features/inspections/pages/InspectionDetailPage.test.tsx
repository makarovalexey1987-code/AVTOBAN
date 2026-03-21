import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { InspectionDetailPage } from './InspectionDetailPage';
import { mockInspection } from '@/test/mocks/data';

vi.mock('../hooks/useInspectionInvites', () => ({
  useInspection: () => ({
    data: mockInspection,
    isLoading: false,
  }),
  useConfirmParticipation: () => ({
    mutate: vi.fn(),
    isPending: false,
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

describe('InspectionDetailPage', () => {
  it('renders inspection object name', () => {
    render(
      <MemoryRouter initialEntries={['/inspections/1']}>
        <Routes>
          <Route path="/inspections/:id" element={<InspectionDetailPage />} />
        </Routes>
      </MemoryRouter>
    );
    expect(screen.getByText(mockInspection.object.name)).toBeInTheDocument();
  });
});
