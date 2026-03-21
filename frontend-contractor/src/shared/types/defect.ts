export type DefectSeverity = 'low' | 'medium' | 'high' | 'critical';

export type DefectStatus =
  | 'new'
  | 'assigned'
  | 'in_progress'
  | 'resolution_submitted'
  | 'under_review'
  | 'resolved'
  | 'disputed'
  | 'rejected';

export interface DefectObject {
  id: string;
  name: string;
  address: string;
}

export interface RoadAddress {
  road_name?: string;
  km?: number;
  picket?: string;
  direction?: string;
}

export interface Defect {
  id: string;
  code?: string;
  objectId: string;
  object: DefectObject;
  title: string;
  description?: string;
  severity: DefectSeverity;
  status: DefectStatus;
  location?: string;
  zone?: string;
  photoIds: string[];
  photos: DefectPhoto[];
  inspectorId: string;
  inspectorName: string;
  contractorId: string;
  assignedAt: string;
  reactionDeadline: string;
  resolutionDeadline: string;
  acceptedAt?: string;
  resolutionSubmittedAt?: string;
  resolvedAt?: string;
  createdAt: string;
  updatedAt: string;
  roadAddress?: RoadAddress | Record<string, unknown>;
  processType?: string;
  isWarrantyCase?: boolean;
  isOverdue?: boolean;
  mediaCount?: number;
}

export interface DefectPhoto {
  id: string;
  url: string;
  thumbnailUrl: string;
  filename: string;
  uploadedAt: string;
}

export interface DefectHistoryItem {
  id: string;
  action: string;
  description: string;
  userId: string;
  userName: string;
  createdAt: string;
}

export interface SubmitResolutionDto {
  comment: string;
  photoIds: string[];
  actualCompletionDate: string;
}

export interface ContractorDefectStats {
  /** Всего дефектов, назначенных организации */
  total: number;
  awaitingAction: number;
  inProgress: number;
  underReview: number;
  resolved: number;
  disputed: number;
  overdue: number;
}
