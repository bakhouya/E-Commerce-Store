

const Joi = require('joi');

const objectId = Joi.string().trim().length(24).hex();

const createOfferSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).required(),
  description: Joi.string().trim().max(500).allow(null, '').optional(),
  image: Joi.string().trim().uri().max(500).allow(null, '').optional(),
  start_date: Joi.date().iso().required(),
  end_date: Joi.date().iso().greater(Joi.ref('start_date')).required().messages({
    'date.greater': 'La date de fin doit être après la date de début.',
  }),
  percentage: Joi.number().integer().min(1).max(99).required(),
  products: Joi.array().items(objectId).min(1).required(),
  is_active: Joi.boolean().optional(),
});

const updateOfferSchema = Joi.object({
  title: Joi.string().trim().min(2).max(100).optional(),
  description: Joi.string().trim().max(500).allow(null, '').optional(),
  image: Joi.string().trim().uri().max(500).allow(null, '').optional(),
  start_date: Joi.date().iso().optional(),
  end_date: Joi.date().iso().optional(),
  percentage: Joi.number().integer().min(1).max(99).optional(),
  products: Joi.array().items(objectId).min(1).optional(),
  is_active: Joi.boolean().optional(),
}).min(1);

const listOffersQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  search: Joi.string().trim().max(100).optional(),
  is_active: Joi.boolean().optional(),
});

module.exports = { createOfferSchema, updateOfferSchema, listOffersQuerySchema };