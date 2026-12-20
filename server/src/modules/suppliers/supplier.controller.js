
/* ================================================================================ */
/* ================================================================================ */
const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const supplierService   = require('./supplier.service');
/* ================================================================================ */



/* ================================================================================ */
/* ================================================================================ */
const getAllSuppliers = asyncHandler(async (req, res) => {
  const result = await supplierService.getAllSuppliers(req.query);
  return ApiResponse.success(res, result);
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const getSupplierById = asyncHandler(async (req, res) => {
  const supplier = await supplierService.getSupplierById(req.params.id);
  return ApiResponse.success(res, { supplier });
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const getActiveSuppliers = asyncHandler(async (req, res) => {
  const suppliers = await supplierService.getActiveSuppliers();
  return ApiResponse.success(res, { suppliers });
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const createSupplier = asyncHandler(async (req, res) => {
  const supplier = await supplierService.createSupplier(req.body, req, req.user);
  return ApiResponse.success(res, { supplier }, 201, 'Fournisseur créé avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const updateSupplier = asyncHandler(async (req, res) => {
  const supplier = await supplierService.updateSupplier(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { supplier }, 200, 'Fournisseur mis à jour avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const deleteSupplier = asyncHandler(async (req, res) => {
  await supplierService.deleteSupplier(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Fournisseur supprimé avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const getSupplierOptions = asyncHandler(async (req, res) => {
  const suppliers = await supplierService.getSupplierOptions();
  return ApiResponse.success(res, { suppliers });
});
/* ================================================================================ */


module.exports = {
  getAllSuppliers,
  getSupplierById,
  getActiveSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierOptions,
};