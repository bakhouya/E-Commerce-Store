

/* ================================================================================ */
/* Imports 
/* ================================================================================ */
const asyncHandler          = require('../../utils/asyncHandler');
const ApiResponse           = require('../../utils/ApiResponse');
const orderStatusService    = require('./order-status.service');
/* ================================================================================ */


/* ================================================================================ */
/* ================================================================================ */
const getAllOrderStatuses = asyncHandler(async (req, res) => {
  const result = await orderStatusService.getAllOrderStatuses(req.query);
  return ApiResponse.success(res, result);
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const getOrderStatusById = asyncHandler(async (req, res) => {
  const status = await orderStatusService.getOrderStatusById(req.params.id);
  return ApiResponse.success(res, { status });
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const getActiveOrderStatuses = asyncHandler(async (req, res) => {
  const statuses = await orderStatusService.getActiveOrderStatuses();
  return ApiResponse.success(res, { statuses });
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const createOrderStatus = asyncHandler(async (req, res) => {
  const status = await orderStatusService.createOrderStatus(req.body, req, req.user);
  return ApiResponse.success(res, { status }, 201, 'Statut de commande créé avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const updateOrderStatus = asyncHandler(async (req, res) => {
  const status = await orderStatusService.updateOrderStatus(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { status }, 200, 'Statut de commande mis à jour avec succès.');
});
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const deleteOrderStatus = asyncHandler(async (req, res) => {
  await orderStatusService.deleteOrderStatus(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Statut de commande supprimé avec succès.');
});
/* ================================================================================ */


module.exports = { getAllOrderStatuses, getOrderStatusById, getActiveOrderStatuses, createOrderStatus, updateOrderStatus, deleteOrderStatus };