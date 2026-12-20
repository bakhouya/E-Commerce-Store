

// ================================================================================
// ================================================================================
const Joi = require('joi');
const slugPattern = /^[a-z0-9-]+$/;
// ================================================================================



// ================================================================================
// ================================================================================
const createCategorySchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  slug: Joi.string().trim().lowercase().pattern(slugPattern).max(100).optional(),
  description: Joi.string().trim().max(500).optional(),
  is_active: Joi.boolean().optional(),
});
// ================================================================================



// ================================================================================
// ================================================================================
const updateCategorySchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).optional(),
  slug: Joi.string().trim().lowercase().pattern(slugPattern).max(100).optional(),
  description: Joi.string().trim().max(500).optional(),
  image: Joi.string().trim().uri().max(500).allow(null, '').optional(), 
  is_active: Joi.boolean().optional(),
}).min(1);
// ================================================================================



// ================================================================================
// ================================================================================
const listCategoriesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});
// ================================================================================

module.exports = { createCategorySchema, updateCategorySchema, listCategoriesQuerySchema };