

const cache = require('../config/cache');

/* ================================================================================
 * invalidateTransactionCache: clear all transaction-related caches
 * --------------------------------------------------------------------------------
 * Why?
 *   - Any expense, order, or refund change affects transaction totals and lists.
 *   - Call this after create/update/cancel/delete on expense, order, or refund.
 * ================================================================================ */
const invalidateTransactionCache = () => {
  const keys = cache.keys();
  keys.forEach((key) => {
    if (
      key.startsWith('transactions:list') ||
      key.startsWith('transactions:totals') ||
      key.startsWith('transaction:')
    ) {
      cache.del(key);
    }
  });
};

module.exports = { invalidateTransactionCache };