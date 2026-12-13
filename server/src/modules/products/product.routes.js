

const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const { uploadMultiple }                    = require('../../middlewares/upload.middleware');
const parseJsonFields                       = require('../../middlewares/parseJsonFields.middleware');
const productController                     = require('./product.controller');

const { createProductSchema, updateProductSchema, listProductsQuerySchema } = require('./product.validator');

const jsonFields = ['categories', 'tags', 'variants'];

// ================================================================================
// Public routes
// ================================================================================
router.get(
  '/active',
  validate(listProductsQuerySchema, 'query'),
  cacheMiddleware((req) => `products:active:${JSON.stringify(req.query)}`),
  productController.getActiveProducts
);
router.get(
  '/public/:id',
  cacheMiddleware((req) => `product:public:${req.params.id}`),
  productController.getPublicProductById
);
// ================================================================================
// Admin routes
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('product:read'),
  validate(listProductsQuerySchema, 'query'),
  cacheMiddleware((req) => `products:list:${JSON.stringify(req.query)}`),
  productController.getAllProducts
);
router.get(
  '/without-offer',
  protect,
  requirePermission('product:read'),
  cacheMiddleware('products:without-offer'),
  productController.getProductsWithoutOffer
);
router.get(
  '/:id',
  protect,
  requirePermission('product:read'),
  cacheMiddleware((req) => `product:${req.params.id}`),
  productController.getProductById
);
// ================================================================================
// Write routes
// ================================================================================
const invalidateProductLists = invalidateCache(['products:list', 'products:active']);
router.post(
  '/',
  protect,
  requirePermission('product:create'),
  uploadMultiple('images', 10),
  parseJsonFields(jsonFields),
  validate(createProductSchema),
  invalidateProductLists,
  productController.createProduct
);
router.put(
  '/:id',
  protect,
  requirePermission('product:update'),
  uploadMultiple('images', 10),
  parseJsonFields(jsonFields),
  validate(updateProductSchema),
  invalidateCache([
    'products:list',
    'products:active',
    'products:without-offer',
    (req) => `product:${req.params.id}`,
    (req) => `product:public:${req.params.id}`,  
  ]),
  productController.updateProduct
);
router.delete(
  '/:id',
  protect,
  requirePermission('product:delete'),
  invalidateCache([
    'products:list',
    'products:active',
    'products:without-offer',
    (req) => `product:${req.params.id}`,
    (req) => `product:public:${req.params.id}`,  
  ]),
  productController.deleteProduct
);

module.exports = router;