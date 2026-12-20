


const Order = require('../../models/orders/order.model');
const ApiError = require('../../utils/ApiError');
const { ORDER_MESSAGES } = require('./order.constants');

const findOrderOrThrow = async (orderId) => {
  const order = await Order.findOne({ _id: orderId });
  if (!order) throw new ApiError(404, ORDER_MESSAGES.NOT_FOUND);
  return order;
};

const findOrderByTrackingCode = async (code) => {
  const order = await Order.findOne({ tracking_code: code.toUpperCase() })
    .populate('status', 'title code color')
    .populate('city', 'title')
    .lean();
  if (!order) throw new ApiError(404, ORDER_MESSAGES.NOT_FOUND);
  return order;
};

module.exports = { findOrderOrThrow, findOrderByTrackingCode };