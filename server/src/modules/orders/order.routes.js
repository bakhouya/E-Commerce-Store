


const router = require('express').Router();

const { protect, requirePermission, optionalAuth } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const { createOrderSchema, updateStatusSchema, listOrdersQuerySchema, updateOrderSchema } = require('./order.validator');
const orderController = require('./order.controller');

// ================================================================================
// Public routes
// ================================================================================
// Guest or user can create an order (from cart)
router.post('/', optionalAuth, validate(createOrderSchema), orderController.createOrder);

// Track order by code (public)
router.get('/track/:code', cacheMiddleware((req) => `order:track:${req.params.code}`), orderController.getOrderByTracking);

// ================================================================================
// Admin routes
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('order:read'),
  validate(listOrdersQuerySchema, 'query'),
  cacheMiddleware((req) => `orders:list:${JSON.stringify(req.query)}`),
  orderController.getAllOrders
);

router.get(
  '/:id',
  protect,
  requirePermission('order:read'),
  cacheMiddleware((req) => `order:${req.params.id}`),
  orderController.getOrderById
);

router.put(
  '/:id',
  protect,
  requirePermission('order:update'),
  validate(updateOrderSchema),
  invalidateCache(['orders:list', (req) => `order:${req.params.id}`, (req) => `order:track:${req.params.id}`]),
  orderController.updateOrder
);

router.put(
  '/:id/status',
  protect,
  requirePermission('order:update'),
  validate(updateStatusSchema),
  invalidateCache(['orders:list', (req) => `order:${req.params.id}`]),
  orderController.updateOrderStatus
);

router.delete(
  '/:id',
  protect,
  requirePermission('order:delete'),
  invalidateCache(['orders:list', (req) => `order:${req.params.id}`]),
  orderController.deleteOrder
);

router.get('/:id/invoice', orderController.getInvoice);

module.exports = router;