


const router = require('express').Router();

const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const { uploadSingle } = require('../../middlewares/upload.middleware');
const { createServiceSchema, updateServiceSchema, listServicesQuerySchema } = require('./service.validator');
const serviceController = require('./service.controller');

// Public
router.get('/active', cacheMiddleware('services:active'), serviceController.getActiveServices);

// Admin
router.get(
  '/',
  protect,
  requirePermission('service:read'),
  validate(listServicesQuerySchema, 'query'),
  cacheMiddleware((req) => `services:list:${JSON.stringify(req.query)}`),
  serviceController.getAllServices
);

router.get(
  '/:id',
  protect,
  requirePermission('service:read'),
  cacheMiddleware((req) => `service:${req.params.id}`),
  serviceController.getServiceById
);

// Write (with upload)
const invalidateServiceLists = invalidateCache(['services:list', 'services:active']);

router.post(
  '/',
  protect,
  requirePermission('service:create'),
  uploadSingle('image'),
  validate(createServiceSchema),
  invalidateServiceLists,
  serviceController.createService
);

router.put(
  '/:id',
  protect,
  requirePermission('service:update'),
  uploadSingle('image'),
  validate(updateServiceSchema),
  invalidateCache(['services:list', 'services:active', (req) => `service:${req.params.id}`]),
  serviceController.updateService
);

router.delete(
  '/:id',
  protect,
  requirePermission('service:delete'),
  invalidateCache(['services:list', 'services:active', (req) => `service:${req.params.id}`]),
  serviceController.deleteService
);

module.exports = router;