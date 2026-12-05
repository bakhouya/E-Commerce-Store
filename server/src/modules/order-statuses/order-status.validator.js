

const Joi = require('joi');

/* ================================================================================ */
/* createOrderStatusSchema: validation for order status creation
/* ================================================================================ */
/* Why code?
/*  The code is the machine-readable identifier (e.g. 'pending', 'shipped').
/*  It must be lowercase letters, numbers, or underscores.
/* ================================================================================ */
const createOrderStatusSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  code: Joi.string().trim().lowercase().pattern(/^[a-z0-9_]+$/).max(50).required(),
  description: Joi.string().trim().max(500).allow(null, '').optional(),
  color: Joi.string().trim().pattern(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/).optional(),
  is_active: Joi.boolean().optional(),
});
/* ================================================================================ */

/* ================================================================================ */
/* updateOrderStatusSchema: validation for order status updates
/* ================================================================================ */
/* Why no code?
/*   The code is immutable; updating it would break the app logic.
/* ================================================================================ */
const updateOrderStatusSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(500).allow(null, '').optional(),
  color: Joi.string().trim().pattern(/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/).optional(),
  is_active: Joi.boolean().optional(),
}).min(1);
/* ================================================================================ */

/* ================================================================================ */
/* listOrderStatusesQuerySchema: validation for list query params
/* ================================================================================ */
const listOrderStatusesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});
/* ================================================================================ */

module.exports = {
  createOrderStatusSchema,
  updateOrderStatusSchema,
  listOrderStatusesQuerySchema,
};