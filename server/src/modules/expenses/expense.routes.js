

const router                                = require('express').Router();
const { protect, requirePermission }        = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache }  = require('../../middlewares/cache.middleware');
const validate                              = require('../../middlewares/validate.middleware');
const expenseController                     = require('./expense.controller');
const { createExpenseSchema, updateExpenseSchema, listExpensesQuerySchema } = require('./expense.validator');


/* ================================================================================
 * Read routes — cached, permission-protected
 * ================================================================================ */
router.get(
  '/',
  protect,
  requirePermission('expense:read'),
  validate(listExpensesQuerySchema, 'query'),
  cacheMiddleware((req) => `expenses:list:${JSON.stringify(req.query)}`),
  expenseController.getAllExpenses
);
router.get(
  '/:id',
  protect,
  requirePermission('expense:read'),
  cacheMiddleware((req) => `expense:${req.params.id}`),
  expenseController.getExpenseById
);
/* ================================================================================ */



/* ================================================================================
 * Write routes — invalidate cache
 * ================================================================================ */
const invalidateExpenseLists = invalidateCache(['expenses:list']);

router.post(
  '/',
  protect,
  requirePermission('expense:create'),
  validate(createExpenseSchema),
  invalidateExpenseLists,
  expenseController.createExpense
);

router.put(
  '/:id',
  protect,
  requirePermission('expense:update'),
  validate(updateExpenseSchema),
  invalidateCache(['expenses:list', (req) => `expense:${req.params.id}`]),
  expenseController.updateExpense
);

router.patch(
  '/:id/cancel',
  protect,
  requirePermission('expense:update'),
  invalidateCache(['expenses:list', (req) => `expense:${req.params.id}`]),
  expenseController.cancelExpense
);

router.delete(
  '/:id',
  protect,
  requirePermission('expense:delete'),
  invalidateCache(['expenses:list', (req) => `expense:${req.params.id}`]),
  expenseController.deleteExpense
);
/* ================================================================================ */

module.exports = router;