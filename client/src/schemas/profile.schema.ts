

import { z } from 'zod';
import { MESSAGES, t } from './messages';


export const updateProfileSchema = z
  .object({
    username: z.string().trim().min(3, t(MESSAGES.USERNAME_TOO_SHORT, { min: 3 })).max(50, t(MESSAGES.USERNAME_TOO_LONG, { max: 50 }))
      .regex(/^[a-zA-Z0-9_.-]+$/, 'Le nom d\'utilisateur ne peut contenir que des lettres, chiffres, _ . -').optional(),
    full_name: z.string().trim().max(100, t(MESSAGES.TOO_LONG, { field: 'nom complet', max: 100 })).optional(),
    phone: z.string().trim().max(20, t(MESSAGES.PHONE_TOO_LONG, { max: 20 })).optional(),
    avatar: z.string().trim().url(MESSAGES.URL_INVALID).max(500, t(MESSAGES.TOO_LONG, { field: 'avatar', max: 500 })).optional().or(z.literal('')),
    email: z.string().trim().email(MESSAGES.EMAIL_INVALID).toLowerCase().optional(),
  })
  .refine((data) => Object.values(data).some((v) => v !== undefined && v !== ''), { message: 'Veuillez fournir au moins un champ à mettre à jour' });

export type UpdateProfileFormData = z.infer<typeof updateProfileSchema>;







const passwordSchema = z
  .string()
  .min(8, 'Le mot de passe doit contenir au moins 8 caractères')
  .max(128, 'Le mot de passe ne doit pas dépasser 128 caractères')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, 'Le mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre');

export const updatePasswordSchema = z
  .object({
    currentPassword: z
      .string()
      .min(1, 'Le mot de passe actuel est requis')
      .min(8, 'Le mot de passe actuel doit contenir au moins 8 caractères')
      .max(128, 'Le mot de passe actuel est trop long'),

    newPassword: passwordSchema,

    confirmPassword: z
      .string()
      .min(1, 'La confirmation du mot de passe est requise'),
  })
  .refine((data) => data.newPassword !== data.currentPassword, {
    message: 'Le nouveau mot de passe doit être différent de l\'ancien',
    path: ['newPassword'],
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  });

export type UpdatePasswordFormData = z.infer<typeof updatePasswordSchema>;