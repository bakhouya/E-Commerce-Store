

const Joi = require('joi');

const objectId = Joi.string().trim().length(24).hex();

const addItemSchema = Joi.object({
  product: objectId.required(),
  variant: objectId.required(),
  quantity: Joi.number().integer().min(1).max(99).default(1),
});

const updateItemSchema = Joi.object({
  operation: Joi.string().valid('increment', 'decrement').required(),
  amount: Joi.number().integer().min(1).max(99).default(1),
});

const mergeCartSchema = Joi.object({
  session_id: Joi.string().trim().required(),
});

module.exports = { addItemSchema, updateItemSchema, mergeCartSchema };