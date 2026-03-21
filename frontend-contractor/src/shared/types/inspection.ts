export type InspectionStatus = 'scheduled' | 'in_progress' | 'completed' | 'cancelled';

export type ParticipationStatus = 'pending' | 'confirmed' | 'declined' | 'no_response';

export interface InspectionObject {
  id: string;
  name: string;
  address: string;
}

export interface Inspection {
  id: string;
  objectId: string;
  object: InspectionObject;
  inspectionDate: string;
  status: InspectionStatus;
  inspectorId: string;
  inspectorName: string;
  description?: string;
  location?: string;
  createdAt: string;
  updatedAt: string;
}

export interface InspectionInvite {
  id: string;
  inspectionId: string;
  inspection: Inspection;
  contractorId: string;
  invitedAt: string;
  confirmationDeadline: string;
  participationStatus: ParticipationStatus;
  confirmedAt?: string;
  comment?: string;
}

export interface ConfirmParticipationDto {
  comment?: string;
}
