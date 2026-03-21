import type { User } from '@/shared/types/user';

export interface ObjectSummary {
  id: string | number;
  name: string;
  address: string;
}

export interface Contractor {
  id: number;
  name: string;
  contact_info?: string;
}

export interface DefectCategory {
  id: string;
  name: string;
  code: string;
  parent?: DefectCategory;
}

export interface DefectCriticality {
  id: string;
  name: string;
  code: string;
  level: number;
  color: string;
  response_days: number;
  resolution_days: number;
}

export interface DefectStatus {
  id: string;
  name: string;
  code: string;
  color: string;
  is_initial: boolean;
  is_final: boolean;
}

export type MediaFileType = 'IMAGE' | 'VIDEO' | 'DOCUMENT';

export interface DefectMedia {
  id: string;
  file: string;
  file_type: MediaFileType;
  thumbnail?: string;
  uploaded_at: string;
}

/** Дефект в полном формате (детальная страница) или списковом (API list) */
export interface Defect {
  id: string;
  code: string;
  object_id?: string;
  object?: ObjectSummary;
  object_code?: string;
  object_name?: string;
  category_id?: string;
  category?: DefectCategory;
  category_name?: string;
  criticality_id?: string;
  criticality?: DefectCriticality;
  criticality_name?: string;
  criticality_color?: string;
  status_id?: string;
  status?: DefectStatus;
  status_code?: string;
  status_name?: string;
  status_color?: string;
  title: string;
  description?: string;
  location?: string;
  road_address?: {
    road_name?: string;
    km?: number | string;
    picket?: number | string;
    direction?: string;
  };
  detected_at: string;
  response_deadline?: string;
  resolution_deadline?: string;
  assigned_contractor_id?: number | null;
  assigned_contractor?: Contractor;
  contractor_name?: string;
  created_by?: User;
  media?: DefectMedia[];
  media_count?: number;
  process_type?: string;
  is_warranty_case?: boolean;
  is_overdue?: boolean;
  created_at: string;
  updated_at?: string;
  /** Ветка спора (процесс дефекта) */
  dispute_reason_text?: string;
  dispute_initiated_at?: string;
  dispute_initiated_by?: User;
  dispute_resolved_at?: string;
  dispute_resolved_by?: User;
  dispute_resolution_comment?: string;
}

export interface DefectFilters {
  search?: string;
  object?: string;
  category?: string;
  criticality?: string;
  status?: string;
  /** Фильтр по коду статуса (assigned, on_review и т.д.), используется при переходе с дашборда */
  status_code?: string;
  assigned_contractor?: number;
  created_by?: number;
  detected_at_from?: string;
  detected_at_to?: string;
  created_at_from?: string;
  created_at_to?: string;
  response_deadline_from?: string;
  response_deadline_to?: string;
  resolution_deadline_from?: string;
  resolution_deadline_to?: string;
  is_overdue?: boolean;
  deadline_status?: 'on_time' | 'due_soon' | 'overdue';
  has_contractor?: boolean;
  process_type?: 'STANDARD' | 'WARRANTY';
  is_warranty_case?: boolean;
  road_name?: string;
  road_km?: string;
  /** Сортировка: -response_deadline, -created_at, created_at и т.д. */
  ordering?: string;
  /** Исключить завершённые дефекты по умолчанию */
  exclude_completed?: boolean;
}

/** Участник записи истории статуса (UserShortSerializer с полем full_name). */
export interface StatusHistoryActor {
  id: string | number;
  username?: string;
  full_name?: string;
  email?: string;
}

export interface StatusHistory {
  id: string;
  from_status?: DefectStatus;
  to_status: DefectStatus;
  changed_by?: StatusHistoryActor | null;
  comment?: string;
  created_at: string;
}

export interface DefectTemplate {
  id: number;
  name: string;
  category: DefectCategory;
  criticality: DefectCriticality;
  title: string;
  description: string;
}

export interface CreateDefectData {
  object_id: number | string;
  category_id: string;
  criticality_id: string;
  title: string;
  description: string;
  location?: string;
  road_address: {
    road_name: string;
    km: number;
    picket?: number;
    direction?: string;
  };
  detected_at?: string;
  media_ids?: number[];
  assigned_contractor_id?: number | null;
}

export interface UpdateDefectData {
  category_id?: string;
  criticality_id?: string;
  title?: string;
  description?: string;
  location?: string;
  assigned_contractor_id?: number;
}

export interface ChangeStatusData {
  status_id: string;
  comment?: string;
}

export interface DuplicateCheckResult {
  is_duplicate: boolean;
  similar_defects: Defect[];
}

export interface DefectDraft {
  object_id?: string;
  category_id?: string;
  criticality_id?: string;
  contractor_id?: string;
  title?: string;
  description?: string;
  location?: string;
  media_ids?: number[];
  step: number;
  saved_at: string;
}

export interface CursorPaginatedResponse<T> {
  results: T[];
  next_cursor?: string;
  previous_cursor?: string;
  count: number;
}
