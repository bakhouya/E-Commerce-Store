
const Offer                                     = require('../../models/catalog/offer.model');
const Product                                   = require('../../models/products/product.model');
const ApiError                                  = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const { findOfferOrThrow, shapeOfferProducts }  = require('./offer.helpers');
const { logAction }                             = require('../../utils/auditLog');
const { applyChanges }                          = require('../../utils/applyChanges');

const {
  OFFER_PUBLIC_FIELDS,
  OFFER_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  OFFER_AUDIT_ACTIONS,
  OFFER_MESSAGES } = require('./offer.constants');

// ================================================================================
// getAllOffers: paginated list of offers (admin, with shaped products)
// ================================================================================
const getAllOffers = async (query = {}) => {

    const { page, limit, skip } = getPagination(query);

    const filter = {};
    if (query.is_active !== undefined) {
        filter.is_active = query.is_active === 'true' || query.is_active === true;
    }
    if (query.search) {
        filter.title = { $regex: query.search, $options: 'i' };
    }

    const [offers, total] = await Promise.all([
        Offer.find(filter).select(OFFER_PUBLIC_FIELDS).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
        Offer.countDocuments(filter),
    ]);

    const allProductIds = [...new Set(offers.flatMap((o) => o.products.map(String)))];
    const products = await Product.find({ _id: { $in: allProductIds } }).select('title description images').lean();

    const productById = new Map(products.map((p) => [p._id.toString(), p]));

    const shapedOffers = await Promise.all(
        offers.map(async (offer) => {
        const offerProducts = offer.products.map((id) => productById.get(id.toString())).filter(Boolean);
        const shaped = await shapeOfferProducts(offerProducts, offer);
        return { ...offer, products: shaped };
        })
    );

    return { offers: shapedOffers, pagination: buildPaginationMeta(total, page, limit) };

};

// ================================================================================
// getOfferById: full offer with shaped products
// ================================================================================
const getOfferById = async (offerId) => {

  const offer = await Offer.findOne({ _id: offerId }).select(OFFER_PUBLIC_FIELDS).lean();
  if (!offer) throw new ApiError(404, OFFER_MESSAGES.NOT_FOUND);

  const products = await Product.find({ _id: { $in: offer.products } }).select('title description images').lean();

  const shapedProducts = await shapeOfferProducts(products, offer);
  return { ...offer, products: shapedProducts };

};

// ================================================================================
// getActiveOffers: public list of active offers (with shaped products)
// ================================================================================
const getActiveOffers = async () => {

  const offers = await Offer.findActive().select(OFFER_ACTIVE_FIELDS);

  const allProductIds = [...new Set(offers.flatMap((o) => o.products.map(String)))];
  const products = await Product.find({ _id: { $in: allProductIds } }).select('title description images').lean();

  const productById = new Map(products.map((p) => [p._id.toString(), p]));

  return Promise.all(
    offers.map(async (offer) => {
      const offerProducts = offer.products.map((id) => productById.get(id.toString())).filter(Boolean);
      const shaped = await shapeOfferProducts(offerProducts, offer);
      return { ...offer, products: shaped };
    })
  );

};

// ================================================================================
// getActiveOfferById: public offer by ID (active only, with shaped products)
// --------------------------------------------------------------------------------
// Why?
//   - Used on the offer page (public, no auth).
//   - Only active offers are returned.
//   - Products are shaped the same way as in getActiveOffers (list shape).
// ================================================================================
const getActiveOfferById = async (offerId) => {

    const now = new Date();

    const offer = await Offer.findOne({
      _id: offerId,
      is_active: true,
      start_date: { $lte: now },
      end_date: { $gte: now },
    }).select(OFFER_PUBLIC_FIELDS).lean();

    if (!offer) throw new ApiError(404, OFFER_MESSAGES.NOT_FOUND);

    const products = await Product.find({ _id: { $in: offer.products } })
      .select('title description images')
      .lean();

    const shapedProducts = await shapeOfferProducts(products, offer);
    return { ...offer, products: shapedProducts };

};

// ================================================================================
// getActiveOffersByProduct: active offers for one product (with shaped products)
// ================================================================================
const getActiveOffersByProduct = async (productId) => {

  const offers = await Offer.findActiveByProduct(productId).select(OFFER_ACTIVE_FIELDS);

  const product = await Product.findById(productId).select('title description images').lean();
  if (!product) return [];

  return Promise.all(
    offers.map(async (offer) => {
      const shaped = await shapeOfferProducts([product], offer);
      return { ...offer, products: shaped };
    })
  );

};

// ================================================================================
// createOffer: admin creates a new offer
// ================================================================================
const createOffer = async (data, req = null, actor = null) => {

  const offer = await Offer.create(data);
  logAction( OFFER_AUDIT_ACTIONS.OFFER_CREATED, req, actor, offer, OFFER_MESSAGES.CREATED(offer.title));
  return getOfferById(offer._id);

};

// ================================================================================
// updateOffer: admin updates an offer
// ================================================================================
const updateOffer = async (offerId, data, req = null, actor = null) => {

    const offer = await findOfferOrThrow(offerId);

    const start = data.start_date ?? offer.start_date;
    const end = data.end_date ?? offer.end_date;
    if (new Date(end) <= new Date(start)) { throw new ApiError(400, OFFER_MESSAGES.INVALID_DATES); }

    const modifications = applyChanges(offer, data, ALLOWED_UPDATE_FIELDS);
    if (!Object.keys(modifications).length) { throw new ApiError(400, OFFER_MESSAGES.NO_MODIFICATION); }

    await offer.save();

    logAction( OFFER_AUDIT_ACTIONS.OFFER_UPDATED, req, actor, offer, OFFER_MESSAGES.UPDATED(offer.title), { modifications });

    return getOfferById(offer._id);

};

// ================================================================================
// deleteOffer: hard delete an offer
// ================================================================================
const deleteOffer = async (offerId, req = null, actor = null) => {

  const offer = await findOfferOrThrow(offerId);
  const target = { _id: offer._id, title: offer.title };
  await Offer.deleteOne({ _id: offer._id });
  logAction( OFFER_AUDIT_ACTIONS.OFFER_DELETED, req, actor, target, OFFER_MESSAGES.DELETED(target.title) );
  return true;

};


module.exports = {
  getAllOffers,
  getOfferById,
  getActiveOffers,
  getActiveOfferById,
  getActiveOffersByProduct,
  createOffer,
  updateOffer,
  deleteOffer,
};