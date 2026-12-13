

const router = require('express').Router();

const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const {
  createSupplierSchema,
  updateSupplierSchema,
  listSuppliersQuerySchema,
} = require('./supplier.validator');
const supplierController = require('./supplier.controller');

/* ================================================================================ */
/* Public routes
/* ================================================================================ */
router.get('/active', cacheMiddleware('suppliers:active'), supplierController.getActiveSuppliers);
/* ================================================================================ */


/* ================================================================================ */
/* Admin routes
/* ================================================================================ */
router.get(
  '/',
  protect,
  requirePermission('supplier:read'),
  validate(listSuppliersQuerySchema, 'query'),
  cacheMiddleware((req) => `suppliers:list:${JSON.stringify(req.query)}`),
  supplierController.getAllSuppliers
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.get(
  '/options',
  protect,
  requirePermission('supplier:read'),
  cacheMiddleware('suppliers:options'),
  supplierController.getSupplierOptions
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.get(
  '/:id',
  protect,
  requirePermission('supplier:read'),
  cacheMiddleware((req) => `supplier:${req.params.id}`),
  supplierController.getSupplierById
);
/* ================================================================================ */



/* ================================================================================ */
// Write routes — invalidate cache
/* ================================================================================ */
const invalidateSupplierLists = invalidateCache(['suppliers:list', 'suppliers:active', 'suppliers:options']);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.post(
  '/',
  protect,
  requirePermission('supplier:create'),
  validate(createSupplierSchema),
  invalidateSupplierLists,
  supplierController.createSupplier
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.put(
  '/:id',
  protect,
  requirePermission('supplier:update'),
  validate(updateSupplierSchema),
  invalidateCache(['suppliers:list', 'suppliers:active', 'suppliers:options', (req) => `supplier:${req.params.id}`]),
  supplierController.updateSupplier
);
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
router.delete(
  '/:id',
  protect,
  requirePermission('supplier:delete'),
  invalidateCache(['suppliers:list', 'suppliers:active', 'suppliers:options', (req) => `supplier:${req.params.id}`]),
  supplierController.deleteSupplier
);
/* ================================================================================ */

module.exports = router;