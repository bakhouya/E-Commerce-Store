

const Joi = require('joi');

/* ================================================================================
 * createRoleSchema: validation for role creation
 * ================================================================================ */
const createRoleSchema = Joi.object({
  title             : Joi.string().trim().min(2).max(100).required(),
  description       : Joi.string().trim().max(500).allow(null, '').optional(),
  permissions       : Joi.array().items(Joi.string().hex().length(24)).optional(),
  is_active         : Joi.boolean().optional(),
});

/* ================================================================================
 * updateRoleSchema: validation for role updates
 * ================================================================================ */
const updateRoleSchema = Joi.object({
  title         : Joi.string().trim().min(2).max(100).optional(),
  description   : Joi.string().trim().max(500).allow(null, '').optional(),
  permissions   : Joi.array().items(Joi.string().hex().length(24)).optional(),
  is_active     : Joi.boolean().optional(),
}).min(1);

/* ================================================================================
 * listRolesQuerySchema: validation for list query params
 * ================================================================================ */
const listRolesQuerySchema = Joi.object({
  page          : Joi.number().integer().min(1).optional(),
  limit         : Joi.number().integer().min(1).max(100).optional(),
  search        : Joi.string().trim().max(100).optional(),
  is_active     : Joi.boolean().optional(),
  is_system     : Joi.boolean().optional(),
});

module.exports = { createRoleSchema, updateRoleSchema, listRolesQuerySchema };