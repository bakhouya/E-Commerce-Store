

/* ================================================================================ */
/* ================================================================================ */
const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const orderStatusController                 = require('./order-status.controller');
const { createOrderStatusSchema, updateOrderStatusSchema, listOrderStatusesQuerySchema } = require('./order-status.validator');
/* ================================================================================ */



/* ================================================================================ */
/* Public routes
/* ================================================================================ */
router.get('/active', cacheMiddleware('order-statuses:active'), orderStatusController.getActiveOrderStatuses);
/* ================================================================================ */



/* ================================================================================ */
/* Admin routes
/* ================================================================================ */
router.get(
  '/',
  protect,
  requirePermission('order-status:read'),
  validate(listOrderStatusesQuerySchema, 'query'),
  cacheMiddleware((req) => `order-statuses:list:${JSON.stringify(req.query)}`),
  orderStatusController.getAllOrderStatuses
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.get(
  '/:id',
  protect,
  requirePermission('order-status:read'),
  cacheMiddleware((req) => `order-status:${req.params.id}`),
  orderStatusController.getOrderStatusById
);
/* ================================================================================ */


/* ================================================================================ */
/* Write routes: invalidate cache
/* ================================================================================ */
const invalidateOrderStatusLists = invalidateCache([ 'order-statuses:list', 'order-statuses:active' ]);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.post(
  '/',
  protect,
  requirePermission('order-status:create'),
  validate(createOrderStatusSchema),
  invalidateOrderStatusLists,
  orderStatusController.createOrderStatus
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.put(
  '/:id',
  protect,
  requirePermission('order-status:update'),
  validate(updateOrderStatusSchema),
  invalidateCache([ 'order-statuses:list', 'order-statuses:active', (req) => `order-status:${req.params.id}`]),
  orderStatusController.updateOrderStatus
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.delete(
  '/:id',
  protect,
  requirePermission('order-status:delete'),
  invalidateCache(['order-statuses:list', 'order-statuses:active',(req) => `order-status:${req.params.id}`]),
  orderStatusController.deleteOrderStatus
);
/* ================================================================================ */


module.exports = router;