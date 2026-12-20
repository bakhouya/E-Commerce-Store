

const Joi = require('joi');

/* ================================================================================
 * createExpenseSchema: validation for expense creation
 * ================================================================================ */
const createExpenseSchema = Joi.object({
  expenseType: Joi.string().hex().length(24).required(),
  amount: Joi.number().positive().precision(2).required(),
  description: Joi.string().trim().max(500).optional(),
  date: Joi.date().iso().optional(),
  payment_method: Joi.string().valid('cash', 'card', 'cod', 'bank_transfer').optional(),
  notes: Joi.string().trim().max(1000).allow(null, '').optional(),
});

/* ================================================================================
 * updateExpenseSchema: validation for expense updates
 * ================================================================================ */
const updateExpenseSchema = Joi.object({
  expenseType: Joi.string().hex().length(24).optional(),
  amount: Joi.number().positive().precision(2).optional(),
  description: Joi.string().trim().max(500).optional(),
  date: Joi.date().iso().optional(),
  payment_method: Joi.string().valid('cash', 'card', 'cod', 'bank_transfer').optional(),
  notes: Joi.string().trim().max(1000).allow(null, '').optional(),
}).min(1);

/* ================================================================================
 * listExpensesQuerySchema: validation for list query params
 * ================================================================================ */
const listExpensesQuerySchema = Joi.object({
  page: Joi.number().integer().min(1).optional(),
  limit: Joi.number().integer().min(1).max(100).optional(),
  expenseType: Joi.string().hex().length(24).optional(),
  status: Joi.string().valid('completed', 'pending', 'cancelled').optional(),
  payment_method: Joi.string().valid('cash', 'card', 'cod', 'bank_transfer').optional(),
  date_from: Joi.date().iso().optional(),
  date_to: Joi.date().iso().optional(),
  search: Joi.string().trim().max(100).optional(),
});

module.exports = { createExpenseSchema, updateExpenseSchema, listExpensesQuerySchema };