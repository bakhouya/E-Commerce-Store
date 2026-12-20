

/* ================================================================================ */
/* Imports 
/* ================================================================================ */
const OrderStatus               = require('../../models/sales/order-status.model');
const ApiError                  = require('../../utils/ApiError');
const { ORDER_STATUS_MESSAGES } = require('./order-status.constants');
/* ================================================================================ */


/* ================================================================================ */
/* findOrderStatusOrThrow: find an order status or throw a 404
/* ================================================================================ */
const findOrderStatusOrThrow = async (statusId) => {

    const status = await OrderStatus.findOne({ _id: statusId });
    if (!status) {throw new ApiError(404, ORDER_STATUS_MESSAGES.NOT_FOUND);}
    return status;

};
/* ================================================================================ */
 
module.exports = { findOrderStatusOrThrow };