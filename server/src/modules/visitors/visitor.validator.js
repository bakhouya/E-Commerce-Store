

const Joi           = require('joi');
// const objectId      = Joi.string().trim().length(24).hex();

/* ================================================================================ */
/* ================================================================================ */
const trackSchema   = Joi.object({
  landing_page  : Joi.string().trim().max(300).optional(),
  referrer      : Joi.string().trim().max(500).allow(null, '').optional(),
  utm_source    : Joi.string().trim().max(100).allow(null, '').optional(),
  utm_medium    : Joi.string().trim().max(100).allow(null, '').optional(),
  utm_campaign  : Joi.string().trim().max(100).allow(null, '').optional(),
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const listVisitorsQuerySchema = Joi.object({
  page      : Joi.number().integer().min(1).optional(),
  limit     : Joi.number().integer().min(1).max(100).optional(),
  search    : Joi.string().trim().max(100).optional(),
  device    : Joi.string().valid('desktop', 'mobile', 'tablet', 'other').optional(),
  from      : Joi.date().iso().optional(),
  to        : Joi.date().iso().optional(),
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const statsQuerySchema = Joi.object({
  days      : Joi.number().integer().min(1).max(90).default(7),
});
/* ================================================================================ */


module.exports = { trackSchema, listVisitorsQuerySchema, statsQuerySchema };