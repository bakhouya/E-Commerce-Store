

const ExpenseType                   = require('../../models/finance/expense-type.model');
const ApiError                      = require('../../utils/ApiError');
const { logAction }                 = require('../../utils/auditLog');
const { applyChanges }              = require('../../utils/applyChanges');
const { getPagination, buildPaginationMeta } = require('../../utils/pagination');
const { processImage, deleteImage } = require('../../middlewares/upload.middleware');
const { buildFileUrl }              = require('../../utils/file');
const { findExpenseTypeOrThrow }    = require('./expense-type.helpers');
const {
  EXPENSE_TYPE_PUBLIC_FIELDS,
  EXPENSE_TYPE_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  EXPENSE_TYPE_AUDIT_ACTIONS,
  EXPENSE_TYPE_MESSAGES } = require('./expense-type.constants');


// ================================================================================
// handleDuplicate: translate E11000 to a 409 ApiError
// ================================================================================
const handleDuplicate = (err) => {
  if (err?.code === 11000) throw new ApiError(409, EXPENSE_TYPE_MESSAGES.ALREADY_EXISTS);
  throw err;
};
// ================================================================================


// ================================================================================
// getAllExpenseTypes: paginated list (admin)
// ================================================================================
const getAllExpenseTypes = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};
  if (query.is_active !== undefined) filter.is_active = query.is_active === 'true' || query.is_active === true;
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { code: { $regex: query.search, $options: 'i' } },
    ];
  }

  const [expenseTypes, total] = await Promise.all([
    ExpenseType.find(filter).select(EXPENSE_TYPE_PUBLIC_FIELDS).sort({ title: 1 }).skip(skip).limit(limit).lean(),
    ExpenseType.countDocuments(filter),
  ]);

  return {
    expenseTypes: expenseTypes.map((t) => ({ ...t, image: buildFileUrl(t.image) })),
    pagination: buildPaginationMeta(total, page, limit),
  };
};
// ================================================================================


// ================================================================================
// getExpenseTypeById: admin detail
// ================================================================================
const getExpenseTypeById = async (expenseTypeId) => {
  const expenseType = await ExpenseType.findOne({ _id: expenseTypeId }).select(EXPENSE_TYPE_PUBLIC_FIELDS).lean();
  if (!expenseType) throw new ApiError(404, EXPENSE_TYPE_MESSAGES.NOT_FOUND);
  return { ...expenseType, image: buildFileUrl(expenseType.image) };
};
// ================================================================================


// ================================================================================
// getActiveExpenseTypes: public list (for select dropdowns)
// ================================================================================
const getActiveExpenseTypes = async () => {
    const types = await ExpenseType.find({ is_active: true }).select(EXPENSE_TYPE_ACTIVE_FIELDS).sort({ title: 1 }).lean();
    return types.map((t) => ({ ...t, image: buildFileUrl(t.image) }));
};
// ================================================================================


// ================================================================================
// createExpenseType: admin creates a new expense type
// ================================================================================
const createExpenseType = async (data, file = null, req = null, actor = null) => {
    
    const { code } = data;

    const exists = await ExpenseType.findOne({ code }).lean();
    if (exists) throw new ApiError(409, EXPENSE_TYPE_MESSAGES.ALREADY_EXISTS);

    const imagePath = await processImage(file, 'expense-types');

    let expenseType;
    try {
      expenseType = await ExpenseType.create({ ...data, image: imagePath });
    } catch (err) {
      await deleteImage(imagePath);
      handleDuplicate(err);
    }

    logAction(EXPENSE_TYPE_AUDIT_ACTIONS.EXPENSE_TYPE_CREATED, req, actor, expenseType, EXPENSE_TYPE_MESSAGES.CREATED(expenseType.title));
    return getExpenseTypeById(expenseType._id);

};
// ================================================================================


// ================================================================================
// updateExpenseType: admin updates an expense type (code is immutable)
// ================================================================================
const updateExpenseType = async (expenseTypeId, data, file = null, req = null, actor = null) => {

    const expenseType   = await findExpenseTypeOrThrow(expenseTypeId);
    const modifications = applyChanges(expenseType, data, ALLOWED_UPDATE_FIELDS);
    let newImagePath    = null;
    const oldImage      = expenseType.image;

    if (file) {
        newImagePath        = await processImage(file, 'expense-types');
        expenseType.image   = newImagePath;
        modifications.image = { avant: oldImage, après: newImagePath };
    }
    if (!Object.keys(modifications).length) {
      throw new ApiError(400, EXPENSE_TYPE_MESSAGES.NO_MODIFICATION);
    }
    try {
      await expenseType.save();
    } catch (err) {
      if (newImagePath) await deleteImage(newImagePath);
      handleDuplicate(err);
    }

    if (newImagePath && oldImage) await deleteImage(oldImage);

    logAction(
      EXPENSE_TYPE_AUDIT_ACTIONS.EXPENSE_TYPE_UPDATED,
      req,
      actor,
      expenseType,
      EXPENSE_TYPE_MESSAGES.UPDATED(expenseType.title),
      { modifications }
    );

    return getExpenseTypeById(expenseType._id);

};
// ================================================================================


module.exports = {
  getAllExpenseTypes,
  getExpenseTypeById,
  getActiveExpenseTypes,
  createExpenseType,
  updateExpenseType,
};
