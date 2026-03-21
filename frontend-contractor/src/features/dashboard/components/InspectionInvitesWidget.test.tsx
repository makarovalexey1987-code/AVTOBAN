import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { InspectionInvitesWidget } from './InspectionInvitesWidget';

const mockInvites = [
  {
    id: '1',
    inspectionId: '1',
    contractorId: '1',
    invitedAt: '2025-01-01T00:00:00Z',
    participationStatus: 'pending' as const,
    confirmationDeadline: '2025-12-10',
    inspection: {
      id: '1',
      objectId: '1',
      object: { id: '1', name: 'Объект А', address: 'Адрес 1' },
      inspectionDate: '2025-12-15T10:00:00',
      status: 'scheduled' as const,
      inspectorId: '1',
      inspectorName: 'Инспектор',
      createdAt: '2025-01-01T00:00:00Z',
      updatedAt: '2025-01-01T00:00:00Z',
    },
  },
];

describe('InspectionInvitesWidget', () => {
  it('renders title', () => {
    render(
      <MemoryRouter>
        <InspectionInvitesWidget />
      </MemoryRouter>
    );
    expect(screen.getByText('Приглашения на осмотр')).toBeInTheDocument();
  });

  it('shows empty state when no invites', () => {
    render(
      <MemoryRouter>
        <InspectionInvitesWidget invites={[]} />
      </MemoryRouter>
    );
    expect(screen.getByText('Нет ожидающих приглашений')).toBeInTheDocument();
  });

  it('renders invite when data provided', () => {
    render(
      <MemoryRouter>
        <InspectionInvitesWidget invites={mockInvites} />
      </MemoryRouter>
    );
    expect(screen.getByText('Объект А')).toBeInTheDocument();
  });

  it('shows loading state', () => {
    render(
      <MemoryRouter>
        <InspectionInvitesWidget isLoading />
      </MemoryRouter>
    );
    expect(screen.getByText('Приглашения на осмотр')).toBeInTheDocument();
  });
});
