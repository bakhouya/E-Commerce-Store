

const router = require('express').Router();

const { protect, requirePermission } = require('../auth/auth.middleware');
const { cacheMiddleware, invalidateCache } = require('../../middlewares/cache.middleware');
const validate = require('../../middlewares/validate.middleware');
const {
  listTransactionsQuerySchema,
  totalsQuerySchema,
  updateTransactionSchema,
} = require('./transaction.validator');
const transactionController = require('./transaction.controller');

// ================================================================================
// Read routes — cached, permission-protected
// ================================================================================
router.get(
  '/',
  protect,
  requirePermission('transaction:read'),
  validate(listTransactionsQuerySchema, 'query'),
  cacheMiddleware((req) => `transactions:list:${JSON.stringify(req.query)}`),
  transactionController.getAllTransactions
);
router.get(
  '/totals',
  protect,
  requirePermission('transaction:read'),
  validate(totalsQuerySchema, 'query'),
  cacheMiddleware((req) => `transactions:totals:${JSON.stringify(req.query)}`),
  transactionController.getTotals
);
router.get(
  '/reference/:referenceModel/:referenceId',
  protect,
  requirePermission('transaction:read'),
  transactionController.getTransactionsByReference
);
router.get(
  '/:id',
  protect,
  requirePermission('transaction:read'),
  cacheMiddleware((req) => `transaction:${req.params.id}`),
  transactionController.getTransactionById
);

// ================================================================================
// Write routes — invalidate cache
// ================================================================================
// const invalidateTransactionLists = invalidateCache(['transactions:list', 'transactions:totals']);

router.put(
  '/:id',
  protect,
  requirePermission('transaction:update'),
  validate(updateTransactionSchema),
  invalidateCache([
    'transactions:list',
    'transactions:totals',
    (req) => `transaction:${req.params.id}`,
  ]),
  transactionController.updateTransaction
);
router.patch(
  '/:id/cancel',
  protect,
  requirePermission('transaction:update'),
  invalidateCache([
    'transactions:list',
    'transactions:totals',
    (req) => `transaction:${req.params.id}`,
  ]),
  transactionController.cancelTransaction
);
router.delete(
  '/:id',
  protect,
  requirePermission('transaction:delete'),
  invalidateCache([
    'transactions:list',
    'transactions:totals',
    (req) => `transaction:${req.params.id}`,
  ]),
  transactionController.deleteTransaction
);

module.exports = router;