

const Joi = require('joi');

// ================================================================================
// createCitySchema: validation for city creation
// ================================================================================
const createCitySchema = Joi.object({
  title: Joi.string().trim().min(2).max(50).required(),
  is_active: Joi.boolean().optional(),
});
// ================================================================================


// ================================================================================
// updateCitySchema: validation for city updates
// ================================================================================
const updateCitySchema = Joi.object({
  title: Joi.string().trim().min(2).max(50).optional(),
  is_active: Joi.boolean().optional(),
}).min(1);
// ================================================================================


// ================================================================================
// listCitiesQuerySchema: validation for list query params
// ================================================================================
const listCitiesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});
// ================================================================================


module.exports = { createCitySchema, updateCitySchema, listCitiesQuerySchema };