

const Joi = require('joi');

const variantSchema = Joi.object({
  sku       : Joi.string().trim().uppercase().max(50).optional(),
  price     : Joi.number().min(0).required(),
  stock     : Joi.number().integer().min(0).default(0),
  values    : Joi.array().items(
      Joi.object({
        name    : Joi.string().trim().lowercase().max(50).required(),
        value   : Joi.string().trim().max(100).required(),
      })).max(30).optional(),
  is_default: Joi.boolean().optional(),
  is_active : Joi.boolean().optional(),
});

const createProductSchema = Joi.object({
    title         : Joi.string().trim().min(2).max(100).required(),
    description   : Joi.string().trim().max(500).allow(null, '').optional(),
    details       : Joi.string().trim().max(5000).allow(null, '').optional(),
    supplier      : Joi.string().trim().allow(null, '').optional(),
    categories    : Joi.array().items(Joi.string().trim()).optional(),
    tags          : Joi.array().items(Joi.string().trim().max(50)).max(20).optional(),
    has_variant   : Joi.boolean().optional(),
    is_active     : Joi.boolean().optional(),
    variants      : Joi.array().items(variantSchema).min(1).required(),
})

const updateProductSchema = Joi.object({
    title       : Joi.string().trim().min(2).max(100).optional(),
    description : Joi.string().trim().max(500).allow(null, '').optional(),
    details     : Joi.string().trim().max(5000).allow(null, '').optional(),
    supplier    : Joi.string().trim().allow(null, '').optional(),
    categories  : Joi.array().items(Joi.string().trim()).optional(),
    tags        : Joi.array().items(Joi.string().trim().max(50)).max(20).optional(),
    has_variant : Joi.boolean().optional(),
    is_active   : Joi.boolean().optional(),
    variants    : Joi.array().items(variantSchema).optional(),
}).min(1);

const listProductsQuerySchema = Joi.object({
    page          : Joi.number().integer().min(1).optional(),
    limit         : Joi.number().integer().min(1).max(100).optional(),
    search        : Joi.string().trim().max(100).optional(),
    category      : Joi.string().trim().optional(),
    supplier      : Joi.string().trim().optional(),
    has_variant   : Joi.boolean().optional(),
    is_active     : Joi.boolean().optional(),
    minPrice: Joi.number().min(0).optional(),  
    maxPrice: Joi.number().min(0).optional(),

}).unknown(true);

module.exports = { createProductSchema, updateProductSchema, listProductsQuerySchema };