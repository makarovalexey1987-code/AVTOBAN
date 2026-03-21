import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { DashboardGrid } from './DashboardGrid';

vi.mock('@/shared/hooks', () => ({
  useIsMobile: () => false,
}));

describe('DashboardGrid', () => {
  it('renders status summary widget', () => {
    renderWithProviders(<DashboardGrid />);
    expect(screen.getByText('Просроченные дефекты')).toBeInTheDocument();
  });

  it('renders quick actions when visible', () => {
    renderWithProviders(<DashboardGrid />);
    expect(screen.getByText('Быстрые действия')).toBeInTheDocument();
  });

  it('hides widget when widgetVisibility says so', () => {
    renderWithProviders(
      <DashboardGrid
        widgetVisibility={{
          quickActions: false,
          statusSummary: true,
          overdueDefects: true,
          awaitingResponse: true,
          onReview: true,
          defectsDynamics: true,
          notifications: true,
          recentActivity: true,
        }}
      />
    );
    expect(screen.queryByText('Быстрые действия')).not.toBeInTheDocument();
  });
});
