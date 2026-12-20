

const router = require('express').Router();

const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const {createCitySchema, updateCitySchema, listCitiesQuerySchema} = require('./city.validator');
const cityController = require('./city.controller');

// ================================================================================
// Public routes
// ================================================================================
// Active cities (title only) — cached, no auth
router.get('/active', cacheMiddleware('cities:active'), cityController.getActiveCities);

// ================================================================================
// Admin routes
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('city:read'),
  validate(listCitiesQuerySchema, 'query'),
  cacheMiddleware((req) => `cities:list:${JSON.stringify(req.query)}`),
  cityController.getAllCities
);

router.get(
  '/:id',
  protect,
  requirePermission('city:read'),
  cacheMiddleware((req) => `city:${req.params.id}`),
  cityController.getCityById
);

// ================================================================================
// Write routes — invalidate cache
// ================================================================================
const invalidateCityLists = invalidateCache(['cities:list', 'cities:active']);

router.post(
  '/',
  protect,
  requirePermission('city:create'),
  validate(createCitySchema),
  invalidateCityLists,
  cityController.createCity
);

router.put(
  '/:id',
  protect,
  requirePermission('city:update'),
  validate(updateCitySchema),
  invalidateCache(['cities:list', 'cities:active', (req) => `city:${req.params.id}`]),
  cityController.updateCity
);

router.delete(
  '/:id',
  protect,
  requirePermission('city:delete'),
  invalidateCache(['cities:list', 'cities:active', (req) => `city:${req.params.id}`]),
  cityController.deleteCity
);

module.exports = router;

