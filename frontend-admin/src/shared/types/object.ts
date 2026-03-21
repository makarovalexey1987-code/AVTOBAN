export type ObjectStatus = 'new' | 'in_progress' | 'completed' | 'archived';

export interface InspectionObject {
  id: string;
  name: string;
  address: string;
  description?: string;
  status: ObjectStatus;
  inspectorId?: string;
  defectsCount: number;
  photosCount: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateObjectDto {
  name: string;
  address: string;
  description?: string;
}

export interface UpdateObjectDto {
  name?: string;
  address?: string;
  description?: string;
  status?: ObjectStatus;
  inspectorId?: string;
}
