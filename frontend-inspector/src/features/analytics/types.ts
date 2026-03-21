export type AnalyticsPeriod = 'day' | 'week' | 'month';

export interface AnalyticsFilters {
  date_from?: string;
  date_to?: string;
  object_id?: number;
  object_type_id?: number;
  contractor_id?: number;
  category_id?: number;
  criticality_id?: number;
  period?: AnalyticsPeriod;
}

export interface DynamicsData {
  date: string;
  created: number;
  closed: number;
  in_progress: number;
}

export interface DistributionData {
  name: string;
  value: number;
  color: string;
  percentage: number;
}

export interface TopObject {
  id: number;
  name: string;
  code: string;
  defects_count: number;
  open_defects: number;
  overdue_defects: number;
}

export interface ContractorEfficiency {
  id: number;
  name: string;
  total_defects: number;
  resolved_on_time: number;
  resolved_late: number;
  in_progress: number;
  avg_resolution_days: number;
  efficiency_rate: number;
}

export interface SLAData {
  period: string;
  total: number;
  on_time: number;
  late: number;
  compliance_rate: number;
}

export interface TrendsData {
  metric: string;
  current_value: number;
  previous_value: number;
  change_percent: number;
  trend: 'up' | 'down' | 'stable';
}

export interface ResponseTimeStats {
  avg_hours: number;
  min_hours: number;
  max_hours: number;
  median_hours: number;
  distribution: { range: string; count: number }[];
}

export interface ResolutionTimeStats {
  avg_days: number;
  min_days: number;
  max_days: number;
  median_days: number;
  distribution: { range: string; count: number }[];
}

export interface DashboardAnalytics {
  total_defects: number;
  open_defects: number;
  closed_defects: number;
  overdue_defects: number;
  avg_resolution_time: number;
  sla_compliance: number;
  dynamics: DynamicsData[];
  status_distribution: DistributionData[];
}
