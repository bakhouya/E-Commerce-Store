const Joi = require('joi');

const objectId = Joi.string().trim().length(24).hex();

const orderItemSchema = Joi.object({
  product: objectId.required(),
  variant: objectId.required(),
  quantity: Joi.number().integer().min(1).max(99).required(),
});

const createOrderSchema = Joi.object({
  customer_name: Joi.string().trim().min(2).max(100).required(),
  phone: Joi.string().trim().max(20).required(),
  city: objectId.required(),
  address: Joi.string().trim().max(500).required(),
  note: Joi.string().trim().max(500).allow(null, '').optional(),
});

// ================================================================================
// updateOrderSchema: admin can update customer info + items
// --------------------------------------------------------------------------------
// Why?
//   - Admin may need to fix a phone, change the city, add/remove items, etc.
//   - If items are provided, subtotal/total are recomputed (with current offers).
// ================================================================================
const updateOrderSchema = Joi.object({
  customer_name: Joi.string().trim().min(2).max(100).optional(),
  phone: Joi.string().trim().max(20).optional(),
  city: objectId.optional(),
  address: Joi.string().trim().max(500).optional(),
  note: Joi.string().trim().max(500).allow(null, '').optional(),
  items: Joi.array().items(orderItemSchema).min(1).optional(),
}).min(1);

const updateStatusSchema = Joi.object({
  status: objectId.required(),
});

const listOrdersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  status: objectId.optional(),
  search: Joi.string().trim().max(100).optional(),
  from: Joi.date().iso().optional(),
  to: Joi.date().iso().optional(),
});

module.exports = { createOrderSchema, updateOrderSchema, updateStatusSchema, listOrdersQuerySchema };