

const Category                                  = require('../../models/catalog/category.model');
const ApiError                                  = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const { findCategoryOrThrow }                   = require('./category.helpers');
const { logAction }                             = require('../../utils/auditLog');
const { processImage, deleteImage }             = require('../../middlewares/upload.middleware');
const { buildFileUrl }                          = require('../../utils/file');
const { applyChanges }                          = require('../../utils/applyChanges');
const { slugify }                               = require('../../utils/slugify');
const {
  CATEGORY_PUBLIC_FIELDS,
  CATEGORY_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  CATEGORY_AUDIT_ACTIONS,
  CATEGORY_MESSAGES,
  CATEGORY_OPTION_FIELDS,
} = require('./category.constants');





// ================================================================================
// handleDuplicate: translate E11000 to a 409 ApiError
// ================================================================================
const handleDuplicate = (err) => {

    if (err?.code === 11000) {
      const field = Object.keys(err.keyPattern || {})[0];
      if (field === 'slug') throw new ApiError(409, CATEGORY_MESSAGES.SLUG_EXISTS);
      throw new ApiError(409, CATEGORY_MESSAGES.ALREADY_EXISTS);
    }
    throw err;

};
// ================================================================================

// ================================================================================
// getAllCategories: paginated list of categories (admin)
// ================================================================================
const getAllCategories = async (query = {}) => {

  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.is_active !== undefined) {
    filter.is_active = query.is_active === 'true' || query.is_active === true;
  }
  if (query.search) {
    filter.title = { $regex: query.search, $options: 'i' };
  }
  const [categories, total] = await Promise.all([
    Category.find(filter).select(CATEGORY_PUBLIC_FIELDS).sort({ title: 1 }).skip(skip).limit(limit).lean(),
    Category.countDocuments(filter),
  ]);
  return {
    categories: categories.map((c) => ({ ...c, image: buildFileUrl(c.image) })),
    pagination: buildPaginationMeta(total, page, limit),
  };

};
// ================================================================================


// ================================================================================
// getCategoryById: fetch a single category (admin)
// ================================================================================
const getCategoryById = async (categoryId) => {
    const category = await Category.findOne({ _id: categoryId }).select(CATEGORY_PUBLIC_FIELDS).lean();
    if (!category) throw new ApiError(404, CATEGORY_MESSAGES.NOT_FOUND);
    return { ...category, image: buildFileUrl(category.image) };
};
// ================================================================================


// ================================================================================
// getActiveCategories: public list of active categories (no pagination)
// ================================================================================
const getActiveCategories = async () => {
    const categories = await Category.find({ is_active: true }).select(CATEGORY_ACTIVE_FIELDS).sort({ title: 1 }).lean();
    return categories.map((c) => ({ ...c, image: buildFileUrl(c.image) }));
};
// ================================================================================



// ================================================================================
// createCategory: admin creates a new category (image uploaded via Multer)
// ================================================================================
const createCategory = async (data, file = null, req = null, actor = null) => {

    const { title, description, is_active } = data;
    const exists = await Category.findByTitle(title);
    if (exists) throw new ApiError(409, CATEGORY_MESSAGES.ALREADY_EXISTS);
    // Auto-generate the slug from the title
    const slug = slugify(title);
    const imagePath = await processImage(file, 'categories');

    let category;
    try {
      category = await Category.create({ title, slug, description, image: imagePath, is_active: is_active ?? true });
    } catch (err) {
      await deleteImage(imagePath);
      handleDuplicate(err);
    }

    logAction( CATEGORY_AUDIT_ACTIONS.CATEGORY_CREATED, req, actor, category, CATEGORY_MESSAGES.CREATED(category.title));
    return getCategoryById(category._id);

};
// ================================================================================



// ================================================================================
// updateCategory: admin updates a category (optionally replaces the image)
// ================================================================================
const updateCategory = async (categoryId, data, file = null, req = null, actor = null) => {
  
  const category = await findCategoryOrThrow(categoryId);
  const oldImage = category.image;

  const modifications = applyChanges(category, data, ALLOWED_UPDATE_FIELDS);

  let newImagePath = null;

  if (file) {
    newImagePath = await processImage(file, 'categories');
    category.image = newImagePath;
    modifications.image = { avant: oldImage, après: newImagePath };
  } else if (data.image === null && oldImage) {
    category.image = null;
    modifications.image = { avant: oldImage, après: null };
    await deleteImage(oldImage);
  } else if (data.image !== undefined && data.image !== category.image) {
    category.image = data.image ;
    modifications.image = { avant: oldImage, après: data.image };
  }

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, CATEGORY_MESSAGES.NO_MODIFICATION);
  }

  try {
    await category.save();
  } catch (err) {
    if (newImagePath) await deleteImage(newImagePath);
    handleDuplicate(err);
  }

  if (newImagePath && oldImage) await deleteImage(oldImage);

  logAction( CATEGORY_AUDIT_ACTIONS.CATEGORY_UPDATED, req, actor, category, CATEGORY_MESSAGES.UPDATED(category.title), { modifications });
  return getCategoryById(category._id);

};
// ================================================================================
  


// ================================================================================
// deleteCategory: hard delete a category (and its image)
// ================================================================================
const deleteCategory = async (categoryId, req = null, actor = null) => {

    const category = await findCategoryOrThrow(categoryId);

    const target = { _id: category._id, title: category.title };

    await Category.deleteOne({ _id: category._id });

    if (category.image) await deleteImage(category.image);

    logAction( CATEGORY_AUDIT_ACTIONS.CATEGORY_DELETED, req, actor, target, CATEGORY_MESSAGES.DELETED(target.title));
    return true;

};
// ================================================================================


// ================================================================================
// getCategoryOptions: lightweight list for select dropdowns (admin)
// --------------------------------------------------------------------------------
// Why?
//   - The product form needs a simple list: { _id, title }.
//   - Only active categories are returned.
// ================================================================================
const getCategoryOptions = async () => {
  return Category.find({ is_active: true }).select(CATEGORY_OPTION_FIELDS).sort({ title: 1 }).lean();
};
// ================================================================================

module.exports = {
  getAllCategories,
  getCategoryById,
  getActiveCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getCategoryOptions,
};