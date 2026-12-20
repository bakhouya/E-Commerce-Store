

const router = require('express').Router();

const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const { uploadSingle } = require('../../middlewares/upload.middleware');
const { createCategorySchema, updateCategorySchema, listCategoriesQuerySchema} = require('./category.validator');
const categoryController = require('./category.controller');

// Public
router.get('/active', cacheMiddleware('categories:active'), categoryController.getActiveCategories);

// Admin
router.get(
  '/',
  protect,
  requirePermission('category:read'),
  validate(listCategoriesQuerySchema, 'query'),
  cacheMiddleware((req) => `categories:list:${JSON.stringify(req.query)}`),
  categoryController.getAllCategories
);
router.get(
  '/options',
  protect,
  requirePermission('category:read'),
  cacheMiddleware('categories:options'),
  categoryController.getCategoryOptions
);
router.get(
  '/:id',
  protect,
  requirePermission('category:read'),
  cacheMiddleware((req) => `category:${req.params.id}`),
  categoryController.getCategoryById
);

// Write (with upload)
const invalidateCategoryLists = invalidateCache(['categories:list', 'categories:active', 'categories:options']);

router.post(
  '/',
  protect,
  requirePermission('category:create'),
  uploadSingle('image'),
  validate(createCategorySchema),
  invalidateCategoryLists,
  categoryController.createCategory
);

router.put(
  '/:id',
  protect,
  requirePermission('category:update'),
  uploadSingle('image'),
  validate(updateCategorySchema),
  invalidateCache(['categories:list', 'categories:active', 'categories:options', (req) => `category:${req.params.id}`]),
  categoryController.updateCategory
);

router.delete(
  '/:id',
  protect,
  requirePermission('category:delete'),
  invalidateCache(['categories:list', 'categories:active', 'categories:options', (req) => `category:${req.params.id}`]),
  categoryController.deleteCategory
);

module.exports = router;