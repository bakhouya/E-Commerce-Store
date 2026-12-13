


const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const categoryService   = require('./category.service');

const getAllCategories = asyncHandler(async (req, res) => {
  const result = await categoryService.getAllCategories(req.query);
  return ApiResponse.success(res, result);
});

const getCategoryById = asyncHandler(async (req, res) => {
  const category = await categoryService.getCategoryById(req.params.id);
  return ApiResponse.success(res, { category });
});

const getActiveCategories = asyncHandler(async (req, res) => {
  const categories = await categoryService.getActiveCategories();
  return ApiResponse.success(res, { categories });
});

const createCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.createCategory(req.body, req.file, req, req.user);
  return ApiResponse.success(res, { category }, 201, 'Catégorie créée avec succès.');
});

const updateCategory = asyncHandler(async (req, res) => {
  const category = await categoryService.updateCategory(req.params.id, req.body, req.file, req, req.user);
  return ApiResponse.success(res, { category }, 200, 'Catégorie mise à jour avec succès.');
});

const deleteCategory = asyncHandler(async (req, res) => {
  await categoryService.deleteCategory(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Catégorie supprimée avec succès.');
});

const getCategoryOptions = asyncHandler(async (req, res) => {
  const categories = await categoryService.getCategoryOptions();
  return ApiResponse.success(res, { categories });
});

module.exports = {
  getAllCategories,
  getCategoryById,
  getActiveCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryOptions,
};