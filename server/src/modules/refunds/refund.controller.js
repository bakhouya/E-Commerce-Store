

const asyncHandler      = require('../../utils/asyncHandler');
const ApiResponse       = require('../../utils/ApiResponse');
const refundService     = require('./refund.service');



/* ================================================================================ */
/* ================================================================================ */
const getAllRefunds = asyncHandler(async (req, res) => {
  const result = await refundService.getAllRefunds(req.query);
  return ApiResponse.success(res, result);
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const getRefundById = asyncHandler(async (req, res) => {
  const refund = await refundService.getRefundById(req.params.id);
  return ApiResponse.success(res, { refund });
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const createRefund = asyncHandler(async (req, res) => {
  const refund = await refundService.createRefund(req.body, req, req.user);
  return ApiResponse.success(res, { refund }, 201, 'Remboursement créé avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const updateRefund = asyncHandler(async (req, res) => {
  const refund = await refundService.updateRefund(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { refund }, 200, 'Remboursement mis à jour avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const cancelRefund = asyncHandler(async (req, res) => {
  const refund = await refundService.cancelRefund(req.params.id, req, req.user);
  return ApiResponse.success(res, { refund }, 200, 'Remboursement annulé avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const deleteRefund = asyncHandler(async (req, res) => {
  await refundService.deleteRefund(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Remboursement supprimé avec succès.');
});
/* ================================================================================ */


module.exports = {
  getAllRefunds,
  getRefundById,
  createRefund,
  updateRefund,
  cancelRefund,
  deleteRefund,
};