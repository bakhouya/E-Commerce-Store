

const asyncHandler              = require('../../utils/asyncHandler');
const ApiResponse               = require('../../utils/ApiResponse');
const expenseService            = require('./expense.service');


/* ================================================================================ */
/* ================================================================================ */
const getAllExpenses = asyncHandler(async (req, res) => {
  const result = await expenseService.getAllExpenses(req.query);
  return ApiResponse.success(res, result);
});
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const getExpenseById = asyncHandler(async (req, res) => {
  const expense = await expenseService.getExpenseById(req.params.id);
  return ApiResponse.success(res, { expense });
});
/* ================================================================================ */
/* ================================================================================ */
/* ================================================================================ */
const createExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.createExpense(req.body, req, req.user);
  return ApiResponse.success(res, { expense }, 201, 'Dépense créée avec succès.');
});
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const updateExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.updateExpense(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { expense }, 200, 'Dépense mise à jour avec succès.');
});
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const cancelExpense = asyncHandler(async (req, res) => {
  const expense = await expenseService.cancelExpense(req.params.id, req, req.user);
  return ApiResponse.success(res, { expense }, 200, 'Dépense annulée avec succès.');
});
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const deleteExpense = asyncHandler(async (req, res) => {
  await expenseService.deleteExpense(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Dépense supprimée avec succès.');
});
/* ================================================================================ */

module.exports = {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  cancelExpense,
  deleteExpense,
};