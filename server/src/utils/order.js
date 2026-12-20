

const Product                       = require('../models/products/product.model');
const ProductVariant                = require('../models/products/product-variant.model');
const Offer                         = require('../models/catalog/offer.model');
const { calculateDiscountedPrice }  = require('./price');
const { buildFileUrl }              = require('./file');

// ================================================================================
// buildOrderItems: transform cart items into order items (snapshot)
// --------------------------------------------------------------------------------
//  Each item must keep its price + discount at the time of the order.
//  We store a snapshot of the product title, image, variant sku, values.
// ================================================================================
const buildOrderItems = async (cartItems) => {
  const productIds = cartItems.map((i) => i.product);
  const variantIds = cartItems.map((i) => i.variant);

  const [products, variants, offers] = await Promise.all([
    Product.find({ _id: { $in: productIds } }).select('title images').lean(),
    ProductVariant.find({ _id: { $in: variantIds } }).select('price values product').lean(),
    Offer.find({ products: { $in: productIds }, is_active: true, start_date: { $lte: new Date() }, end_date: { $gte: new Date() } }).select('products percentage').lean(),
  ]);

  const productById = new Map(products.map((p) => [p._id.toString(), p]));
  const variantById = new Map(variants.map((v) => [v._id.toString(), v]));

  const offersByProduct = new Map();
  for (const offer of offers) {
    for (const pid of offer.products) {
      const key = pid.toString();
      if (!offersByProduct.has(key)) offersByProduct.set(key, []);
      offersByProduct.get(key).push(offer);
    }
  }

  const items = [];
  let subtotal = 0;

  for (const item of cartItems) {
    const product = productById.get(item.product.toString());
    const variant = variantById.get(item.variant.toString());
    const productOffers = offersByProduct.get(item.product.toString()) || [];

    if (!product || !variant) {
      throw new Error(`Produit ou variante introuvable: ${item.product}/${item.variant}`);
    }

    const { price, oldPrice, discount } = calculateDiscountedPrice(
      variant.price,
      productOffers
    );

    const lineTotal = price * item.quantity;
    subtotal += lineTotal;

    items.push({
      product: product._id,
      variant: variant._id,
      quantity: item.quantity,
      product_title: product.title,
      product_image: buildFileUrl(product.images?.[0]),
      variant_values: variant.values,
      price,
      oldPrice,
      discount,
      lineTotal,
    });
  }

  return { items, subtotal: Math.round(subtotal * 100) / 100 };
};

// ================================================================================
// computeItemsChanges: compare old and new order items
// --------------------------------------------------------------------------------
// Why?
//   - Admin may change quantities, add items, remove items.
//   - We need a clear diff (added, removed, updated) for the audit log.
// ================================================================================
const computeItemsChanges = (oldItems = [], newItems = []) => {
  const oldMap = new Map(oldItems.map((i) => [`${i.product}_${i.variant}`, i]));
  const newMap = new Map(newItems.map((i) => [`${i.product}_${i.variant}`, i]));

  const added = [];
  const removed = [];
  const updated = [];

  // Added + updated
  for (const [key, newItem] of newMap) {
    const oldItem = oldMap.get(key);

    if (!oldItem) {
      added.push({
        product: newItem.product,
        variant: newItem.variant,
        quantity: newItem.quantity,
        title: newItem.product_title,
      });
      continue;
    }

    if (oldItem.quantity !== newItem.quantity) {
      updated.push({
        product: newItem.product,
        variant: newItem.variant,
        title: newItem.product_title,
        avant: oldItem.quantity,
        après: newItem.quantity,
      });
    }
  }

  // Removed
  for (const [key, oldItem] of oldMap) {
    if (!newMap.has(key)) {
      removed.push({
        product: oldItem.product,
        variant: oldItem.variant,
        quantity: oldItem.quantity,
        title: oldItem.product_title,
      });
    }
  }

  return { added, removed, updated };
};

module.exports = { buildOrderItems, computeItemsChanges };

