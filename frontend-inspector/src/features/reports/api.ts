import { apiClient } from '@/shared/api';
import type {
  Report,
  ReportType,
  ReportFilters,
  ReportFormat,
  PaginatedResponse,
} from './types';

const REPORTS_BASE = '/reports';

export async function getReportTypes(): Promise<ReportType[]> {
  return apiClient.get<ReportType[]>(`${REPORTS_BASE}/types`);
}

export async function getReports(page = 1, pageSize = 20): Promise<PaginatedResponse<Report>> {
  const params = new URLSearchParams();
  params.append('page', String(page));
  params.append('page_size', String(pageSize));
  return apiClient.get<PaginatedResponse<Report>>(`${REPORTS_BASE}?${params.toString()}`);
}

export async function getReport(id: number): Promise<Report> {
  return apiClient.get<Report>(`${REPORTS_BASE}/${id}`);
}

export async function generateDefectsReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/defects`, { filters, format });
}

export async function generateSummaryReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/summary`, { filters, format });
}

export async function generateContractorReport(
  contractorId: number,
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/contractor/${contractorId}`, { filters, format });
}

export async function generateOverdueReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/overdue`, { filters, format });
}

export async function generateObjectReport(
  objectId: number,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/object/${objectId}`, { format });
}

export async function generateWarrantyCasesReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/warranty-cases`, { ...filters, format });
}

export async function generateWarrantyOverdueReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/warranty-overdue`, { ...filters, format });
}

export async function generateContractorReworkReport(
  filters: ReportFilters,
  format: ReportFormat
): Promise<Report> {
  return apiClient.post<Report>(`${REPORTS_BASE}/contractor-rework`, { ...filters, format });
}

export async function getReportStatus(id: number): Promise<Report> {
  return apiClient.get<Report>(`${REPORTS_BASE}/${id}/status`);
}

export async function downloadReport(id: number): Promise<Blob> {
  return apiClient.get<Blob>(`${REPORTS_BASE}/${id}/download`, {
    responseType: 'blob',
  });
}
