const { isDeepStrictEqual }                             = require('util');
const mongoose                                          = require('mongoose');
const Product                                           = require('../../models/products/product.model');
const ProductVariant                                    = require('../../models/products/product-variant.model');
const Offer                                             = require('../../models/catalog/offer.model');

const ApiError                                          = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }            = require('../../utils/pagination');
const { logAction }                                     = require('../../utils/auditLog');
const logger                                            = require('../../config/logger');
const { applyChanges }                                  = require('../../utils/applyChanges');
const { processImages, deleteImages }                   = require('../../middlewares/upload.middleware');
const { buildFileUrl }                                  = require('../../utils/file');
const { 
    findProductOrThrow, generateSku, 
    shapeProductListItem, shapeProductDetail,
    toScalar, toFiniteNumber, buildValueFilters, normalize } = require('./product.helpers');
const {
  PRODUCT_PUBLIC_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  PRODUCT_AUDIT_ACTIONS,
  ALLOWED_PUBLIC_VARIANT,
  PRODUCT_MESSAGES,
} = require('./product.constants');




const emptyResult = (page, limit) => ({
  products: [],
  pagination: buildPaginationMeta(0, page, limit),
});

// ================================================================================
// handleDuplicate: translate E11000 to a 409 ApiError
// ================================================================================
const handleDuplicate = (err) => {
    if (err?.code === 11000) { throw new ApiError(409, PRODUCT_MESSAGES.SKU_EXISTS); }
    throw err;
};

// ================================================================================
// getAllProducts: admin list with filters + variants + offers
// ================================================================================
const getAllProducts = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  // ---------- Product filters ----------
  const productMatch = {};

  if (query.is_active !== undefined) {
    productMatch.is_active = query.is_active === 'true' || query.is_active === true;
  }

  if (query.has_variant !== undefined) {
    productMatch.has_variant = query.has_variant === 'true' || query.has_variant === true;
  }

  if (query.category !== undefined) {
    const category = toScalar(query.category);
    if (!category || !mongoose.isValidObjectId(category)) return emptyResult(page, limit);
    productMatch.categories = new mongoose.Types.ObjectId(category);
  }

  if (query.supplier !== undefined) {
    const supplier = toScalar(query.supplier);
    if (!supplier || !mongoose.isValidObjectId(supplier)) return emptyResult(page, limit);
    productMatch.supplier = new mongoose.Types.ObjectId(supplier);
  }

  const search = toScalar(query.search)?.trim();
  if (search) productMatch.$text = { $search: search };

  // ---------- Variant filters ----------
  const variantMatch = {};

  const minPrice = toFiniteNumber(query.minPrice);
  const maxPrice = toFiniteNumber(query.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    variantMatch.price = {};
    if (minPrice !== undefined) variantMatch.price.$gte = minPrice;
    if (maxPrice !== undefined) variantMatch.price.$lte = maxPrice;
  }

  const valueFilters = buildValueFilters(query);
  if (valueFilters.length) variantMatch.$and = valueFilters;

  // ---------- Step 1: matching product ids (only if variant filters exist) ----------
  if (Object.keys(variantMatch).length) {
    const matchingProductIds = await ProductVariant.distinct('product', variantMatch);
    if (!matchingProductIds.length) return emptyResult(page, limit);
    productMatch._id = { $in: matchingProductIds };
  }

  // ---------- Step 2: products (page) + total ----------
  const sort = search
    ? { score: { $meta: 'textScore' }, _id: -1 }
    : { createdAt: -1, _id: -1 };

  let productsQuery = Product.find(productMatch);
  if (search) productsQuery = productsQuery.select({ score: { $meta: 'textScore' } });

  const [products, total] = await Promise.all([
    productsQuery.sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(productMatch),
  ]);

  if (!products.length) {
    return { products: [], pagination: buildPaginationMeta(total, page, limit) };
  }

  const productIds = products.map((p) => p._id);

  // ---------- Step 3: variants + offers (parallel) ----------
  const now = new Date();
  const [variants, allOffers] = await Promise.all([
    ProductVariant.find({ product: { $in: productIds } }).lean(),
    Offer.find({
      products: { $in: productIds },
      is_active: true,
      start_date: { $lte: now },
      end_date: { $gte: now },
    })
      .select('products percentage')
      .lean(),
  ]);

  const variantsByProduct = new Map();
  for (const v of variants) {
    const key = v.product.toString();
    if (!variantsByProduct.has(key)) variantsByProduct.set(key, []);
    variantsByProduct.get(key).push(v);
  }

  const offersByProduct = new Map();
  for (const offer of allOffers) {
    for (const pid of offer.products) {
      const key = pid.toString();
      if (!offersByProduct.has(key)) offersByProduct.set(key, []);
      offersByProduct.get(key).push(offer);
    }
  }

  // ---------- Step 4: shape ----------
  const shaped = products.map((p) => {
    const key = p._id.toString();
    return shapeProductListItem(
      { ...p, variants: variantsByProduct.get(key) || [] },
      offersByProduct.get(key) || []
    );
  });

  return {
    products: shaped,
    pagination: buildPaginationMeta(total, page, limit),
  };
};

// ================================================================================
// getProductById: full product with variants (admin)
// ================================================================================
const getProductById = async (productId) => {

  const product = await Product.findOne({ _id: productId }).select(PRODUCT_PUBLIC_FIELDS).populate('categories', 'title slug').populate('supplier', 'name').populate('variants').lean();
  if (!product) throw new ApiError(404, PRODUCT_MESSAGES.NOT_FOUND);
  const offers = await Offer.findActiveByProduct(product._id);
  return shapeProductDetail(product, offers);

};
// ================================================================================
// getPublicProductById: public product detail (active only)
// --------------------------------------------------------------------------------
// Why?
//   - Used on the public product page (no auth).
//   - Only active products are returned.
//   - Reuses the same shaping logic as getProductById.
// ================================================================================
const getPublicProductById = async (productId) => {
    const product = await Product.findOne({ _id: productId, is_active: true })
        .select(PRODUCT_PUBLIC_FIELDS)
        .populate('categories', 'title slug')
        .populate('supplier', 'name')
        .populate('variants', ALLOWED_PUBLIC_VARIANT)
        .lean();

    if (!product) throw new ApiError(404, PRODUCT_MESSAGES.NOT_FOUND);

    const offers = await Offer.findActiveByProduct(product._id);
    return shapeProductDetail(product, offers);

};
// ================================================================================
// getActiveProducts: public list (with pagination + variants)
// ================================================================================
const getActiveProducts = async (query = {}) => {

  const { page, limit, skip } = getPagination(query);
  const productMatch = { is_active: true };

  if (query.category !== undefined) {
    const category = toScalar(query.category);
    if (!category || !mongoose.isValidObjectId(category)) return emptyResult(page, limit);
    productMatch.categories = new mongoose.Types.ObjectId(category);
  }

  const search = toScalar(query.search)?.trim();
  if (search) productMatch.$text = { $search: search };

  // ---------- Variant filters ----------
  const variantMatch = { is_active: true };

  const minPrice = toFiniteNumber(query.minPrice);
  const maxPrice = toFiniteNumber(query.maxPrice);
  if (minPrice !== undefined || maxPrice !== undefined) {
    variantMatch.price = {};
    if (minPrice !== undefined) variantMatch.price.$gte = minPrice;
    if (maxPrice !== undefined) variantMatch.price.$lte = maxPrice;
  }

  const valueFilters = buildValueFilters(query);
  if (valueFilters.length) variantMatch.$and = valueFilters;

  const matchingProductIds = await ProductVariant.distinct('product', variantMatch);
  if (!matchingProductIds.length) return emptyResult(page, limit);

  productMatch._id = { $in: matchingProductIds };

  const sort = search ? { score: { $meta: 'textScore' }, _id: -1 } : { createdAt: -1, _id: -1 };

  let productsQuery = Product.find(productMatch);
  if (search) productsQuery = productsQuery.select({ score: { $meta: 'textScore' } });

  const [products, total] = await Promise.all([
    productsQuery.sort(sort).skip(skip).limit(limit).lean(),
    Product.countDocuments(productMatch),
  ]);

  if (!products.length) {
    return { products: [], pagination: buildPaginationMeta(total, page, limit) };
  }

  const productIds = products.map((p) => p._id);

  const now = new Date();
  const [variants, allOffers] = await Promise.all([
    ProductVariant.find({ ...variantMatch, product: { $in: productIds } }).lean(),
    Offer.find({ products: { $in: productIds }, is_active: true, start_date: { $lte: now }, end_date: { $gte: now } }).select('products percentage').lean(),
  ]);

  const variantsByProduct = new Map();
  for (const v of variants) {
    const key = v.product.toString();
    if (!variantsByProduct.has(key)) variantsByProduct.set(key, []);
    variantsByProduct.get(key).push(v);
  }

  const offersByProduct = new Map();
  for (const offer of allOffers) {
    for (const pid of offer.products) {
      const key = pid.toString();
      if (!offersByProduct.has(key)) offersByProduct.set(key, []);
      offersByProduct.get(key).push(offer);
    }
  }
  const shaped = products.map((p) => {
    const key = p._id.toString();
    return shapeProductListItem(
      { ...p, variants: variantsByProduct.get(key) || [] },
      offersByProduct.get(key) || []
    );
  });

  return {
    products: shaped,
    pagination: buildPaginationMeta(total, page, limit),
  };

};

// ================================================================================
// createProduct: create product + variants in one transaction
// ================================================================================
const createProduct = async (data, files = [], req = null, actor = null) => {

    const { variants = [], ...productData } = data;

    // 1. Process images
    const images = files.length ? await processImages(files, 'products') : [];

    // 2. Create product
    let product;
    try {
        product = await Product.create({ ...productData, images });
    } catch (err) {
        if (images.length) await deleteImages(images);
        handleDuplicate(err);
    }

    // 3. Create variants (SKU generated server-side)
    try {
        await ProductVariant.insertMany(
            variants.map((v) => ({...v, sku: v.sku || generateSku(), product: product._id }))
        );
    } catch (err) {
        await Product.deleteOne({ _id: product._id });
        if (images.length) await deleteImages(images);
        handleDuplicate(err);
    }

    logAction(
        PRODUCT_AUDIT_ACTIONS.PRODUCT_CREATED,
        req,
        actor,
        product,
        PRODUCT_MESSAGES.CREATED(product.title)
    );

    return getProductById(product._id);

};

// ================================================================================
// updateProduct: update product + variants (upsert + delete missing)
// ================================================================================
const updateProduct = async (productId, data, files = [], req = null, actor = null) => {


    const session = await Product.startSession();

    let newImages = [];
    let oldImages = [];
    let transactionCommitted = false;

    try {
        let productIdForAudit;
        let modifications = {};
        let hasVariantChanges = false;

        await session.withTransaction(async () => {
            if (newImages.length) {
                try { await deleteImages(newImages);} catch (err) {
                    logger.error({ err, productId }, 'Failed to clean images from previous transaction attempt');
                }
            }
            newImages = [];
            modifications = {};
            hasVariantChanges = false;
            const product = await Product.findById(productId).session(session);
            if (!product) {throw new ApiError(404, PRODUCT_MESSAGES.NOT_FOUND);}
            productIdForAudit = product._id;
            oldImages = [...product.images];
            const { variants, ...productData } = data;
            modifications = applyChanges( product, productData, ALLOWED_UPDATE_FIELDS);
            if (files.length) {
                newImages = await processImages(files, 'products');
                product.images = newImages;
                modifications.images = {avant: oldImages,après: newImages};
            }
            if (Array.isArray(variants)) {
                const existingVariants = await ProductVariant.find({ product: product._id }).session(session);
                const existingBySku = new Map(existingVariants.map((v) => [v.sku.toUpperCase(), v]));
                const incomingSkus = new Set();
                const variantChanges = { updated: [], created: [], deleted: [] };
                for (const variantData of variants) {
                    const sku = variantData.sku ? variantData.sku.trim().toUpperCase() : generateSku().toUpperCase();
                    if (incomingSkus.has(sku)) {throw new ApiError(400, `Duplicate SKU: ${sku}`);}
                    incomingSkus.add(sku);
                    const existing = existingBySku.get(sku);
                    if (existing) {
                        const { sku: _ignored, ...updates } = variantData;
                        const changedFields = [];
                        for (const [key, value] of Object.entries(updates)) {
                            if (!isDeepStrictEqual( normalize(existing.get(key)), normalize(value))) {
                                existing.set(key, value);
                                changedFields.push(key);
                            }
                        }
                        if (changedFields.length) {
                            await existing.save({ session });
                            hasVariantChanges = true;
                            variantChanges.updated.push({ sku, fields: changedFields });
                        }

                    } else {
                        await ProductVariant.create([{...variantData,sku,product: product._id}], { session });
                        hasVariantChanges = true;
                        variantChanges.created.push(sku);
                    }
                }
                const toDelete = existingVariants.filter((v) => !incomingSkus.has(v.sku.toUpperCase()));
                if (toDelete.length) {
                    await ProductVariant.deleteMany( { _id: { $in: toDelete.map((v) => v._id) } }, { session });
                    hasVariantChanges = true;
                    variantChanges.deleted = toDelete.map((v) => v.sku);
                }
                if (hasVariantChanges) { modifications.variants = variantChanges; }
            }

            if (Object.keys(modifications).length === 0 &&!hasVariantChanges) {
                throw new ApiError(400, PRODUCT_MESSAGES.NO_MODIFICATION);
            }
            await product.save({ session });
        });

        transactionCommitted = true;
        if (newImages.length && oldImages.length) {
            try {await deleteImages(oldImages);} catch (error) {logger.error({ err: error, productId }, 'Failed to delete old product images');}
        }
        const updatedProduct = await Product.findById(productIdForAudit);
        await logAction(
            PRODUCT_AUDIT_ACTIONS.PRODUCT_UPDATED,
            req,
            actor,
            updatedProduct,
            PRODUCT_MESSAGES.UPDATED(updatedProduct.title),
            { modifications }
        );
        return getProductById(productIdForAudit);

    } catch (error) {

        if (!transactionCommitted && newImages.length) {
            try {await deleteImages(newImages);} catch (cleanupError) {
                logger.error( { err: cleanupError, productId }, 'Failed to clean up newly uploaded product images');
            }
        }
        if (error.code === 11000) { handleDuplicate(error);}
        throw error;

    } finally {
        await session.endSession();
    }
};


// ================================================================================
// deleteProduct: hard delete product + variants + images
// ================================================================================
const deleteProduct = async (productId, req = null, actor = null) => {
  const product = await findProductOrThrow(productId);

  const target = { _id: product._id, title: product.title };

  await ProductVariant.deleteMany({ product: product._id });
  await Product.deleteOne({ _id: product._id });

  if (product.images?.length) await deleteImages(product.images);

  logAction(
    PRODUCT_AUDIT_ACTIONS.PRODUCT_DELETED,
    req,
    actor,
    target,
    PRODUCT_MESSAGES.DELETED(target.title)
  );

  return true;
};



// ================================================================================
// getProductsWithoutOffer: public list of active products with no active offer
// --------------------------------------------------------------------------------
// Why?
//   - Used on the home page / "regular products" section.
//   - Returns only _id, title, and the first image (lightweight).
// ================================================================================
const getProductsWithoutOffer = async () => {
  const activeOffers = await Offer.findActive();
  const productIdsWithOffer = new Set(activeOffers.flatMap((o) => o.products.map(String)));

  const products = await Product.find({
    is_active: true,
    _id: { $nin: [...productIdsWithOffer].map((id) => new mongoose.Types.ObjectId(id)) },
  }).select('title images').sort({ createdAt: -1 }).lean();

  return products.map((p) => ({_id: p._id,title: p.title,image: buildFileUrl(p.images?.[0]) || null }));
};




module.exports = {
    getAllProducts,
    getProductById,
    getPublicProductById,
    getActiveProducts,
    createProduct,
    updateProduct,
    deleteProduct,
    getProductsWithoutOffer,
};