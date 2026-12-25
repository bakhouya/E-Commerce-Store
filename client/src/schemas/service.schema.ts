

import { z } from 'zod';
import { MESSAGES, t } from './messages';

export const serviceSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, t(MESSAGES.TOO_SHORT, { field: 'titre', min: 2 }))
    .max(100, t(MESSAGES.TOO_LONG, { field: 'titre', max: 100 })),

  description: z
    .string()
    .trim()
    .max(500, t(MESSAGES.TOO_LONG, { field: 'description', max: 500 }))
    .optional()
    .or(z.literal('')),

  is_active: z.boolean().optional(),
});

export type ServiceFormData = z.infer<typeof serviceSchema>;