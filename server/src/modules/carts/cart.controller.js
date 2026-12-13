

const asyncHandler = require('../../utils/asyncHandler');
const ApiResponse = require('../../utils/ApiResponse');
const cartService = require('./cart.service');

// ================================================================================
// getCart: GET /cart (guest via session, user via token)
// ================================================================================
const getCart = asyncHandler(async (req, res) => {

  const sessionId = req.headers['x-session-id'] || req.cookies?.session_id || null;
  const userId = req.user?._id || null;
  const cart = await cartService.getCart({ userId, sessionId });
  return ApiResponse.success(res, cart);

}); 

// ================================================================================
// addItem: POST /cart/items
// ================================================================================
const addItem = asyncHandler(async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.cookies?.session_id || null;
  const userId = req.user?._id || null;

  const { product, variant, quantity } = req.body;

  const cart = await cartService.addItem(
    { userId, sessionId, productId: product, variantId: variant, quantity },
    req,
    req.user
  );
  return ApiResponse.success(res, cart, 201, 'Article ajouté au panier.');
});

// ================================================================================
// updateItem: PUT /cart/items/:itemId
// ================================================================================
const updateItem = asyncHandler(async (req, res) => {

    const sessionId = req.headers['x-session-id'] || req.cookies?.session_id || null ;
    const userId = req.user?._id || null;
    const { operation, amount } = req.body;
    const cart = await cartService.updateItem({ userId, sessionId, itemId: req.params.itemId, operation, amount }, req, req.user);
    return ApiResponse.success(res, cart, 200, 'Quantité mise à jour.') ;

});

// ================================================================================
// removeItem: DELETE /cart/items/:itemId
// ================================================================================
const removeItem = asyncHandler(async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.cookies?.session_id || null;
  const userId = req.user?._id || null;

  const cart = await cartService.removeItem(
    { userId, sessionId, itemId: req.params.itemId },
    req,
    req.user
  );
  return ApiResponse.success(res, cart, 200, 'Article retiré du panier.');
});

// ================================================================================
// clearCart: DELETE /cart
// ================================================================================
const clearCart = asyncHandler(async (req, res) => {
  const sessionId = req.headers['x-session-id'] || req.cookies?.session_id || null;
  const userId = req.user?._id || null;

  const cart = await cartService.clearCart({ userId, sessionId }, req, req.user);
  return ApiResponse.success(res, cart, 200, 'Panier vidé.');
});

// ================================================================================
// mergeCart: POST /cart/merge (on login)
// ================================================================================
const mergeCart = asyncHandler(async (req, res) => {
  const sessionId = req.body.session_id || req.headers['x-session-id'] || null;
  const userId = req.user?._id || null;

  if (!userId) throw new Error('Authentification requise pour fusionner le panier.');

  const cart = await cartService.mergeCart({ userId, sessionId }, req, req.user);
  return ApiResponse.success(res, cart, 200, 'Panier fusionné.');
});

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, mergeCart };