


/* ================================================================================ */
/* Joi schemas for the settings endpoints. Nested schemas are defined once and
/*  shared by create and update so both accept the same shape for each section. */
/* ================================================================================ */
const Joi = require('joi');

/* Optional contact details; null or '' is allowed so a field can be cleared. */
const contactSchema = Joi.object({
  email: Joi.string().trim().email().allow(null, '').optional(),
  phone: Joi.string().trim().max(20).allow(null, '').optional(),
});

/* Each link must be a full URI (with scheme); null or '' removes a link. */
const socialLinksSchema = Joi.object({
  facebook: Joi.string().trim().uri().allow(null, '').optional(),
  whatsapp: Joi.string().trim().uri().allow(null, '').optional(),
  youtube: Joi.string().trim().uri().allow(null, '').optional(),
  instagram: Joi.string().trim().uri().allow(null, '').optional(),
  tiktok: Joi.string().trim().uri().allow(null, '').optional(),
});

/* The code is uppercased before the pattern check, so "mad" is accepted and
/*  stored as "MAD". Three letters, as in ISO 4217. */
const currencySchema = Joi.object({
  code: Joi.string().trim().uppercase().pattern(/^[A-Z]{3}$/).optional(),
  symbol: Joi.string().trim().max(5).optional(),
});

/* Amounts can't be negative. `min` is presumably the order total from which
/*  shipping becomes free; the schema doesn't enforce any relation between
/*  cost, free and min. */
const shippingSchema = Joi.object({
  cost: Joi.number().min(0).optional(),
  free: Joi.boolean().optional(),
  min: Joi.number().min(0).optional(),
});

/* Message shown to visitors while maintenance mode is on; capped at 500 chars. */
const maintenanceSchema = Joi.object({
  enabled: Joi.boolean().optional(),
  message: Joi.string().trim().max(500).allow(null, '').optional(),
});
/* ================================================================================ */



/* ================================================================================ */
/* Title is the only required field when creating the settings; everything else
/*  can be filled in later through the update route. */
/* ================================================================================ */
const createSettingsSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(500).allow(null, '').optional(),
  tags: Joi.array().items(Joi.string().trim().max(50)).max(20).optional(),
  contact: contactSchema.optional(),
  socialLinks: socialLinksSchema.optional(),
  currency: currencySchema.optional(),
  shipping: shippingSchema.optional(),
  maintenance: maintenanceSchema.optional(),
});
/* ================================================================================ */


/* ================================================================================ */
/* Same rules as create, but nothing is required, so a request can send only the
/*  fields it wants to change. Branding images aren't here: they arrive as files,
/*  not body fields. */
/* ================================================================================ */
const updateSettingsSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(500).allow(null, '').optional(),
  tags: Joi.array().items(Joi.string().trim().max(50)).max(20).optional(),
  contact: contactSchema.optional(),
  socialLinks: socialLinksSchema.optional(),
  currency: currencySchema.optional(),
  shipping: shippingSchema.optional(),
  maintenance: maintenanceSchema.optional(),
});
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
module.exports = { createSettingsSchema, updateSettingsSchema };
/* ================================================================================ */