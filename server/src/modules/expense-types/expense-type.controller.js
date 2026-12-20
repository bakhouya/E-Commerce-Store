

const asyncHandler              = require('../../utils/asyncHandler');
const ApiResponse               = require('../../utils/ApiResponse');
const expenseTypeService        = require('./expense-type.service');



const getAllExpenseTypes = asyncHandler(async (req, res) => {
  const result = await expenseTypeService.getAllExpenseTypes(req.query);
  return ApiResponse.success(res, result);
});

const getExpenseTypeById = asyncHandler(async (req, res) => {
  const expenseType = await expenseTypeService.getExpenseTypeById(req.params.id);
  return ApiResponse.success(res, { expenseType });
});

const getActiveExpenseTypes = asyncHandler(async (req, res) => {
  const expenseTypes = await expenseTypeService.getActiveExpenseTypes();
  return ApiResponse.success(res, { expenseTypes });
});

const createExpenseType = asyncHandler(async (req, res) => {
  const expenseType = await expenseTypeService.createExpenseType(req.body, req.file, req, req.user);
  return ApiResponse.success(res, { expenseType }, 201, 'Type de dépense créé avec succès.');
});

const updateExpenseType = asyncHandler(async (req, res) => {
  const expenseType = await expenseTypeService.updateExpenseType(req.params.id, req.body, req.file, req, req.user);
  return ApiResponse.success(res, { expenseType }, 200, 'Type de dépense mis à jour avec succès.');
});

module.exports = {
  getAllExpenseTypes,
  getExpenseTypeById,
  getActiveExpenseTypes,
  createExpenseType,
  updateExpenseType,
};



