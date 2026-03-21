import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  generateDefectsReport,
  generateSummaryReport,
  generateContractorReport,
  generateOverdueReport,
  generateObjectReport,
  generateWarrantyCasesReport,
  generateWarrantyOverdueReport,
  generateContractorReworkReport,
} from '../api';
import { REPORTS_QUERY_KEY } from './useReports';
import type { ReportFilters, ReportFormat } from '../types';

export type ReportGenerationType =
  | 'defects'
  | 'summary'
  | 'contractor'
  | 'overdue'
  | 'object'
  | 'warranty_cases'
  | 'warranty_overdue'
  | 'contractor_rework';

interface GenerateReportVariables {
  type: ReportGenerationType;
  filters: ReportFilters;
  format: ReportFormat;
  contractorId?: number;
  objectId?: number;
}

export function useGenerateReport() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ type, filters, format, contractorId, objectId }: GenerateReportVariables) => {
      switch (type) {
        case 'defects':
          return generateDefectsReport(filters, format);
        case 'summary':
          return generateSummaryReport(filters, format);
        case 'contractor':
          if (!contractorId) throw new Error('Contractor ID is required');
          return generateContractorReport(contractorId, filters, format);
        case 'overdue':
          return generateOverdueReport(filters, format);
        case 'object':
          if (!objectId) throw new Error('Object ID is required');
          return generateObjectReport(objectId, format);
        case 'warranty_cases':
          return generateWarrantyCasesReport(filters, format);
        case 'warranty_overdue':
          return generateWarrantyOverdueReport(filters, format);
        case 'contractor_rework':
          return generateContractorReworkReport(filters, format);
        default:
          throw new Error(`Unknown report type: ${type}`);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [REPORTS_QUERY_KEY] });
    },
  });
}
