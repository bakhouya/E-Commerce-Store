

// ================================================================================
// ================================================================================
const Joi = require('joi');
// ================================================================================

// ================================================================================
// ================================================================================
const createServiceSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(500).optional(),
  is_active: Joi.boolean().optional(),
});
// ================================================================================


// ================================================================================
// ================================================================================
const updateServiceSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(500).optional(),
  image: Joi.string().trim().uri().max(500).allow(null, '').optional(), 
  is_active: Joi.boolean().optional(),
}).min(1);
// ================================================================================


// ================================================================================
// ================================================================================
const listServicesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});
// ================================================================================

module.exports = { createServiceSchema, updateServiceSchema, listServicesQuerySchema } ;

