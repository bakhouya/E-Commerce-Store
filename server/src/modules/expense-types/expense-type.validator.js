

/* ================================================================================ */
/* ================================================================================ */
const Joi           = require('joi');
const codePattern   = /^[a-z_]+$/;
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const createExpenseTypeSchema = Joi.object({
  title         : Joi.string().trim().min(2).max(100).required(),
  code          : Joi.string().trim().lowercase().pattern(codePattern).max(50).required(),
  description   : Joi.string().trim().max(500).allow(null, '').optional(),
  is_active     : Joi.boolean().optional(),
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const updateExpenseTypeSchema = Joi.object({
  title         : Joi.string().trim().min(2).max(100).optional(),
  description   : Joi.string().trim().max(500).allow(null, '').optional(),
  is_active     : Joi.boolean().optional(),
}).min(1);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const listExpenseTypesQuerySchema = Joi.object({
  page      : Joi.number().integer().min(1).optional(),
  limit     : Joi.number().integer().min(1).max(100).optional(),
  search    : Joi.string().trim().max(100).optional(),
  is_active : Joi.boolean().optional(),
});
/* ================================================================================ */


module.exports = { createExpenseTypeSchema, updateExpenseTypeSchema, listExpenseTypesQuerySchema };
