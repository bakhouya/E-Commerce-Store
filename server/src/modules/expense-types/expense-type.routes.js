

const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const { uploadSingle }                      = require('../../middlewares/upload.middleware');
const expenseTypeController                 = require('./expense-type.controller');
const {
  createExpenseTypeSchema,
  updateExpenseTypeSchema,
  listExpenseTypesQuerySchema } = require('./expense-type.validator');




// ================================================================================
// Active expense types: admin only
// ================================================================================
router.get(
  '/active',
  protect,
  requirePermission('expense:read'),
  cacheMiddleware('expense-types:active'),
  expenseTypeController.getActiveExpenseTypes
);
// ================================================================================


// ================================================================================
// Admin routes
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('expense-type:read'),
  validate(listExpenseTypesQuerySchema, 'query'),
  cacheMiddleware((req) => `expense-types:list:${JSON.stringify(req.query)}`),
  expenseTypeController.getAllExpenseTypes
);
router.get(
  '/:id',
  protect,
  requirePermission('expense-type:read'),
  cacheMiddleware((req) => `expense-type:${req.params.id}`),
  expenseTypeController.getExpenseTypeById
);
// ================================================================================


// ================================================================================
// Write routes: invalidate cache
// ================================================================================
router.post(
  '/',
  protect,
  requirePermission('expense-type:create'),
  uploadSingle('image'),
  validate(createExpenseTypeSchema),
  invalidateCache(['expense-types:list', 'expense-types:active']),
  expenseTypeController.createExpenseType
);
router.put(
  '/:id',
  protect,
  requirePermission('expense-type:update'),
  uploadSingle('image'),
  validate(updateExpenseTypeSchema),
  invalidateCache(['expense-types:list', 'expense-types:active', (req) => `expense-type:${req.params.id}`]),
  expenseTypeController.updateExpenseType
);
// ================================================================================


module.exports = router;