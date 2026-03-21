import type { User } from '@/shared/types/user';

export type DefectCriticality = 'low' | 'medium' | 'high' | 'critical';

export interface Role {
  id: number;
  name: string;
  code: string;
  permissions: string[];
  /** Подпись роли с API (`RoleSerializer.display_name`) */
  display_name?: string;
  description?: string;
}

export interface ObjectAccess {
  id: number;
  object_id: number;
  object_name: string;
  access_level: 'read' | 'write' | 'admin';
}

export interface AdminUser {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  position?: string;
  organization?: string;
  is_active: boolean;
  is_verified: boolean;
  roles: Role[];
  object_access: ObjectAccess[];
  created_at: string;
  last_login?: string;
}

export interface AuditLog {
  id: number;
  user?: User;
  action: string;
  entity_type: string;
  entity_id: number;
  entity_repr: string;
  changes: {
    old_values?: Record<string, unknown>;
    new_values?: Record<string, unknown>;
  };
  ip_address?: string;
  created_at: string;
}

export interface ImportError {
  row: number;
  field: string;
  error: string;
}

export interface ImportJob {
  id: number;
  code: string;
  import_type: string;
  file_name: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  total_rows: number;
  processed_rows: number;
  success_rows: number;
  error_rows: number;
  errors: ImportError[];
  created_at: string;
  completed_at?: string;
}

export interface ExportJob {
  /** UUID задания экспорта (бэкенд) */
  id: string;
  code: string;
  export_type:
    | 'objects'
    | 'defects'
    | 'inspections'
    | 'contractors'
    | 'users'
    | 'audit-logs';
  format: 'xlsx' | 'csv';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  file?: string;
  file_size?: number;
  created_at: string;
  completed_at?: string;
}

export interface SystemSetting {
  key: string;
  value: unknown;
  description: string;
  is_editable: boolean;
}

export interface DeadlineConfig {
  id: string;
  /** UUID критичности (ответ API). */
  criticality: string;
  criticality_code?: string;
  criticality_name?: string;
  criticality_level?: number;
  response_days: number;
  resolution_days: number;
  reminder_days_before: number[];
  escalation_days_after: number;
}

export interface DictionaryItem {
  id: number;
  name: string;
  code: string;
  description?: string;
  is_active: boolean;
  [key: string]: unknown;
}

export interface StatusTransition {
  id: number;
  from_status: string;
  to_status: string;
  allowed_roles: string[];
  requires_comment: boolean;
  is_active: boolean;
}

export interface UserFilters {
  search?: string;
  role?: string;
  is_active?: boolean;
  organization?: string;
}

export interface AuditLogFilters {
  search?: string;
  user_id?: number;
  action?: string;
  entity_type?: string;
  date_from?: string;
  date_to?: string;
}

export interface ExportFilters {
  date_from?: string;
  date_to?: string;
  status?: string;
  object_id?: number;
  [key: string]: unknown;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next?: string;
  previous?: string;
}

export interface CreateUserData {
  email: string;
  first_name: string;
  last_name: string;
  phone?: string;
  position?: string;
  organization?: string;
  password: string;
  /** Код роли из `Role.name` (например ADMIN) — см. `UserAdminCreateSerializer` */
  role?: string;
}

export interface UpdateUserData {
  email?: string;
  first_name?: string;
  last_name?: string;
  phone?: string;
  position?: string;
  organization?: string;
  is_active?: boolean;
}

export type DictionaryType =
  | 'defect-categories'
  | 'defect-statuses'
  | 'object-types'
  | 'inspection-types'
  | 'criticality-levels';
