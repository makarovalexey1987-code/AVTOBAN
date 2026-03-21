import type { User } from '@/shared/types';

export interface ObjectType {
  id: number;
  name: string;
  description?: string;
}

export interface Contractor {
  id: number;
  name: string;
  inn: string;
  contact_person?: string;
  contact_email?: string;
  contact_phone?: string;
}

export interface ObjectContractor {
  id: number;
  contractor: Contractor;
  work_type: string;
  road_zone?: string;
  contract_number?: string;
  warranty_start_date?: string;
  warranty_end_date?: string;
}

export interface InspectionObject {
  id: number;
  name: string;
  code: string;
  object_type: ObjectType;
  address: string;
  description?: string;
  passport_data?: Record<string, unknown>;
  warranty_start_date?: string;
  warranty_end_date?: string;
  responsible_user?: User;
  contractors?: ObjectContractor[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ObjectFilters {
  search?: string;
  object_type?: number;
  is_active?: boolean;
  responsible_user?: number;
  warranty_end_date_from?: string;
  warranty_end_date_to?: string;
  contractor?: number;
}

export type ObjectChangeAction = 'CREATE' | 'UPDATE' | 'ARCHIVE' | 'RESTORE';

export interface ObjectChangeLog {
  id: number;
  user: User;
  action: ObjectChangeAction;
  changes: Record<string, unknown>;
  created_at: string;
}

export interface CreateObjectDto {
  name: string;
  code: string;
  object_type_id: number;
  address: string;
  description?: string;
  passport_data?: Record<string, unknown>;
  warranty_start_date?: string;
  warranty_end_date?: string;
  responsible_user_id?: number;
}

export interface UpdateObjectDto {
  name?: string;
  code?: string;
  object_type_id?: number;
  address?: string;
  description?: string;
  passport_data?: Record<string, unknown>;
  warranty_start_date?: string;
  warranty_end_date?: string;
  responsible_user_id?: number;
}

export interface AddContractorDto {
  contractor_id: number;
  work_type: string;
  road_zone?: string;
  contract_number?: string;
  warranty_start_date?: string;
  warranty_end_date?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}
