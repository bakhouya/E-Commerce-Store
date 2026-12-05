

const Supplier = require('../../models/catalog/supplier.model');
const ApiError = require('../../utils/ApiError');
const { SUPPLIER_MESSAGES } = require('./supplier.constants');

/* ================================================================================ */
/* findSupplierOrThrow: find a supplier or throw a 404
/* ================================================================================ */
const findSupplierOrThrow = async (supplierId) => {
  const supplier = await Supplier.findOne({ _id: supplierId });
  if (!supplier) {throw new ApiError(404, SUPPLIER_MESSAGES.NOT_FOUND);}
  return supplier;
};
/* ================================================================================ */

module.exports = { findSupplierOrThrow };