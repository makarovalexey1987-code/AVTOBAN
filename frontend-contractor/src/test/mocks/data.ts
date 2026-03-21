export const mockDefect = {
  id: '1',
  objectId: 'obj-1',
  object: { id: 'obj-1', name: 'Объект А', address: 'Адрес 1' },
  title: 'Трещина в стене',
  description: 'Обнаружена трещина в несущей стене',
  severity: 'high' as const,
  status: 'assigned' as const,
  location: 'Корпус А, этаж 2',
  zone: 'Этаж 2',
  photoIds: [],
  photos: [],
  inspectorId: 'insp-1',
  inspectorName: 'Инспектор И.И.',
  contractorId: 'contr-1',
  assignedAt: '2025-01-15T10:00:00Z',
  reactionDeadline: '2030-02-15T23:59:59Z',
  resolutionDeadline: '2030-03-15T23:59:59Z',
  createdAt: '2025-01-15T10:00:00Z',
  updatedAt: '2025-01-15T10:00:00Z',
};

export const mockDefectWithPhotos = {
  ...mockDefect,
  id: '3',
  photos: [
    {
      id: 'p1',
      url: 'https://example.com/photo.jpg',
      thumbnailUrl: 'https://example.com/thumb.jpg',
      filename: 'photo.jpg',
      uploadedAt: '2025-01-15T10:00:00Z',
    },
  ],
};

export const mockDefectHistory = [
  {
    id: 'h1',
    action: 'assigned',
    description: 'Дефект назначен подрядчику',
    userId: 'insp-1',
    userName: 'Инспектор',
    createdAt: '2025-01-15T10:00:00Z',
  },
];

/** Дефект в статусе NEW на API — подрядчик ещё не может принять в работу / спорить. */
export const mockDefectNew = {
  ...mockDefect,
  id: 'new-1',
  status: 'new' as const,
};

export const mockDefectInProgress = {
  ...mockDefect,
  id: '2',
  status: 'in_progress' as const,
  acceptedAt: '2025-01-16T10:00:00Z',
};

export const mockInspection = {
  id: 'ins-1',
  objectId: 'obj-1',
  object: { id: 'obj-1', name: 'Объект А', address: 'Адрес 1' },
  inspectionDate: '2025-12-15T10:00:00Z',
  status: 'scheduled' as const,
  inspectorId: 'insp-1',
  inspectorName: 'Иванов И.И.',
  createdAt: '2025-01-01T00:00:00Z',
  updatedAt: '2025-01-01T00:00:00Z',
};

export const mockInspectionInvite = {
  id: '1',
  inspectionId: 'ins-1',
  contractorId: 'contr-1',
  invitedAt: '2025-01-01T00:00:00Z',
  confirmationDeadline: '2030-12-10T23:59:59Z',
  participationStatus: 'pending' as const,
  inspection: mockInspection,
};

export const mockNotification = {
  id: '1',
  type: 'defect_assigned',
  title: 'Новый дефект назначен',
  message: 'Вам назначен дефект: Трещина в стене',
  isRead: false,
  createdAt: '2025-01-15T10:00:00Z',
};

export const mockContractorStats = {
  total: 12,
  awaitingAction: 2,
  inProgress: 3,
  underReview: 1,
  resolved: 5,
  disputed: 0,
  overdue: 1,
};
