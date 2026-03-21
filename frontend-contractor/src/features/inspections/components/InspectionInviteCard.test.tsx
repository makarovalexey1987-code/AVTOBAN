import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { InspectionInviteCard } from './InspectionInviteCard';

const mockInvite = {
  id: '1',
  inspectionId: 'ins-1',
  inspection: {
    id: 'ins-1',
    objectId: 'obj-1',
    object: {
      id: 'obj-1',
      name: 'Объект Б',
      address: 'ул. Тестовая, 1',
    },
    inspectionDate: '2025-12-15T10:00:00Z',
    status: 'scheduled' as const,
    inspectorId: 'user-1',
    inspectorName: 'Иванов И.И.',
    createdAt: '2025-01-01T00:00:00Z',
    updatedAt: '2025-01-01T00:00:00Z',
  },
  contractorId: 'contractor-1',
  invitedAt: '2025-01-01T00:00:00Z',
  confirmationDeadline: '2030-12-10T23:59:59Z',
  participationStatus: 'pending' as const,
};

describe('InspectionInviteCard', () => {
  it('renders object name', () => {
    renderWithProviders(<InspectionInviteCard invite={mockInvite} />);
    expect(screen.getByText('Объект Б')).toBeInTheDocument();
  });

  it('renders participation status label', () => {
    renderWithProviders(<InspectionInviteCard invite={mockInvite} />);
    expect(screen.getByText('Ожидает подтверждения')).toBeInTheDocument();
  });

  it('renders inspector name', () => {
    renderWithProviders(<InspectionInviteCard invite={mockInvite} />);
    expect(screen.getByText('Иванов И.И.')).toBeInTheDocument();
  });

  it('renders confirmed status', () => {
    const confirmedInvite = {
      ...mockInvite,
      participationStatus: 'confirmed' as const,
    };
    renderWithProviders(<InspectionInviteCard invite={confirmedInvite} />);
    expect(screen.getByText('Подтверждено')).toBeInTheDocument();
  });
});
