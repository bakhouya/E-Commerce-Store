


const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const orderService = require('./order.service');
const { generateInvoicePDF } = require('./invoice.generator');



// ================================================================================
// createOrder: POST /orders (guest or user)
// ================================================================================
const createOrder = asyncHandler(async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.cookies?.session_id || null;
  const userId = req.user?._id || null;

  const order = await orderService.createOrder(
    { userId, sessionId, data: req.body },
    req,
    req.user
  );

  const invoiceUrl = order.invoice_url || order.invoice?.url || null;

  return ApiResponse.success(
    res,
    { order, tracking_code: order.tracking_code, invoice_url: invoiceUrl },
    201,
    `Commande créée avec succès. Code de suivi: ${order.tracking_code}`
  );

});
// ================================================================================


/* ================================================================================
 * getInvoice: download the invoice PDF for an order
 * --------------------------------------------------------------------------------
 * Why?
 *   - The invoice is available immediately after the order is created.
 *   - No status restriction.
 * ================================================================================ */
const getInvoice = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  return generateInvoicePDF(order, res);
});
// ================================================================================


// ================================================================================
// getAllOrders: GET /orders (admin)
// ================================================================================
const getAllOrders = asyncHandler(async (req, res) => {
  const result = await orderService.getAllOrders(req.query);
  return ApiResponse.success(res, result);
});
// ================================================================================


// ================================================================================
// getOrderById: GET /orders/:id (admin)
// ================================================================================
const getOrderById = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderById(req.params.id);
  return ApiResponse.success(res, { order });
});
// ================================================================================


// ================================================================================
// getOrderByTracking: GET /orders/track/:code (public)
// ================================================================================
const getOrderByTracking = asyncHandler(async (req, res) => {
  const order = await orderService.getOrderByTracking(req.params.code);
  return ApiResponse.success(res, { order });
});
// ================================================================================


// ================================================================================
// updateOrderStatus: PUT /orders/:id/status (admin)
// ================================================================================
const updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrderStatus(
    req.params.id,
    req.body.status,
    req,
    req.user
  );
  return ApiResponse.success(res, { order }, 200, 'Statut mis à jour avec succès.');
});
// ================================================================================


// ================================================================================
// deleteOrder: DELETE /orders/:id (admin)
// ================================================================================
const deleteOrder = asyncHandler(async (req, res) => {
  await orderService.deleteOrder(req.params.id, req, req.user);
  return ApiResponse.success(res, null, 200, 'Commande supprimée avec succès.');
});
// ================================================================================


// ================================================================================
// updateOrder: PUT /orders/:id (admin)
// ================================================================================
const updateOrder = asyncHandler(async (req, res) => {
  const order = await orderService.updateOrder(req.params.id, req.body, req, req.user);
  return ApiResponse.success(res, { order }, 200, 'Commande mise à jour avec succès.');
});
// ================================================================================


module.exports = {
  createOrder,
  getInvoice,
  getAllOrders,
  getOrderById,
  getOrderByTracking,
  updateOrderStatus,
  deleteOrder,
  updateOrder,
};