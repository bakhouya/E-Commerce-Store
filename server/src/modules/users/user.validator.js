

const Joi = require('joi');

// ================================================================================
// createUserSchema: validation for admin user creation
// --------------------------------------------------------------------------------
// Why?
//   - Admins can create users with a role and active flag.
//   - Password follows the same rules as registration.
// ================================================================================
const createUserSchema = Joi.object({
  username: Joi.string().trim().lowercase().min(3).max(30).pattern(/^[a-z0-9_]+$/).required(),
  email: Joi.string().email().lowercase().required(),
  password: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required(),
  full_name: Joi.string().trim().max(100).optional(),
  phone: Joi.string().trim().max(20).optional(),
  role: Joi.string().trim().optional(),          
  is_active: Joi.boolean().optional(),
});

// ================================================================================
// updateUserSchema: validation for admin user updates
// --------------------------------------------------------------------------------
// Why?
//   - Admins can update profile fields and activation status.
//   - No password change here (use /me/password for that).
// ================================================================================
const updateUserSchema = Joi.object({
  full_name: Joi.string().trim().max(100).optional(),
  phone: Joi.string().trim().max(20).optional(),
  avatar: Joi.string().trim().uri().max(500).optional(),
  email: Joi.string().email().lowercase().optional(),
  is_active: Joi.boolean().optional(),
}).min(1);

// ================================================================================
// listUsersQuerySchema: validation for list query params
// --------------------------------------------------------------------------------
// Why?
//   - Limits page/limit to safe ranges and validates optional filters.
// ================================================================================
const listUsersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
  role: Joi.string().trim().max(50).optional(),
});

module.exports = { createUserSchema, updateUserSchema, listUsersQuerySchema };