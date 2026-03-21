import { z } from 'zod';

export const submitResolutionSchema = z.object({
  comment: z.string().min(1, 'Комментарий обязателен').min(10, 'Комментарий должен содержать минимум 10 символов'),
  actualCompletionDate: z.string().min(1, 'Дата выполнения обязательна'),
});

export type SubmitResolutionFormData = z.infer<typeof submitResolutionSchema>;

export const initiateDisputeSchema = z.object({
  reason: z.string().min(1, 'Причина обязательна').min(20, 'Причина должна содержать минимум 20 символов'),
});

export type InitiateDisputeFormData = z.infer<typeof initiateDisputeSchema>;
