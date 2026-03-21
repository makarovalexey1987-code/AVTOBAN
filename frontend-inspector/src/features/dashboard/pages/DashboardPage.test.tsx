import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DashboardPage } from './DashboardPage';

vi.mock('@/shared/hooks', () => ({
  useIsMobile: () => false,
}));

const mockDashboardData = {
  status_summary: null,
  total_defects: 0,
  total_objects: 0,
  total_inspections: 0,
  overdue_defects: [],
  awaiting_response: [],
  on_review: [],
  defects_dynamics: [],
  recent_activity: [],
};

vi.mock('../hooks', () => ({
  useDashboardData: () => ({
    data: mockDashboardData,
    isLoading: false,
    refetch: vi.fn(),
  }),
  useDefectsDynamics: () => ({
    data: [],
    isLoading: false,
  }),
}));

vi.mock('@/app/store/uiStore', () => ({
  useUIStore: () => ({
    theme: 'light',
    setTheme: vi.fn(),
  }),
}));

describe('DashboardPage', () => {
  it('renders stats section', () => {
    renderWithProviders(<DashboardPage />, { initialEntries: ['/dashboard'] });
    expect(screen.getByText('Всего объектов')).toBeInTheDocument();
    expect(screen.getByText('Всего дефектов')).toBeInTheDocument();
    expect(screen.getByText('Осмотров')).toBeInTheDocument();
  });

  it('renders dashboard grid', () => {
    renderWithProviders(<DashboardPage />, { initialEntries: ['/dashboard'] });
    expect(screen.getByText('Просроченные дефекты')).toBeInTheDocument();
  });
});
