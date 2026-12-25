
import { z } from 'zod';
import { MESSAGES, t } from './messages';


const contactSchema = z.object({
  email: z.string().trim().email(MESSAGES.EMAIL_INVALID).nullable().optional().or(z.literal('')),
  phone: z.string().trim().max(20, t(MESSAGES.PHONE_TOO_LONG, { max: 20 })).nullable().optional(),
});

const socialSchema = (network: string) => z.string().trim().url(t(MESSAGES.URL_SOCIAL_INVALID, { network })).nullable().optional().or(z.literal(''));

const socialLinksSchema = z.object({
    facebook: socialSchema('Facebook'),
    whatsapp: socialSchema('WhatsApp'),
    youtube: socialSchema('YouTube'),
    instagram: socialSchema('Instagram'),
    tiktok: socialSchema('TikTok'),
});


const currencySchema = z.object({
  code: z.string().trim().length(3, t(MESSAGES.CURRENCY_CODE_LENGTH, { length: 3 })).regex(/^[A-Za-z]{3}$/, MESSAGES.CURRENCY_CODE_FORMAT).toUpperCase().optional(),
  symbol: z.string().trim().max(5, t(MESSAGES.CURRENCY_SYMBOL_TOO_LONG, { max: 5 })).optional(),
});


const shippingSchema = z.object({
  cost: z.coerce.number().min(0, MESSAGES.SHIPPING_COST_INVALID).optional(),
  free: z.boolean().optional(),
  min: z.coerce.number().min(0, MESSAGES.SHIPPING_MIN_INVALID).optional(),
});

/* ---------- Maintenance ---------- */
const maintenanceSchema = z.object({
  enabled: z.boolean().optional(),
  message: z.string().trim().max(500, t(MESSAGES.MAINTENANCE_MESSAGE_TOO_LONG, { max: 500 })).nullable().optional(),
});

/* ---------- Full ---------- */
export const settingsSchema = z.object({
  title: z.string().trim().min(2, t(MESSAGES.SETTINGS_TITLE_TOO_SHORT, { min: 2 })).max(100, t(MESSAGES.SETTINGS_TITLE_TOO_LONG, { max: 100 })),
  description: z.string().trim().max(500, t(MESSAGES.SETTINGS_DESCRIPTION_TOO_LONG, { max: 500 })).nullable().optional(),
  tags: z.array(z.string().trim().max(50, t(MESSAGES.SETTINGS_TAG_TOO_LONG, { max: 50 }))).max(20, t(MESSAGES.SETTINGS_TAGS_TOO_MANY, { max: 20 })).optional(),
  contact: contactSchema.optional(),
  socialLinks: socialLinksSchema.optional(),
  currency: currencySchema.optional(),
  shipping: shippingSchema.optional(),
  maintenance: maintenanceSchema.optional(),
});

export const updateSettingsSchema = settingsSchema.partial();

export type SettingsFormData = z.infer<typeof settingsSchema>;
export type UpdateSettingsFormData = z.infer<typeof updateSettingsSchema>;