

const Refund                    = require('../../models/finance/refund.model');
const Order                     = require('../../models/orders/order.model');
const ApiError                  = require('../../utils/ApiError');
const { REFUND_MESSAGES }       = require('./refund.constants');



/* ================================================================================
 * findRefundOrThrow: find a refund or throw a 404
 * ================================================================================ */
const findRefundOrThrow = async (refundId, session = null) => {
    const query = Refund.findOne({ _id: refundId });
    if (session) query.session(session);
    const refund = await query;
    if (!refund) {
        throw new ApiError(404, REFUND_MESSAGES.NOT_FOUND);
    }
    return refund;
};
/* ================================================================================ */


/* ================================================================================
 * findOrderOrThrow: find an order or throw a 404
 * ================================================================================ */
const findOrderOrThrow = async (orderId, session = null) => {
    const query = Order.findOne({ _id: orderId });
    if (session) query.session(session);
    const order = await query;
    if (!order) {
        throw new ApiError(404, REFUND_MESSAGES.ORDER_NOT_FOUND);
    }
    return order;
};
/* ================================================================================ */


/* ================================================================================
 * decimalToNumber: convert Decimal128 to Number for responses
 * ================================================================================ */
const decimalToNumber = (value) => {
  if (value === null || value === undefined) return 0;
  return Number(value.toString());
};
/* ================================================================================ */


/* ================================================================================
 * formatRefund: shape a refund for API responses
 * ================================================================================ */
const formatRefund = (refund) => ({...refund, amount: decimalToNumber(refund.amount)});
/* ================================================================================ */



module.exports = { findRefundOrThrow, findOrderOrThrow, decimalToNumber, formatRefund };