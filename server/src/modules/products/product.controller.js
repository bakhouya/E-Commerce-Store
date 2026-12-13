
const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const productService    = require('./product.service');

const getAllProducts = asyncHandler(async (req, res) => {
  const result = await productService.getAllProducts(req.query);
  return ApiResponse.success(res, result);
});

const getProductById = asyncHandler(async (req, res) => {
  const product = await productService.getProductById(req.params.id);
  return ApiResponse.success(res, { product });
});

const getActiveProducts = asyncHandler(async (req, res) => {
  const result = await productService.getActiveProducts(req.query);
  return ApiResponse.success(res, result);
});
// ================================================================================
// getPublicProductById: GET /products/public/:id (public)
// ================================================================================
const getPublicProductById = asyncHandler(async (req, res) => {
  const product = await productService.getPublicProductById(req.params.id);
  return ApiResponse.success(res, { product });
});

const createProduct = asyncHandler(async (req, res) => {
  const product = await productService.createProduct(req.body, req.files || [], req, req.user);
  return ApiResponse.success(res, { product }, 201, 'Produit créé avec succès.');
});

const updateProduct = asyncHandler(async (req, res) => {
  const product = await productService.updateProduct(req.params.id, req.body, req.files || [], req, req.user);
  return ApiResponse.success(res, { product }, 200, 'Produit mis à jour avec succès.');
});

const deleteProduct = asyncHandler(async (req, res) => {
  await productService.deleteProduct(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Produit supprimé avec succès.');
});

const getProductsWithoutOffer = asyncHandler(async (req, res) => {
  const products = await productService.getProductsWithoutOffer();
  return ApiResponse.success(res, { products });
});

module.exports = {
  getAllProducts,
  getProductById,
  getActiveProducts,
  getPublicProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getProductsWithoutOffer,
};