

/* ================================================================================ */
/* Imports 
/* ================================================================================ */
const Supplier                                = require('../../models/catalog/supplier.model');
const ApiError                                = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }  = require('../../utils/pagination');
const { findSupplierOrThrow }                 = require('./supplier.helpers');
const { logAction }                           = require('../../utils/auditLog');
const { applyChanges }                        = require('../../utils/applyChanges');
const {
  SUPPLIER_PUBLIC_FIELDS,
  SUPPLIER_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  SUPPLIER_AUDIT_ACTIONS,
  SUPPLIER_MESSAGES,
  SUPPLIER_OPTION_FIELDS,
} = require('./supplier.constants');
/* ================================================================================ */



/* ================================================================================ */
/* handleDuplicate: translate E11000 to a 409 ApiError
/* ================================================================================ */
const handleDuplicate = (err) => {

  if (err?.code === 11000) {throw new ApiError(409, SUPPLIER_MESSAGES.ALREADY_EXISTS);}
  throw err;

};
/* ================================================================================ */


/* ================================================================================ */
/* getAllSuppliers: paginated list of suppliers (admin)
/* ================================================================================ */
const getAllSuppliers = async (query = {}) => {

    const { page, limit, skip } = getPagination(query);

    const filter = {};

    if (query.is_active !== undefined) {
      filter.is_active = query.is_active === 'true' || query.is_active === true;
    }

    if (query.search) {
      filter.name = { $regex: query.search, $options: 'i' };
    }

    const [suppliers, total] = await Promise.all([
      Supplier.find(filter).select(SUPPLIER_PUBLIC_FIELDS).sort({ name: 1 }).skip(skip).limit(limit).lean(),
      Supplier.countDocuments(filter),
    ]);

    return { suppliers, pagination: buildPaginationMeta(total, page, limit) };

};
/* ================================================================================ */


/* ================================================================================ */
/* getSupplierById: fetch a single supplier (admin)
/* ================================================================================ */
const getSupplierById = async (supplierId) => {

  const supplier = await Supplier.findOne({ _id: supplierId }).select(SUPPLIER_PUBLIC_FIELDS).lean();
  if (!supplier) throw new ApiError(404, SUPPLIER_MESSAGES.NOT_FOUND);
  return supplier;

};
/* ================================================================================ */


/* ================================================================================ */
/* getActiveSuppliers: public list of active suppliers (no pagination)
/* ================================================================================ */
const getActiveSuppliers = async () => {
  return Supplier.find({ is_active: true }).select(SUPPLIER_ACTIVE_FIELDS).sort({ name: 1 }).lean();
};
/* ================================================================================ */


/* ================================================================================ */
/* createSupplier: admin creates a new supplier
/* ================================================================================ */
const createSupplier = async (data, req = null, actor = null) => {

  const { name } = data;
  const exists = await Supplier.findByName(name);
  if (exists) throw new ApiError(409, SUPPLIER_MESSAGES.ALREADY_EXISTS);

  let supplier;
  try {
    supplier = await Supplier.create(data);
  } catch (err) {
    handleDuplicate(err);
  }

  logAction( SUPPLIER_AUDIT_ACTIONS.SUPPLIER_CREATED, req, actor, supplier, SUPPLIER_MESSAGES.CREATED(supplier.name) );
  return getSupplierById(supplier._id);

};
/* ================================================================================ */


/* ================================================================================ */
/* updateSupplier: admin updates a supplier
/* ================================================================================ */
const updateSupplier = async (supplierId, data, req = null, actor = null) => {

  const supplier = await findSupplierOrThrow(supplierId);

  const modifications = applyChanges(supplier, data, ALLOWED_UPDATE_FIELDS);

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, SUPPLIER_MESSAGES.NO_MODIFICATION);
  }

  try {
    await supplier.save();
  } catch (err) {
    handleDuplicate(err);
  }

  logAction( SUPPLIER_AUDIT_ACTIONS.SUPPLIER_UPDATED, req, actor, supplier, SUPPLIER_MESSAGES.UPDATED(supplier.name), { modifications });
  return getSupplierById(supplier._id);

};
/* ================================================================================ */


/* ================================================================================ */
/* deleteSupplier: hard delete a supplier
/* ================================================================================ */
const deleteSupplier = async (supplierId, req = null, actor = null) => {

  const supplier = await findSupplierOrThrow(supplierId);
  const target = { _id: supplier._id, name: supplier.name };
  await Supplier.deleteOne({ _id: supplier._id });

  logAction( SUPPLIER_AUDIT_ACTIONS.SUPPLIER_DELETED, req, actor, target, SUPPLIER_MESSAGES.DELETED(target.name));
  return true;

};
/* ================================================================================ */

/* ================================================================================ */
/* getSupplierOptions: lightweight list for select dropdowns (admin)
/*  The product form needs a simple list: { _id, name }.
/*  Only active suppliers are returned.
/* ================================================================================ */
const getSupplierOptions = async () => {
  return Supplier.find({ is_active: true }).select(SUPPLIER_OPTION_FIELDS).sort({ name: 1 }).lean();
};
/* ================================================================================ */


module.exports = {
  getAllSuppliers,
  getSupplierById,
  getActiveSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
  getSupplierOptions
};