

const Joi = require('joi');



/* ================================================================================
 * createRefundSchema: validation for refund creation
 * ================================================================================ */
const createRefundSchema = Joi.object({
  order         : Joi.string().hex().length(24).required(),
  amount        : Joi.number().positive().precision(2).required(),
  notes         : Joi.string().trim().max(1000).allow(null, '').optional(),
  status        : Joi.string().valid('pending', 'approved', 'refunded', 'cancelled').optional(),
});
/* ================================================================================ */


/* ================================================================================
 * updateRefundSchema: validation for refund updates
 * ================================================================================ */
const updateRefundSchema = Joi.object({
  amount    : Joi.number().positive().precision(2).optional(),
  notes     : Joi.string().trim().max(1000).allow(null, '').optional(),
  status    : Joi.string().valid('pending', 'approved', 'refunded', 'cancelled').optional(),
}).min(1);
/* ================================================================================ */


/* ================================================================================
 * listRefundsQuerySchema: validation for list query params
 * ================================================================================ */
const listRefundsQuerySchema = Joi.object({
  page      : Joi.number().integer().min(1).optional(),
  limit     : Joi.number().integer().min(1).max(100).optional(),
  order     : Joi.string().hex().length(24).optional(),
  status    : Joi.string().valid('pending', 'approved', 'refunded', 'cancelled').optional(),
  date_from : Joi.date().iso().optional(),
  date_to   : Joi.date().iso().optional(),
  search    : Joi.string().trim().max(100).optional(),
});
/* ================================================================================ */

module.exports = { createRefundSchema, updateRefundSchema, listRefundsQuerySchema };