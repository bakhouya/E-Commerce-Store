
import { z } from 'zod';
import { MESSAGES, t } from './messages';

export const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, t(MESSAGES.REQUIRED, { field: 'nom d\'utilisateur' }))
    .min(3, t(MESSAGES.USERNAME_TOO_SHORT, { min: 3 }))
    .max(50, t(MESSAGES.USERNAME_TOO_LONG, { max: 50 })),

  password: z
    .string()
    .min(1, MESSAGES.PASSWORD_REQUIRED)
    .min(6, t(MESSAGES.PASSWORD_TOO_SHORT, { min: 6 })),

  remember: z.boolean().default(true),

});

export type LoginFormData = z.infer<typeof loginSchema>;