

const Joi = require('joi');

// ================================================================================
// createSliderSchema: validation for slider creation
// --------------------------------------------------------------------------------
// Why?
//   image is uploaded via Multer (not in JSON), so it is not validated here.
// ================================================================================
const createSliderSchema = Joi.object({
  title         : Joi.string().trim().min(2).max(100).required(),
  description   : Joi.string().trim().max(500).optional(),
  link          : Joi.string().trim().uri().max(500).allow(null, '').optional(),
  order         : Joi.number().integer().min(0).optional(),
  is_active     : Joi.boolean().optional(),
});
// ================================================================================

// ================================================================================
// updateSliderSchema: validation for slider updates
// --------------------------------------------------------------------------------
// Why allow(null, '') on image?
//   - null → explicit removal of the image.
// ================================================================================
const updateSliderSchema = Joi.object({
  title         : Joi.string().trim().min(2).max(100).optional(),
  description   : Joi.string().trim().max(500).optional(),
  image         : Joi.string().trim().uri().max(500).allow(null, '').optional(),
  link          : Joi.string().trim().uri().max(500).allow(null, '').optional(),
  order         : Joi.number().integer().min(0).optional(),
  is_active     : Joi.boolean().optional(),
}).min(1);
// ================================================================================

// ================================================================================
// listSlidersQuerySchema: validation for list query params
// ================================================================================
const listSlidersQuerySchema = Joi.object({
  page      : Joi.number().integer().min(1).optional(),
  limit     : Joi.number().integer().min(1).max(100).optional(),
  search    : Joi.string().trim().max(100).optional(),
  is_active : Joi.boolean().optional(),
});
// ================================================================================

module.exports = { createSliderSchema, updateSliderSchema, listSlidersQuerySchema };
