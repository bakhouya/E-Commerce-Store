

const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const refundController                      = require('./refund.controller');
const { createRefundSchema, updateRefundSchema, listRefundsQuerySchema } = require('./refund.validator');




/* ================================================================================
 * Read routes — cached, permission-protected
 * ================================================================================ */
router.get(
  '/',
  protect,
  requirePermission('refund:read'),
  validate(listRefundsQuerySchema, 'query'),
  cacheMiddleware((req) => `refunds:list:${JSON.stringify(req.query)}`),
  refundController.getAllRefunds
);
router.get(
  '/:id',
  protect,
  requirePermission('refund:read'),
  cacheMiddleware((req) => `refund:${req.params.id}`),
  refundController.getRefundById
);
/* ================================================================================ */



/* ================================================================================
 * Write routes — invalidate cache
 * ================================================================================ */
const invalidateRefundLists = invalidateCache(['refunds:list']);

router.post(
  '/',
  protect,
  requirePermission('refund:create'),
  validate(createRefundSchema),
  invalidateRefundLists,
  refundController.createRefund
);
router.put(
  '/:id',
  protect,
  requirePermission('refund:update'),
  validate(updateRefundSchema),
  invalidateCache(['refunds:list', (req) => `refund:${req.params.id}`]),
  refundController.updateRefund
);
router.patch(
  '/:id/cancel',
  protect,
  requirePermission('refund:update'),
  invalidateCache(['refunds:list', (req) => `refund:${req.params.id}`]),
  refundController.cancelRefund
);
router.delete(
  '/:id',
  protect,
  requirePermission('refund:delete'),
  invalidateCache(['refunds:list', (req) => `refund:${req.params.id}`]),
  refundController.deleteRefund
);
/* ================================================================================ */


module.exports = router;