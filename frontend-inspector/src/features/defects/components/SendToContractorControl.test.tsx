import { describe, it, expect, vi, beforeEach } from 'vitest';
import { fireEvent, screen, waitFor } from '@testing-library/react';
import { renderWithProviders } from '@/test/test-utils';
import { mockContractor, mockDefect } from '@/test/mocks/data';
import { SendToContractorControl } from './SendToContractorControl';

const mockAssignContractor = {
  mutateAsync: vi.fn(),
  isPending: false,
};

const mockChangeStatus = {
  mutateAsync: vi.fn(),
  isPending: false,
};

const addToast = vi.fn();

vi.mock('../hooks', () => ({
  useAssignContractor: () => mockAssignContractor,
  useChangeStatus: () => mockChangeStatus,
  useStatuses: () => ({
    data: [
      {
        id: 'assigned-status-id',
        name: 'Назначен',
        code: 'ASSIGNED',
        color: '#3B82F6',
        is_initial: false,
        is_final: false,
      },
    ],
  }),
}));

vi.mock('@/features/objects/hooks', () => ({
  useContractors: () => ({
    data: [mockContractor],
  }),
}));

vi.mock('@/app/store/uiStore', () => ({
  useUIStore: (selector: (state: { addToast: typeof addToast }) => unknown) =>
    selector({ addToast }),
}));

describe('SendToContractorControl', () => {
  beforeEach(() => {
    mockAssignContractor.mutateAsync.mockReset();
    mockChangeStatus.mutateAsync.mockReset();
    mockAssignContractor.mutateAsync.mockResolvedValue(undefined);
    mockChangeStatus.mutateAsync.mockResolvedValue(undefined);
    addToast.mockReset();
  });

  it('advances NEW defect with assigned contractor to ASSIGNED', async () => {
    renderWithProviders(
      <SendToContractorControl
        defect={{
          ...mockDefect,
          status: {
            id: 'new-status-id',
            name: 'Новый',
            code: 'NEW',
            color: '#94a3b8',
            is_initial: true,
            is_final: false,
          },
          assigned_contractor_id: mockContractor.id,
          assigned_contractor: {
            id: mockContractor.id,
            name: mockContractor.name,
          },
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /передать/i }));

    await waitFor(() => {
      expect(mockChangeStatus.mutateAsync).toHaveBeenCalledWith({
        id: mockDefect.id,
        statusId: 'assigned-status-id',
        comment: 'Передан подрядчику',
      });
    });
    expect(mockAssignContractor.mutateAsync).not.toHaveBeenCalled();
  });

  it('opens contractor selection modal for NEW defect without contractor', () => {
    renderWithProviders(
      <SendToContractorControl
        defect={{
          ...mockDefect,
          status: {
            id: 'new-status-id',
            name: 'Новый',
            code: 'NEW',
            color: '#94a3b8',
            is_initial: true,
            is_final: false,
          },
          assigned_contractor_id: null,
          assigned_contractor: undefined,
        }}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /назначить/i }));

    expect(screen.getByText('Назначить подрядчика')).toBeInTheDocument();
  });
});
