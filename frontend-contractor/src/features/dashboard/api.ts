import { apiClient, API_ENDPOINTS } from '@/shared/api';
import type { ContractorDefectStats, Defect, DefectObject } from '@/shared/types/defect';
import type { InspectionInvite, Inspection, InspectionObject } from '@/shared/types/inspection';
import type { Notification } from '@/shared/types/api';

export interface ContractorObject {
  id: string;
  code: string;
  name: string;
  address: string;
  roadAddress?: { road_name?: string; km?: number; picket?: string; direction?: string };
  warrantyStartDate?: string;
  warrantyEndDate?: string;
}

export interface DashboardData {
  stats: ContractorDefectStats;
  awaitingAction: Defect[];
  inProgress: Defect[];
  inspectionInvites: InspectionInvite[];
  notifications: Notification[];
  warrantyCases: Defect[];
  myObjects: ContractorObject[];
  warrantyObligations: ContractorObject[];
}

/* Raw backend response (snake_case) */
interface RawContractorStats {
  total?: number;
  awaiting_action?: number;
  in_progress?: number;
  under_review?: number;
  resolved?: number;
  disputed?: number;
  overdue?: number;
}

interface RawDefectObject {
  id?: string;
  name?: string;
  address?: string;
}

interface RawDefect {
  id: string;
  title?: string;
  object?: RawDefectObject;
  response_deadline?: string;
  resolution_deadline?: string;
  road_address?: Record<string, unknown>;
  process_type?: string;
  is_warranty_case?: boolean;
  is_overdue?: boolean;
  [key: string]: unknown;
}

interface RawInspectionObject {
  id?: string;
  name?: string;
  address?: string;
}

interface RawInspection {
  id?: string;
  object?: RawInspectionObject;
  inspection_date?: string;
  [key: string]: unknown;
}

interface RawInspectionInvite {
  id?: string;
  inspection_id?: string;
  inspection_code?: string;
  inspection_title?: string;
  planned_date?: string;
  object_name?: string;
  object_address?: string;
  inspection?: RawInspection;
  confirmation_deadline?: string;
  invitation_deadline?: string;
  confirmation_status?: string;
  invited_at?: string;
  participation_status?: string;
  contractor_id?: string;
  [key: string]: unknown;
}

function mapConfirmationStatus(
  raw: string | undefined
): InspectionInvite['participationStatus'] {
  const code = (raw ?? 'PENDING').toUpperCase();
  if (code === 'CONFIRMED') return 'confirmed';
  if (code === 'DECLINED') return 'declined';
  if (code === 'PENDING') return 'pending';
  return 'no_response';
}

interface RawNotification {
  id?: string;
  type?: string;
  title?: string;
  message?: string;
  entity_type?: string;
  entity_id?: string;
  is_read?: boolean;
  created_at?: string;
  [key: string]: unknown;
}

interface RawContractorObject {
  id?: string;
  code?: string;
  name?: string;
  address?: string;
  road_address?: Record<string, unknown>;
  warranty_start_date?: string;
  warranty_end_date?: string;
}

interface RawDashboardResponse {
  stats?: RawContractorStats;
  awaiting_action?: RawDefect[];
  in_progress?: RawDefect[];
  inspection_invites?: RawInspectionInvite[];
  notifications?: RawNotification[];
  warranty_cases?: RawDefect[];
  my_objects?: RawContractorObject[];
  warranty_obligations?: RawContractorObject[];
}

function mapDefectObject(raw?: RawDefectObject): DefectObject {
  return {
    id: raw?.id ?? '',
    name: raw?.name ?? '',
    address: raw?.address ?? '',
  };
}

function mapDefect(raw: RawDefect): Defect {
  const object = mapDefectObject(raw.object) as DefectObject;
  const reactionDeadline = raw.response_deadline ?? '';
  const resolutionDeadline = raw.resolution_deadline ?? '';
  return {
    ...raw,
    object,
    reactionDeadline,
    resolutionDeadline,
    roadAddress: raw.road_address,
    processType: raw.process_type,
    isWarrantyCase: Boolean(raw.is_warranty_case),
    isOverdue: Boolean(raw.is_overdue),
  } as Defect;
}

function mapContractorObject(raw: RawContractorObject): ContractorObject {
  const roadAddr = raw.road_address as ContractorObject['roadAddress'];
  return {
    id: String(raw.id ?? ''),
    code: String(raw.code ?? ''),
    name: String(raw.name ?? ''),
    address: String(raw.address ?? ''),
    roadAddress: roadAddr,
    warrantyStartDate: raw.warranty_start_date,
    warrantyEndDate: raw.warranty_end_date,
  };
}

function mapInspectionObject(raw?: RawInspectionObject): InspectionObject {
  return {
    id: raw?.id ?? '',
    name: raw?.name ?? '',
    address: raw?.address ?? '',
  };
}

function mapInspection(raw?: RawInspection): Inspection {
  const object = mapInspectionObject(raw?.object) as InspectionObject;
  return {
    ...raw,
    id: raw?.id ?? '',
    object,
    inspectionDate: raw?.inspection_date ?? '',
  } as Inspection;
}

function mapInspectionInvite(raw: RawInspectionInvite): InspectionInvite {
  const nested = raw.inspection;
  const hasNestedInspection =
    nested && typeof nested === 'object' && typeof nested.id === 'string' && nested.id.length > 0;

  if (hasNestedInspection) {
    return {
      id: String(raw.id ?? ''),
      inspectionId: String(raw.inspection_id ?? nested.id ?? ''),
      inspection: mapInspection(nested),
      contractorId: String(raw.contractor_id ?? ''),
      invitedAt: String(raw.invited_at ?? ''),
      confirmationDeadline: String(
        raw.confirmation_deadline ?? raw.invitation_deadline ?? ''
      ),
      participationStatus: mapConfirmationStatus(raw.confirmation_status ?? raw.participation_status),
    };
  }

  const inspectionId = String(raw.inspection_id ?? '');
  const inspectionCode = String(raw.inspection_code ?? '');
  const inspectionTitle = String(raw.inspection_title ?? '');
  const objectName = String(raw.object_name ?? '');
  const objectAddress = String(raw.object_address ?? '');
  const plannedDate = raw.planned_date ?? '';
  const inspectionDate =
    plannedDate.includes('T') ? plannedDate : plannedDate ? `${plannedDate}T12:00:00` : '';

  return {
    id: String(raw.id ?? ''),
    inspectionId,
    contractorId: String(raw.contractor_id ?? ''),
    invitedAt: String(raw.invited_at ?? ''),
    confirmationDeadline: String(raw.invitation_deadline ?? raw.confirmation_deadline ?? ''),
    participationStatus: mapConfirmationStatus(raw.confirmation_status ?? raw.participation_status),
    inspection: {
      id: inspectionId,
      objectId: '',
      object: {
        id: '',
        name: objectName || inspectionTitle,
        address: objectAddress,
      },
      inspectionDate,
      status: 'scheduled',
      inspectorId: '',
      inspectorName: inspectionCode || '—',
      createdAt: '',
      updatedAt: '',
    },
  };
}

function mapNotification(raw: RawNotification): Notification {
  return {
    id: raw?.id ?? '',
    type: raw?.type ?? '',
    title: raw?.title ?? '',
    message: raw?.message ?? '',
    entityType: raw?.entity_type,
    entityId: raw?.entity_id,
    isRead: Boolean(raw?.is_read),
    createdAt: raw?.created_at ?? '',
  };
}

function mapDashboardResponse(raw: RawDashboardResponse): DashboardData {
  const stats: ContractorDefectStats = {
    total: raw.stats?.total ?? 0,
    awaitingAction: raw.stats?.awaiting_action ?? 0,
    inProgress: raw.stats?.in_progress ?? 0,
    underReview: raw.stats?.under_review ?? 0,
    resolved: raw.stats?.resolved ?? 0,
    disputed: raw.stats?.disputed ?? 0,
    overdue: raw.stats?.overdue ?? 0,
  };

  const awaitingAction = (raw.awaiting_action ?? []).map((d) => mapDefect(d));
  const inProgress = (raw.in_progress ?? []).map((d) => mapDefect(d));
  const inspectionInvites = (raw.inspection_invites ?? []).map(mapInspectionInvite);
  const notifications = (raw.notifications ?? []).map(mapNotification);
  const warrantyCases = (raw.warranty_cases ?? []).map((d) => mapDefect(d));
  const myObjects = (raw.my_objects ?? []).map(mapContractorObject);
  const warrantyObligations = (raw.warranty_obligations ?? []).map(mapContractorObject);

  return {
    stats,
    awaitingAction,
    inProgress,
    inspectionInvites,
    notifications,
    warrantyCases,
    myObjects,
    warrantyObligations,
  };
}

export async function fetchDashboardData(): Promise<DashboardData> {
  const raw = await apiClient.get<RawDashboardResponse>(API_ENDPOINTS.contractor.dashboard);
  return mapDashboardResponse(raw);
}

export async function fetchContractorStats(): Promise<ContractorDefectStats> {
  const raw = await apiClient.get<RawDashboardResponse>(API_ENDPOINTS.contractor.stats);
  return mapDashboardResponse(raw).stats;
}
