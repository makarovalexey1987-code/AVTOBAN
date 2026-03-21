import type { ContractorDefectStats, Defect } from '@/shared/types/defect';
import type { InspectionInvite } from '@/shared/types/inspection';
import type { Notification } from '@/shared/types/api';

export interface DashboardData {
  stats: ContractorDefectStats;
  awaitingAction: Defect[];
  inProgress: Defect[];
  inspectionInvites: InspectionInvite[];
  notifications: Notification[];
}
