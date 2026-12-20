

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const transactionService = require('./transaction.service');

const getAllTransactions = asyncHandler(async (req, res) => {
  const result = await transactionService.getAllTransactions(req.query);
  return ApiResponse.success(res, result);
});

const getTransactionById = asyncHandler(async (req, res) => {
  const transaction = await transactionService.getTransactionById(req.params.id);
  return ApiResponse.success(res, { transaction });
});

const getTotals = asyncHandler(async (req, res) => {
  const totals = await transactionService.getTotals(req.query);
  return ApiResponse.success(res, { totals });
});

const getTransactionsByReference = asyncHandler(async (req, res) => {
  const transactions = await transactionService.getTransactionsByReference(
    req.params.referenceId,
    req.params.referenceModel
  );
  return ApiResponse.success(res, { transactions });
});

const updateTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.updateTransaction(
    req.params.id,
    req.body,
    req,
    req.user
  );
  return ApiResponse.success(res, { transaction }, 200, 'Transaction mise à jour avec succès.');
});

const cancelTransaction = asyncHandler(async (req, res) => {
  const transaction = await transactionService.cancelTransaction(req.params.id, req, req.user);
  return ApiResponse.success(res, { transaction }, 200, 'Transaction annulée avec succès.');
});

const deleteTransaction = asyncHandler(async (req, res) => {
  await transactionService.deleteTransaction(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Transaction supprimée avec succès.');
});

module.exports = {
  getAllTransactions,
  getTransactionById,
  getTotals,
  getTransactionsByReference,
  updateTransaction,
  cancelTransaction,
  deleteTransaction,
};