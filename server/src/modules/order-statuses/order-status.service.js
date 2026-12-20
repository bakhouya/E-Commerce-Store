
/* ================================================================================ */
/* Imports 
/* ================================================================================ */
const OrderStatus                               = require('../../models/sales/order-status.model');
const ApiError                                  = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const { findOrderStatusOrThrow }                = require('./order-status.helpers');
const { logAction }                             = require('../../utils/auditLog');
const { applyChanges }                          = require('../../utils/applyChanges');

const {
  ORDER_STATUS_PUBLIC_FIELDS,
  ORDER_STATUS_ACTIVE_FIELDS,
  ALLOWED_UPDATE_FIELDS,
  ORDER_STATUS_AUDIT_ACTIONS,
  ORDER_STATUS_MESSAGES,
} = require('./order-status.constants');
/* ================================================================================ */




/* ================================================================================ */
/* handleDuplicate: translate E11000 to a 409 ApiError
/* ================================================================================ */
const handleDuplicate = (err) => {
    if (err?.code === 11000) {throw new ApiError(409, ORDER_STATUS_MESSAGES.ALREADY_EXISTS);}
    throw err;
};
/* ================================================================================ */



/* ================================================================================ */
/* getAllOrderStatuses: paginated list of order statuses (admin)
/* ================================================================================ */
const getAllOrderStatuses = async (query = {}) => {

  const { page, limit, skip } = getPagination(query);
  const filter = {};
  if (query.is_active !== undefined) {
    filter.is_active = query.is_active === 'true' || query.is_active === true;
  }
  if (query.search) {
    filter.$or = [
      { title: { $regex: query.search, $options: 'i' } },
      { code: { $regex: query.search, $options: 'i' } },
    ];
  }
  const [statuses, total] = await Promise.all([
    OrderStatus.find(filter).select(ORDER_STATUS_PUBLIC_FIELDS).sort({ title: 1 }).skip(skip).limit(limit).lean(),
    OrderStatus.countDocuments(filter),
  ]);
  return { statuses, pagination: buildPaginationMeta(total, page, limit) };
  
};
/* ================================================================================ */


/* ================================================================================ */
/* getOrderStatusById: fetch a single order status (admin)
/* ================================================================================ */
const getOrderStatusById = async (statusId) => {

  const status = await OrderStatus.findOne({ _id: statusId }).select(ORDER_STATUS_PUBLIC_FIELDS).lean();
  if (!status) throw new ApiError(404, ORDER_STATUS_MESSAGES.NOT_FOUND);
  return status;

};
/* ================================================================================ */


/* ================================================================================ */
/* getActiveOrderStatuses: public list of active statuses (no pagination)
/* ================================================================================ */
const getActiveOrderStatuses = async () => {
  return OrderStatus.find({ is_active: true }).select(ORDER_STATUS_ACTIVE_FIELDS).sort({ title: 1 }).lean();
};
/* ================================================================================ */


/* ================================================================================ */
/* createOrderStatus: admin creates a new order status
/* ================================================================================ */
const createOrderStatus = async (data, req = null, actor = null) => {

  const { code } = data;

  const exists = await OrderStatus.findByCode(code);
  if (exists) throw new ApiError(409, ORDER_STATUS_MESSAGES.ALREADY_EXISTS);

  let status;
  try {
    status = await OrderStatus.create(data);
  } catch (err) {
    handleDuplicate(err);
  }

  logAction(ORDER_STATUS_AUDIT_ACTIONS.ORDER_STATUS_CREATED,req,actor,status,ORDER_STATUS_MESSAGES.CREATED(status.title));
  return getOrderStatusById(status._id);

};
/* ================================================================================ */


/* ================================================================================ */
/* updateOrderStatus: admin updates an order status
/* ================================================================================ */
/* Why no code?
/*  The code is immutable (the app logic relies on it).
/*  If a code is provided, reject the request explicitly.
/* ================================================================================ */
const updateOrderStatus = async (statusId, data, req = null, actor = null) => {

  const status = await findOrderStatusOrThrow(statusId);

  if (data.code !== undefined) {
    throw new ApiError(400, ORDER_STATUS_MESSAGES.CODE_IMMUTABLE);
  }

  const modifications = applyChanges(status, data, ALLOWED_UPDATE_FIELDS);

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, ORDER_STATUS_MESSAGES.NO_MODIFICATION);
  }

  try {
    await status.save();
  } catch (err) {
    handleDuplicate(err);
  }

  logAction( ORDER_STATUS_AUDIT_ACTIONS.ORDER_STATUS_UPDATED, req, actor, status, ORDER_STATUS_MESSAGES.UPDATED(status.title), { modifications });
  return getOrderStatusById(status._id);

};
/* ================================================================================ */


/* ================================================================================ */
/* deleteOrderStatus: hard delete an order status
/* ================================================================================ */
const deleteOrderStatus = async (statusId, req = null, actor = null) => {
    
  const status = await findOrderStatusOrThrow(statusId);

  const target = { _id: status._id, title: status.title };

  await OrderStatus.deleteOne({ _id: status._id });

  logAction( ORDER_STATUS_AUDIT_ACTIONS.ORDER_STATUS_DELETED, req, actor, target, ORDER_STATUS_MESSAGES.DELETED(target.title));

  return true;

};
/* ================================================================================ */


module.exports = {
  getAllOrderStatuses,
  getOrderStatusById,
  getActiveOrderStatuses,
  createOrderStatus,
  updateOrderStatus,
  deleteOrderStatus,
};