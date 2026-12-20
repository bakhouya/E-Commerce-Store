

const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware }                   = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const { trackSchema, listVisitorsQuerySchema, statsQuerySchema } = require('./visitor.validator');
const visitorController                     = require('./visitor.controller');



/* ================================================================================ */
/* Public route (tracking)
/* ================================================================================ */
router.post('/track', validate(trackSchema), visitorController.trackVisit);
/* ================================================================================ */


/* ================================================================================ */
/* Admin routes
/* ================================================================================ */
router.get(
  '/',
  protect,
  requirePermission('visitor:read'),
  validate(listVisitorsQuerySchema, 'query'),
  cacheMiddleware((req) => `visitors:list:${JSON.stringify(req.query)}`),
  visitorController.getAllVisitors
);

router.get(
  '/stats',
  protect,
  requirePermission('visitor:read'),
  validate(statsQuerySchema, 'query'),
  cacheMiddleware((req) => `visitors:stats:${req.query.days || 7}`),
  visitorController.getVisitorStats
);

router.get(
  '/:id',
  protect,
  requirePermission('visitor:read'),
  cacheMiddleware((req) => `visitor:${req.params.id}`),
  visitorController.getVisitorById
);
/* ================================================================================ */

module.exports = router;