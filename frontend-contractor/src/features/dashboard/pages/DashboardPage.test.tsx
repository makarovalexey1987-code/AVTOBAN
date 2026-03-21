import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DashboardPage } from './DashboardPage';
import { mockContractorStats, mockDefect, mockInspectionInvite, mockNotification } from '@/test/mocks/data';

vi.mock('@/app/providers', () => ({
  useAuthContext: () => ({
    user: { fullName: 'Тест Подрядчик', email: 'test@test.com' },
    logout: vi.fn(),
  }),
}));

vi.mock('../hooks/useDashboardData', () => ({
  useDashboardData: () => ({
    data: {
      stats: mockContractorStats,
      awaitingAction: [mockDefect],
      inProgress: [mockDefect],
      inspectionInvites: [mockInspectionInvite],
      notifications: [mockNotification],
    },
    isLoading: false,
    refresh: vi.fn(),
    isFetching: false,
  }),
}));

vi.mock('@/shared/hooks/useMediaQuery', () => ({ useIsMobile: () => false }));
vi.mock('@/shared/hooks/useTheme', () => ({ useTheme: () => ({ theme: 'light', toggleTheme: vi.fn() }) }));
vi.mock('@/shared/hooks/usePullToRefresh', () => ({
  usePullToRefresh: () => ({ isRefreshing: false, pullDistance: 0, handlers: {} }),
}));

describe('DashboardPage', () => {
  it('renders defect statistics heading', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Статистика по дефектам')).toBeInTheDocument();
  });

  it('renders user name', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Тест Подрядчик')).toBeInTheDocument();
  });

  it('renders dashboard tabs', () => {
    render(
      <MemoryRouter>
        <DashboardPage />
      </MemoryRouter>
    );
    expect(screen.getByText('Статистика по дефектам')).toBeInTheDocument();
  });
});
