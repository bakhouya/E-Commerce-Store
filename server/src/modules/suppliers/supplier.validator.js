

const Joi = require('joi');

/* ================================================================================ */
/* createSupplierSchema: validation for supplier creation
/* ================================================================================ */
const createSupplierSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().max(20).allow(null, '').optional(),
  address: Joi.string().trim().max(500).allow(null, '').optional(),
  telegram: Joi.string().trim().uri().max(500).allow(null, '').optional(),
  web: Joi.string().trim().uri().max(500).allow(null, '').optional(),
  is_active: Joi.boolean().optional(),
});
/* ================================================================================ */


/* ================================================================================ */
/* updateSupplierSchema: validation for supplier updates
/* ================================================================================ */
const updateSupplierSchema = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  phone: Joi.string().trim().max(20).allow(null, '').optional(),
  address: Joi.string().trim().max(500).allow(null, '').optional(),
  telegram: Joi.string().trim().uri().max(500).allow(null, '').optional(),
  web: Joi.string().trim().uri().max(500).allow(null, '').optional(),
  is_active: Joi.boolean().optional(),
}).min(1);
/* ================================================================================ */
 

/* ================================================================================ */
/* listSuppliersQuerySchema: validation for list query params
/* ================================================================================ */
const listSuppliersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});
/* ================================================================================ */

module.exports = { createSupplierSchema, updateSupplierSchema, listSuppliersQuerySchema };