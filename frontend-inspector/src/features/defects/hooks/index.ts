export { useDefects, DEFECTS_QUERY_KEY } from './useDefects';
export { useDefect, DEFECT_QUERY_KEY } from './useDefect';
export { useCreateDefect, useCopyDefect, useCreateFromTemplate } from './useCreateDefect';
export { useUpdateDefect } from './useUpdateDefect';
export {
  useDefectHistory,
  useStatuses,
  useChangeStatus,
  useAcceptWork,
  useAssignContractor,
  useInitiateDispute,
  useResolveDefectDispute,
  useSubmitResolution,
  useConfirmClosure,
  useRejectClosure,
  DEFECT_HISTORY_QUERY_KEY,
  DEFECT_STATUSES_QUERY_KEY,
} from './useDefectStatus';
export {
  useUploadMedia,
  useDeleteMedia,
  useCheckDuplicates,
  useCategories,
  useCriticalities,
  useTemplates,
  DEFECT_CATEGORIES_QUERY_KEY,
  DEFECT_CRITICALITIES_QUERY_KEY,
  DEFECT_TEMPLATES_QUERY_KEY,
} from './useDefectMedia';
