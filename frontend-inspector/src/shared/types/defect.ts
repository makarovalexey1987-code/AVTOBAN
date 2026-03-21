export type DefectSeverity = 'low' | 'medium' | 'high' | 'critical';
export type DefectStatus = 'detected' | 'confirmed' | 'fixed' | 'rejected';

export interface Defect {
  id: string;
  objectId: string;
  title: string;
  description?: string;
  severity: DefectSeverity;
  status: DefectStatus;
  location?: string;
  photoIds: string[];
  detectedBy: string;
  detectedAt: string;
  confirmedBy?: string;
  confirmedAt?: string;
  fixedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateDefectDto {
  objectId: string;
  title: string;
  description?: string;
  severity: DefectSeverity;
  location?: string;
  photoIds?: string[];
}

export interface UpdateDefectDto {
  title?: string;
  description?: string;
  severity?: DefectSeverity;
  status?: DefectStatus;
  location?: string;
  photoIds?: string[];
}

export interface DefectPhoto {
  id: string;
  defectId: string;
  url: string;
  thumbnailUrl: string;
  filename: string;
  size: number;
  uploadedAt: string;
}
