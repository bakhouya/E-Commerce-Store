



const Category              = require('../../models/catalog/category.model');
const ApiError              = require('../../utils/ApiError');
const { CATEGORY_MESSAGES } = require('./category.constants');

// ================================================================================
// findCategoryOrThrow: find a category or throw a 404
// ================================================================================
const findCategoryOrThrow = async (categoryId) => {
  const category = await Category.findOne({ _id: categoryId });
  if (!category) {
    throw new ApiError(404, CATEGORY_MESSAGES.NOT_FOUND);
  }
  return category;
};
// ================================================================================
 


// ================================================================================
// slugify: build a URL-friendly slug from a title
// ================================================================================
const slugify = (text) => String(text).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// ================================================================================


module.exports = { findCategoryOrThrow, slugify };