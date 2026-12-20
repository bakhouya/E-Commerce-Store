

const router                                = require('express').Router() ;
const offerController                       = require('./offer.controller') ;
const { protect, requirePermission }        = require('../auth/auth.middleware') ;
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware') ;
const validate                              = require('../../middlewares/validate.middleware') ;
const { createOfferSchema, updateOfferSchema, listOffersQuerySchema } = require('./offer.validator') ;


// ================================================================================
// Public routes
// ================================================================================
router.get('/active', cacheMiddleware('offers:active'), offerController.getActiveOffers);

router.get(
  '/active/product/:productId',
  cacheMiddleware((req) => `offers:active:product:${req.params.productId}`),
  offerController.getActiveOffersByProduct
);

router.get(
  '/active/:id',
  cacheMiddleware((req) => `offers:active:${req.params.id}`),
  offerController.getActiveOfferById
);

// ================================================================================
// Admin routes
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('offer:read'),
  validate(listOffersQuerySchema, 'query'),
  cacheMiddleware((req) => `offers:list:${JSON.stringify(req.query)}`),
  offerController.getAllOffers
);

router.get(
  '/:id',
  protect,
  requirePermission('offer:read'),
  cacheMiddleware((req) => `offer:${req.params.id}`),
  offerController.getOfferById
);

// ================================================================================
// Write routes — invalidate cache
// ================================================================================
const invalidateOfferLists = invalidateCache(['offers:list', 'offers:active', 'products:without-offer' ]);

router.post(
  '/',
  protect,
  requirePermission('offer:create'),
  validate(createOfferSchema),
  invalidateOfferLists,
  offerController.createOffer
);

router.put(
  '/:id',
  protect,
  requirePermission('offer:update'),
  validate(updateOfferSchema),
  invalidateCache(['offers:list', 'offers:active', 'products:without-offer', (req) => `offer:${req.params.id}`]),
  offerController.updateOffer
);

router.delete(
  '/:id',
  protect,
  requirePermission('offer:delete'),
  invalidateCache(['offers:list', 'offers:active', 'products:without-offer', (req) => `offer:${req.params.id}`]),
  offerController.deleteOffer
);

module.exports = router;