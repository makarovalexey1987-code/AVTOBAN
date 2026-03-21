export interface ReportType {
  id: number;
  name: string;
  code: string;
  description?: string;
  available_formats: string[];
  default_format: string;
}

export type ReportFormat = 'XLSX' | 'PDF' | 'CSV';

export type ReportStatus = 'PENDING' | 'GENERATING' | 'COMPLETED' | 'FAILED';

export interface Report {
  id: number;
  code: string;
  report_type: ReportType;
  format: ReportFormat;
  parameters: Record<string, unknown>;
  status: ReportStatus;
  error_message?: string;
  file?: string;
  file_size?: number;
  created_at: string;
  completed_at?: string;
  expires_at?: string;
}

export interface ReportFilters {
  report_type?: string;
  date_from?: string;
  date_to?: string;
  object_id?: number;
  contractor_id?: number;
  status?: string;
  criticality?: number;
}

export interface GenerateReportParams {
  filters: ReportFilters;
  format: ReportFormat;
}

export interface PaginatedResponse<T> {
  results: T[];
  count: number;
  next?: string;
  previous?: string;
}
