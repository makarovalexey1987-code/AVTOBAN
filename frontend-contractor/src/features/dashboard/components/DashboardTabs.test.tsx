import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { DashboardTabs } from './DashboardTabs';
import { mockDefect, mockContractorStats, mockInspectionInvite, mockNotification } from '@/test/mocks/data';

vi.mock('@/shared/hooks/useMediaQuery', () => ({
  useIsMobile: () => false,
}));

describe('DashboardTabs', () => {
  it('renders tab labels', () => {
    render(
      <MemoryRouter>
        <DashboardTabs />
      </MemoryRouter>
    );
    expect(screen.getByRole('tab', { name: /задачи/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /в работе/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /приглашения/i })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: /уведомления/i })).toBeInTheDocument();
  });

  it('switches tabs on click', () => {
    render(
      <MemoryRouter>
        <DashboardTabs />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('tab', { name: /приглашения/i }));
    expect(screen.getByRole('tab', { name: /приглашения/i })).toHaveAttribute('aria-selected', 'true');
  });

  it('renders MyTasksWidget in tasks tab', () => {
    render(
      <MemoryRouter>
        <DashboardTabs stats={mockContractorStats} />
      </MemoryRouter>
    );
    expect(screen.getByText('Статистика по дефектам')).toBeInTheDocument();
    expect(screen.getAllByText(/Ожидают действия/).length).toBeGreaterThan(0);
  });

  it('renders InProgressWidget when in-progress tab selected', () => {
    render(
      <MemoryRouter>
        <DashboardTabs inProgress={[mockDefect]} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('tab', { name: /в работе/i }));
    expect(screen.getByRole('link', { name: /смотреть все/i })).toHaveAttribute('href', '/defects?status=in_progress');
  });

  it('renders InspectionInvitesWidget when invites tab selected', () => {
    render(
      <MemoryRouter>
        <DashboardTabs inspectionInvites={[mockInspectionInvite]} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('tab', { name: /приглашения/i }));
    expect(screen.getByText('Приглашения на осмотр')).toBeInTheDocument();
  });

  it('renders NotificationsWidget when notifications tab selected', () => {
    render(
      <MemoryRouter>
        <DashboardTabs notifications={[mockNotification]} />
      </MemoryRouter>
    );
    fireEvent.click(screen.getByRole('tab', { name: /уведомления/i }));
    expect(screen.getByText(mockNotification.title)).toBeInTheDocument();
  });
});
