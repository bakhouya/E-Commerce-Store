

const Joi = require('joi');

// ================================================================================
// listTransactionsQuerySchema: validation for list query params
// ================================================================================
const listTransactionsQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  type: Joi.string().valid('income', 'expense').optional(),
  source: Joi.string().valid('order', 'refund', 'expense').optional(),
  status: Joi.string().valid('completed', 'pending', 'cancelled').optional(),
  payment_method: Joi.string().valid('cash', 'card', 'cod', 'bank_transfer').optional(),
  date_from: Joi.date().iso().optional(),
  date_to: Joi.date().iso().optional(),
  reference: Joi.string().hex().length(24).optional(),
  referenceModel: Joi.string().valid('Order', 'Refund', 'Expense').optional(),
  search: Joi.string().trim().max(100).optional(),
});

// ================================================================================
// totalsQuerySchema: validation for totals query params
// ================================================================================
const totalsQuerySchema = Joi.object({
  startDate: Joi.date().iso().optional(),
  endDate: Joi.date().iso().optional(),
});

// ================================================================================
// updateTransactionSchema: validation for manual transaction updates (admin)
// --------------------------------------------------------------------------------
// Why?
//   - Only description, notes, status, payment_method can be updated.
//   - Amounts (debit/credit), type, source, reference are immutable.
// ================================================================================
const updateTransactionSchema = Joi.object({
  description: Joi.string().trim().max(500).optional(),
  notes: Joi.string().trim().max(1000).allow(null, '').optional(),
  status: Joi.string().valid('completed', 'pending', 'cancelled').optional(),
  payment_method: Joi.string().valid('cash', 'card', 'cod', 'bank_transfer').optional(),
}).min(1);

module.exports = {
  listTransactionsQuerySchema,
  totalsQuerySchema,
  updateTransactionSchema,
};