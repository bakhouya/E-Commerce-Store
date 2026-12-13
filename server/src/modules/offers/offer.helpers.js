
const Offer = require('../../models/catalog/offer.model');
const ProductVariant = require('../../models/products/product-variant.model');
const ApiError = require('../../utils/ApiError');
const { OFFER_MESSAGES } = require('./offer.constants');
const { buildFileUrl } = require('../../utils/file');
const { calculateDiscountedPrice } = require('../../utils/price');

// ================================================================================
// shapeOfferProducts: build the product list for an offer
// --------------------------------------------------------------------------------
// Why?
//   - Returns title, description, first image, original price, and final price.
//   - The original price comes from the cheapest variant of each product.
//   - The final price applies the offer percentage.
//   - Used in getAllOffers, getActiveOffers, and getOfferById.
// ================================================================================
const shapeOfferProducts = async (products, offer) => {

    if (!products.length) return [];

    const productIds = products.map((p) => p._id);

    const variants = await ProductVariant.find({ product: { $in: productIds }, is_active: true }).select('product price').sort({ price: 1 }).lean();

    const firstVariantByProduct = new Map();
    for (const v of variants) {
        const key = v.product.toString();
        if (!firstVariantByProduct.has(key)) { firstVariantByProduct.set(key, v); }
    }

    return products.map((p) => {
    const variant = firstVariantByProduct.get(p._id.toString());
    const originalPrice = variant?.price || 0;
    const { final, discount } = calculateDiscountedPrice(originalPrice, [offer]);

    return {
      _id: p._id,
      title: p.title,
      description: p.description,
      image: buildFileUrl(p.images?.[0]),
      price: final,          
      oldPrice: originalPrice,
      discount,
    };
  });

};



const findOfferOrThrow = async (offerId) => {
  const offer = await Offer.findOne({ _id: offerId });
  if (!offer) {
    throw new ApiError(404, OFFER_MESSAGES.NOT_FOUND);
  }
  return offer;
};

module.exports = { findOfferOrThrow, shapeOfferProducts };