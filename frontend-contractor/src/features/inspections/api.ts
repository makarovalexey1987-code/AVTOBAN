import { apiClient, API_ENDPOINTS } from '@/shared/api';
import type { InspectionInvite, Inspection, ConfirmParticipationDto } from '@/shared/types/inspection';
import { fetchDashboardData } from '@/features/dashboard/api';

export async function fetchInspectionInvites(): Promise<InspectionInvite[]> {
  const dashboard = await fetchDashboardData();
  return dashboard.inspectionInvites;
}

export async function fetchInspection(id: string): Promise<Inspection> {
  return apiClient.get<Inspection>(API_ENDPOINTS.inspections.byId(id));
}

export async function confirmParticipation(
  id: string,
  data?: ConfirmParticipationDto
): Promise<InspectionInvite> {
  return apiClient.post<InspectionInvite>(API_ENDPOINTS.inspections.confirm(id), data);
}
