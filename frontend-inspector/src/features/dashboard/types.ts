export interface StatusSummaryItem {
  status: string;
  count: number;
  color: string;
}

export interface DefectSummary {
  id: number | string;
  code: string;
  title: string;
  object_name: string;
  criticality: string;
  criticality_color: string;
  deadline?: string;
  days_overdue?: number;
}

export interface ActivityItem {
  id: number | string;
  type: 'defect_created' | 'defect_closed' | 'status_changed' | 'inspection_completed';
  description: string;
  created_at: string;
}

export interface DefectsDynamicsItem {
  date: string;
  created: number;
  closed: number;
}

export interface DashboardData {
  status_summary: StatusSummaryItem[];
  overdue_defects: DefectSummary[];
  awaiting_response: DefectSummary[];
  on_review: DefectSummary[];
  recent_activity: ActivityItem[];
  defects_dynamics: DefectsDynamicsItem[];
  total_defects: number;
  total_objects: number;
  total_inspections: number;
}

export interface Widget {
  id: string;
  type: string;
  title: string;
  position: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export type DynamicsPeriod = '7d' | '30d' | '90d' | '1y';
