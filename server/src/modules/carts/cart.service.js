

const Cart                            = require('../../models/sales/cart.model');
const Product                         = require('../../models/products/product.model');
const ProductVariant                  = require('../../models/products/product-variant.model');
const ApiError                        = require('../../utils/ApiError');
const { logAction }                   = require('../../utils/auditLog');
const { CART_AUDIT_ACTIONS, CART_MESSAGES } = require('./cart.constants');
const { getOrCreateCart }                   = require('./cart.helpers');
const { enrichCartItems }                   = require('../../utils/cart');

// ================================================================================
// getCart: return the cart with enriched items (prices + totals)
// ================================================================================
const getCart = async ({ userId = null, sessionId = null }) => {
  const cart = await getOrCreateCart({ userId, sessionId });
  return enrichCartItems(cart);
};

// ================================================================================
// addItem: add a product variant to the cart (or increase quantity)
// ================================================================================
const addItem = async ({ userId = null, sessionId = null, productId, variantId, quantity = 1 }, req = null, actor = null) => {
  const cart = await getOrCreateCart({ userId, sessionId });

  // 1. Validate product + variant
  const [product, variant] = await Promise.all([
    Product.findOne({ _id: productId, is_active: true }).lean(),
    ProductVariant.findOne({ _id: variantId, product: productId, is_active: true }).lean(),
  ]);

  if (!product) throw new ApiError(404, CART_MESSAGES.PRODUCT_NOT_FOUND);
  if (!variant) throw new ApiError(404, CART_MESSAGES.VARIANT_NOT_FOUND);

  // 2. Find existing item
  const existing = cart.items.find(
    (i) => i.product.toString() === productId && i.variant.toString() === variantId
  );

  if (existing) {
    existing.quantity += quantity;
    if (existing.quantity > variant.stock) {
      throw new ApiError(400, CART_MESSAGES.OUT_OF_STOCK);
    }
  } else {
    if (quantity > variant.stock) {
      throw new ApiError(400, CART_MESSAGES.OUT_OF_STOCK);
    }
    cart.items.push({ product: productId, variant: variantId, quantity });
  }

  await cart.save();

  logAction(
    CART_AUDIT_ACTIONS.CART_ITEM_ADDED,
    req,
    actor,
    { _id: cart._id, title: `Cart ${cart._id}` },
    CART_MESSAGES.ADDED
  );

  return enrichCartItems(cart);
};

// ================================================================================
// updateItem: change quantity of an existing cart line
// ================================================================================
const updateItem = async ({ userId = null, sessionId = null, itemId, operation, amount = 1 }, req = null, actor = null) => {

    const cart = await getOrCreateCart({ userId, sessionId });

    const item = cart.items.id(itemId);
    if (!item) throw new ApiError(404, CART_MESSAGES.ITEM_NOT_FOUND);

    const variant = await ProductVariant.findOne({ _id: item.variant, is_active: true }).lean();
    if (!variant) throw new ApiError(404, CART_MESSAGES.VARIANT_NOT_FOUND);

    let newQuantity = item.quantity;
    if (operation === 'increment') {
        newQuantity += amount;
    } else if (operation === 'decrement') {
        newQuantity -= amount;
    }

    if (newQuantity <= 0) {
        item.deleteOne();
        await cart.save();
        return enrichCartItems(cart);
    }
    if (newQuantity > variant.stock) {
        throw new ApiError(400, CART_MESSAGES.OUT_OF_STOCK);
    }

    item.quantity = newQuantity;
    await cart.save();

    logAction(
        CART_AUDIT_ACTIONS.CART_ITEM_UPDATED,
        req,
        actor,
        { _id: cart._id, title: `Cart ${cart._id}` },
        CART_MESSAGES.UPDATED
    );

    return enrichCartItems(cart);

};

// ================================================================================
// removeItem: remove a line from the cart
// ================================================================================
const removeItem = async ({ userId = null, sessionId = null, itemId }, req = null, actor = null) => {
  const cart = await getOrCreateCart({ userId, sessionId });

  const item = cart.items.id(itemId);
  if (!item) throw new ApiError(404, CART_MESSAGES.ITEM_NOT_FOUND);

  item.deleteOne();
  await cart.save();

  logAction(
    CART_AUDIT_ACTIONS.CART_ITEM_REMOVED,
    req,
    actor,
    { _id: cart._id, title: `Cart ${cart._id}` },
    CART_MESSAGES.REMOVED
  );

  return enrichCartItems(cart);
};

// ================================================================================
// clearCart: remove all items
// ================================================================================
const clearCart = async ({ userId = null, sessionId = null }, req = null, actor = null) => {
  const cart = await getOrCreateCart({ userId, sessionId });
  cart.items = [];
  await cart.save();

  logAction(
    CART_AUDIT_ACTIONS.CART_CLEARED,
    req,
    actor,
    { _id: cart._id, title: `Cart ${cart._id}` },
    CART_MESSAGES.CLEARED
  );

  return enrichCartItems(cart);
};

// ================================================================================
// mergeCart: merge a guest cart into a user cart on login
// --------------------------------------------------------------------------------
// Why?
//   - A guest may add items before logging in.
//   - On login, we merge the guest cart into the user's cart.
// ================================================================================
const mergeCart = async ({ userId, sessionId }, req = null, actor = null) => {
  const guestCart = await Cart.findOne({ session_id: sessionId, is_active: true });
  if (!guestCart || !guestCart.items.length) {
    return getCart({ userId });
  }

  const userCart = await getOrCreateCart({ userId });

  for (const item of guestCart.items) {
    const existing = userCart.items.find(
      (i) => i.product.toString() === item.product.toString() && i.variant.toString() === item.variant.toString()
    );

    if (existing) {
      existing.quantity += item.quantity;
    } else {
      userCart.items.push({
        product: item.product,
        variant: item.variant,
        quantity: item.quantity,
      });
    }
  }

  await userCart.save();
  guestCart.is_active = false;
  await guestCart.save();

  logAction(
    CART_AUDIT_ACTIONS.CART_MERGED,
    req,
    actor,
    { _id: userCart._id, title: `Cart ${userCart._id}` },
    CART_MESSAGES.MERGED
  );

  return enrichCartItems(userCart);
};

module.exports = { getCart, addItem, updateItem, removeItem, clearCart, mergeCart };