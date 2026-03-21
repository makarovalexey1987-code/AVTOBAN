import { useQuery } from '@tanstack/react-query';
import { getAuditLogs, getEntityHistory } from '../api';
import type { AuditLogFilters } from '../types';

const AUDIT_LOGS_KEY = 'admin-audit-logs';
const ENTITY_HISTORY_KEY = 'admin-entity-history';

export function useAuditLogs(filters?: AuditLogFilters, page = 1) {
  return useQuery({
    queryKey: [AUDIT_LOGS_KEY, filters, page],
    queryFn: () => getAuditLogs(filters, page),
  });
}

export function useEntityHistory(entityType: string | undefined, entityId: number | undefined) {
  return useQuery({
    queryKey: [ENTITY_HISTORY_KEY, entityType, entityId],
    queryFn: () => getEntityHistory(entityType!, entityId!),
    enabled: !!entityType && !!entityId,
  });
}
