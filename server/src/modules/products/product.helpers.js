

const Product               = require('../../models/products/product.model');
const ApiError              = require('../../utils/ApiError');
const { buildFileUrl }      = require('../../utils/file');
const crypto                = require('crypto');
const { calculateDiscountedPrice }                = require('../../utils/price');
const { PRODUCT_MESSAGES, RESERVED_QUERY_KEYS }   = require('./product.constants');




const findProductOrThrow = async (productId) => {
  const product = await Product.findOne({ _id: productId });
  if (!product) throw new ApiError(404, PRODUCT_MESSAGES.NOT_FOUND);
  return product;
};
const shapeProduct = (product) => {
  const obj = product.toObject ? product.toObject() : product;
  return {...obj, images: (obj.images || []).map((img) => buildFileUrl(img)) };
};
const generateSku = () => {
    const random = crypto.randomBytes(4).toString('hex').toUpperCase(); 
    return `PRD:${random}`;
};
const shapeProductListItem = (product, offers = []) => {
  const variants = product.variants || [];
  const firstVariant = variants.find((v) => v.is_default) || variants[0];

  const originalPrice = firstVariant?.price || 0;
  const { price, oldPrice, discount } = calculateDiscountedPrice(originalPrice, offers);

  const images = (product.images || []).slice(0, 2).map((img) => buildFileUrl(img));

  return {
    _id: product._id,
    title: product.title,
    description: product.description,
    image: images[0] || null,
    price,
    oldPrice,
    discount,
  };
};
const shapeProductDetail = (product, offers = []) => {

  const variants = (product.variants || []).map((v) => {
    const { price, oldPrice, discount } = calculateDiscountedPrice(v.price, offers);
    return { ...v, price, oldPrice, discount };
  });

  const firstVariant = variants.find((v) => v.is_default) || variants[0];

  return {
    ...product,
    images: (product.images || []).map((img) => buildFileUrl(img)),
    variants,
    price: firstVariant?.price ?? 0,
    oldPrice: firstVariant?.oldPrice ?? null,
    discount: firstVariant?.discount ?? 0,
  };
  
};
const toScalar = (v) => {
  if (typeof v === 'string') return v;
  if (typeof v === 'number' && Number.isFinite(v)) return String(v);
  return undefined;
};
const toFiniteNumber = (v) => {
  if (v === undefined || v === null || v === '') return undefined;
  const n = Number(v);
  return Number.isFinite(n) ? n : undefined;
};
const buildValueFilters = (query = {}) => {
  const filters = [];

  for (const [key, raw] of Object.entries(query)) {
    if (RESERVED_QUERY_KEYS.has(key)) continue;

    const values = (Array.isArray(raw) ? raw : [raw])
      .map(toScalar)
      .filter((v) => v !== undefined);
    if (!values.length) continue;

    filters.push({
      values: { $elemMatch: { name: key, value: { $in: values } } },
    });
  }

  return filters;
};
const normalize = (value) => {
    if (value === undefined || value === null) return value;

    const plain = typeof value.toObject === 'function' ? value.toObject() : value;

    const strip = (v) => {
        if (v === undefined || v === null) return v;

        if (v._bsontype === 'Decimal128') return Number(v.toString());
        if (v._bsontype === 'ObjectId') return v.toString();
        if (v instanceof Date) return v.toISOString();

        if (Array.isArray(v)) return v.map(strip);

        if (typeof v === 'object') {
            const { _id, ...rest } = v;
            return Object.fromEntries(Object.keys(rest).sort().map((k) => [k, strip(rest[k])]));
        }

        return v;
    };

    return strip(plain);
};
module.exports = { 
  findProductOrThrow, shapeProduct, generateSku, 
  shapeProductListItem, shapeProductDetail, 
  toScalar, toFiniteNumber, buildValueFilters, normalize };
