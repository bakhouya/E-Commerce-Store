

const Cart = require('../../models/sales/cart.model');
const ApiError = require('../../utils/ApiError');
// const { CART_MESSAGES } = require('./cart.constants');

// ================================================================================
// getOrCreateCart: find or create a cart for a guest or a user
// --------------------------------------------------------------------------------
// Why?
//   - A guest cart is identified by session_id.
//   - A user cart is identified by user._id.
//   - If no cart exists, create one.
// ================================================================================
const getOrCreateCart = async ({ userId = null, sessionId = null }) => {
  if (!userId && !sessionId) {
    throw new ApiError(400, 'Un identifiant de session ou un utilisateur est requis.');
  }

  const filter = userId
    ? { user: userId, is_active: true }
    : { session_id: sessionId, is_active: true };

  let cart = await Cart.findOne(filter);
  if (!cart) {
    cart = await Cart.create({
      user: userId || null,
      session_id: userId ? null : sessionId,
      items: [],
      is_active: true,
    });
  }
  return cart;
};

module.exports = { getOrCreateCart };