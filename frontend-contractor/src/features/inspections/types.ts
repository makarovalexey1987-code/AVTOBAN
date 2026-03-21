import { z } from 'zod';

export const confirmParticipationSchema = z.object({
  comment: z.string().optional(),
});

export type ConfirmParticipationFormData = z.infer<typeof confirmParticipationSchema>;
