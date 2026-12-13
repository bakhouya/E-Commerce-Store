

const Product = require('../models/products/product.model');
const ProductVariant = require('../models/products/product-variant.model');
const Offer = require('../models/catalog/offer.model');
const { calculateDiscountedPrice } = require('./price');
const { buildFileUrl } = require('./file');

// ================================================================================
// enrichCartItems: attach product + variant + computed price + discount
// --------------------------------------------------------------------------------
// Why?
//   - The cart stores only (product, variant, quantity).
//   - Price + discount must be computed dynamically (with active offers).
// ================================================================================
const enrichCartItems = async (cart) => {
  if (!cart || !cart.items?.length) {
    return { items: [], total: 0, total_quantity: 0 };
  }

  const productIds = [...new Set(cart.items.map((i) => i.product.toString()))];
  const variantIds = [...new Set(cart.items.map((i) => i.variant.toString()))];

  const [products, variants, offers] = await Promise.all([
    Product.find({ _id: { $in: productIds } }).select('title images').lean(),
    ProductVariant.find({ _id: { $in: variantIds } }).lean(),
    Offer.find({
      products: { $in: productIds },
      is_active: true,
      start_date: { $lte: new Date() },
      end_date: { $gte: new Date() },
    }).select('products percentage').lean(),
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

  let total = 0;
  let total_quantity = 0;

  const items = cart.items.map((item) => {
    const product = productById.get(item.product.toString());
    const variant = variantById.get(item.variant.toString());
    const productOffers = offersByProduct.get(item.product.toString()) || [];

    const { price, oldPrice, discount } = calculateDiscountedPrice(
      variant?.price || 0,
      productOffers
    );

    const lineTotal = price * item.quantity;
    total += lineTotal;
    total_quantity += item.quantity;

    return {
      _id: item._id,
      product: {
        _id: product?._id,
        title: product?.title,
        image: buildFileUrl(product?.images?.[0]),
      },
      variant: {
        _id: variant?._id,
        values: variant?.values,
      },
      quantity: item.quantity,
      price,
      oldPrice,
      discount,   
      lineTotal,
    };
  });

  return {
    items,
    total: Math.round(total * 100) / 100,
    total_quantity,
  };
};

module.exports = { enrichCartItems };