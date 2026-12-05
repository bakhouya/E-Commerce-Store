

const router = require('express').Router();

const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const { uploadSingle } = require('../../middlewares/upload.middleware');
const { createSliderSchema, updateSliderSchema, listSlidersQuerySchema} = require('./slider.validator');
const sliderController = require('./slider.controller');

// ================================================================================
// Public routes
// ================================================================================
router.get('/active', cacheMiddleware('sliders:active'), sliderController.getActiveSliders);

// ================================================================================
// Admin routes
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('slider:read'),
  validate(listSlidersQuerySchema, 'query'),
  cacheMiddleware((req) => `sliders:list:${JSON.stringify(req.query)}`),
  sliderController.getAllSliders
);

router.get(
  '/:id',
  protect,
  requirePermission('slider:read'),
  cacheMiddleware((req) => `slider:${req.params.id}`),
  sliderController.getSliderById
);

// ================================================================================
// Write routes — invalidate cache
// ================================================================================
const invalidateSliderLists = invalidateCache(['sliders:list', 'sliders:active']);

router.post(
  '/',
  protect,
  requirePermission('slider:create'),
  uploadSingle('image'),
  validate(createSliderSchema),
  invalidateSliderLists,
  sliderController.createSlider
);

router.put(
  '/:id',
  protect,
  requirePermission('slider:update'),
  uploadSingle('image'),
  validate(updateSliderSchema),
  invalidateCache(['sliders:list', 'sliders:active', (req) => `slider:${req.params.id}`]),
  sliderController.updateSlider
);

router.delete(
  '/:id',
  protect,
  requirePermission('slider:delete'),
  invalidateCache(['sliders:list', 'sliders:active', (req) => `slider:${req.params.id}`]),
  sliderController.deleteSlider
);

module.exports = router;
