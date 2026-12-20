
const Order                                         = require('../../models/orders/order.model');
const Cart                                          = require('../../models/sales/cart.model');
const City                                          = require('../../models/settings/city.model');
const OrderStatus                                   = require('../../models/sales/order-status.model');
const ApiError                                      = require('../../utils/ApiError');
const { logAction }                                 = require('../../utils/auditLog');
const logger                                        = require('../../config/logger');
const { getPagination, buildPaginationMeta }        = require('../../utils/pagination');
const { findOrderOrThrow, findOrderByTrackingCode } = require('./order.helpers');
const { buildOrderItems, computeItemsChanges }      = require('../../utils/order');
const { applyChanges }                              = require('../../utils/applyChanges');
const { calculateShipping }                         = require('../../utils/shipping');
const { createTransaction }                         = require('../transactions/transaction.service');
const { invalidateTransactionCache }                = require('../../utils/transactionCache');
const {
  reserveStock,
  releaseReservation,
  confirmReservation,
  deliverReservation,
  returnReservation,
  failReservation,
  reactivateReservation,
} = require('../../utils/reservation');
const {
  ALLOWED_TRANSITIONS,
  ORDER_AUDIT_ACTIONS,
  ORDER_MESSAGES,
  ORDER_PUBLIC_FIELDS,
} = require('./order.constants');
const { createNotification } = require('../notifications/notification.service');
const { NOTIFICATION_TYPES, NOTIFICATION_AUDIENCES } = require('../notifications/notification.constants');

// Statuts où l'on peut supprimer une commande (réservations déjà libérées/terminées)
const DELETABLE_STATUSES = ['delivered', 'cancelled', 'refunded', 'returned', 'failed'];

// Statuts où l'on peut modifier les articles / infos client
const EDITABLE_STATUSES = ['pending'];

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// ================================================================================
// createOrder: client checkout (from cart)
// ================================================================================
const createOrder = async ({ userId = null, sessionId = null, data }, req = null, actor = null) => {

    /* get */
    const cartFilter = userId ? { user: userId, is_active: true } : { session_id: sessionId, is_active: true };

    /* get active city & order status has code pending */
    const [city, pendingStatus] = await Promise.all([
        City.findOne({ _id: data.city, is_active: true }).lean(),
        OrderStatus.findOne({ code: 'pending', is_active: true }).lean(),
    ]);

    /* check if not exist city & order status return errors not found */
    if (!city) throw new ApiError(404, ORDER_MESSAGES.CITY_NOT_FOUND);
    if (!pendingStatus) throw new ApiError(404, ORDER_MESSAGES.STATUS_NOT_FOUND);

    /* start session for this order */
    const session = await Order.startSession();
    let orderId;

    try {
        await session.withTransaction(async () => {
        // Get cart data by session & check if not exist return error empty cart   
        const cart = await Cart.findOne(cartFilter).session(session);
        if (!cart || !cart.items?.length) {
            throw new ApiError(400, ORDER_MESSAGES.EMPTY_CART);
        }
        // get items & sybtotal from build order items method
        const { items, subtotal } = await buildOrderItems(cart.items);
        // get cost shippings from calculate shipping 
        const { cost: shipping } = await calculateShipping(subtotal);
        // calculate total order
        const total = Math.round((subtotal + shipping) * 100) / 100;
        // create new order with items & total price
        const [order] = await Order.create([{
            user: userId || null,
            session_id: userId ? null : sessionId,
            tracking_code: Order.generateTrackingCode(),
            customer_name: data.customer_name,
            phone: data.phone,
            city: data.city,
            address: data.address,
            note: data.note || null,
            items, subtotal, shipping, total,
            status: pendingStatus._id,
            payment_method: 'cash_on_delivery',
            payment_status: 'pending',
        }], { session });

        orderId = order._id;
        // save reserveStock for track stock variant
        for (const item of items) {
            await reserveStock(item.variant, order._id, item.quantity, session);
        }
        // empty items cart for some session items = []
        const res = await Cart.updateOne(
            { _id: cart._id, 'items.0': { $exists: true } },
            { $set: { items: [] } },
            { session }
        );
        if (res.modifiedCount === 0) {throw new ApiError(409, 'Cart already processed');}
        });
    } finally {await session.endSession();}

    const order = await getOrderById(orderId);

    try {
        await createNotification({
            type: NOTIFICATION_TYPES.ORDER_CREATED,
            title: 'Nouvelle commande',
            message: `Commande ${order.tracking_code} créée.`,
            data: { order_id: order._id, tracking_code: order.tracking_code },
            audience: NOTIFICATION_AUDIENCES.PERMISSION_ORDER_READ,
            created_by: order.customer_name,
        });
    } catch (err) {
        logger.error({ err, orderId }, 'Failed to create notification');
    }

    logAction(
        ORDER_AUDIT_ACTIONS.ORDER_CREATED, req, actor,
        { _id: order._id, title: order.tracking_code },
        ORDER_MESSAGES.CREATED(order.tracking_code)
    );

    return {
        order,
        invoice_url: `/api/v1/orders/${order._id}/invoice`,
    };
};

// ================================================================================
// getAllOrders: admin list (with filters)
// ================================================================================
const getAllOrders = async (query = {}) => {

    const { page, limit, skip } = getPagination(query);

    const filter = {};
    if (query.status) filter.status = query.status;

    if (query.search) {
        const safe = escapeRegex(query.search);
        filter.$or = [
        { tracking_code: { $regex: safe, $options: 'i' } },
        { customer_name: { $regex: safe, $options: 'i' } },
        { phone: { $regex: safe, $options: 'i' } },
        ];
    }

    if (query.from || query.to) {
        filter.createdAt = {};
        if (query.from) {
            const from = new Date(query.from);
            if (isNaN(from)) throw new ApiError(400, 'Date "from" invalide.');
            filter.createdAt.$gte = from;
        }
        if (query.to) {
            const to = new Date(query.to);
            if (isNaN(to)) throw new ApiError(400, 'Date "to" invalide.');
            filter.createdAt.$lte = to;
        }
    }

    const [orders, total] = await Promise.all([
        Order.find(filter)
        .select('tracking_code customer_name phone total status payment_status createdAt')
        .populate('status', 'title code color')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
        Order.countDocuments(filter),
    ]);

    return { orders, pagination: buildPaginationMeta(total, page, limit) };

};

// ================================================================================
// getOrderById: admin detail
// ================================================================================
const getOrderById = async (orderId) => {

    const order = await Order.findById(orderId).select(ORDER_PUBLIC_FIELDS).populate('status', 'title code color').populate('city', 'title').lean();

    if (!order) throw new ApiError(404, ORDER_MESSAGES.NOT_FOUND);
    return order;

};

// ================================================================================
// getOrderByTracking: public tracking (by code)
// ================================================================================
const getOrderByTracking = async (code) => {
  return findOrderByTrackingCode(code);
};

// ================================================================================
// updateOrderStatus: admin updates order status (state machine + transaction)
// --------------------------------------------------------------------------------
//   - State machine (ALLOWED_TRANSITIONS) prevents invalid transitions.
//   - Transaction updates order + reservations atomically.
//   - Optimistic locking (status: currentStatus._id) prevents race conditions.
//   - Audit log is written AFTER the transaction (no duplicates on retry).
// ================================================================================
const updateOrderStatus = async (orderId, statusId, req = null, actor = null) => {

    const order = await findOrderOrThrow(orderId);

    const [currentStatus, newStatus] = await Promise.all([
        OrderStatus.findById(order.status).lean(),
        OrderStatus.findOne({ _id: statusId, is_active: true }).lean(),
    ]);

    if (!currentStatus) throw new ApiError(500, 'Statut actuel introuvable.');
    if (!newStatus) throw new ApiError(404, ORDER_MESSAGES.STATUS_NOT_FOUND);

    // 1. Same status
    if (currentStatus._id.equals(newStatus._id)) {
        throw new ApiError(400, ORDER_MESSAGES.SAME_STATUS);
    }

    // 2. State machine
    if (!ALLOWED_TRANSITIONS[currentStatus.code]?.includes(newStatus.code)) {
        throw new ApiError(400, ORDER_MESSAGES.TRANSITION_NOT_ALLOWED(currentStatus.code, newStatus.code));
    }

    // 3. Prepare update
    const update = { status: newStatus._id };
    if (newStatus.code === 'cancelled') update.cancelled_at = new Date();
    if (newStatus.code === 'delivered') update.delivered_at = new Date();
    if (newStatus.code === 'refunded') update.payment_status = 'refunded';

    // 4. Transaction
    const session = await Order.startSession();
    try {
        await session.withTransaction(async () => {
        const res = await Order.updateOne(
            { _id: order._id, status: currentStatus._id },
            { $set: update },
            { session }
        );

        if (res.modifiedCount === 0) {
            throw new ApiError(409, ORDER_MESSAGES.CONFLICT);
        }

        if (newStatus.code === 'confirmed') {
            await confirmReservation(order._id, session);
        }
        if (newStatus.code === 'out_for_delivery' && currentStatus.code === 'failed') {
            await reactivateReservation(order._id, session);
        }
        if (newStatus.code === 'delivered') {
            await deliverReservation(order._id, session);

            // Record the income transaction INSIDE the session (atomic)
            await createTransaction({
                type: 'income',
                source: 'order',
                debit: 0,
                credit: order.total,
                description: `Paiement commande ${order.tracking_code}`,
                reference: order._id,
                referenceModel: 'Order',
                payment_method: order.payment_method || 'cod',
                created_by: actor?._id || null,
                date: new Date(),
                metadata: {
                    order_tracking_code: order.tracking_code,
                    order_total: order.total,
                    from_status: currentStatus.code,
                    to_status: newStatus.code,
                },
            },
            session
            );
            invalidateTransactionCache();
        }
        if (newStatus.code === 'cancelled') {
            await releaseReservation(order._id, session);
        }
        if (newStatus.code === 'returned') {
            await returnReservation(order._id, session);
        }
        if (newStatus.code === 'failed') {
            await failReservation(order._id, session);
        }
        });
    } finally {
        await session.endSession();
    }

    // 5. Audit (after commit)
    logAction(
        ORDER_AUDIT_ACTIONS.ORDER_STATUS_UPDATED,
        req,
        actor,
        { _id: order._id, title: order.tracking_code },
        ORDER_MESSAGES.STATUS_UPDATED,
        { from: currentStatus.code, to: newStatus.code }
    );

    return getOrderById(order._id);

};

// ================================================================================
// deleteOrder: admin hard delete (only for finished orders)
// --------------------------------------------------------------------------------
//   - Blocks deletion of active orders to avoid orphan reservations.
// ================================================================================
const deleteOrder = async (orderId, req = null, actor = null) => {

    const order = await findOrderOrThrow(orderId);

    const status = await OrderStatus.findById(order.status).lean();
    if (!status || !DELETABLE_STATUSES.includes(status.code)) {
        throw new ApiError(400, ORDER_MESSAGES.DELETE_NOT_ALLOWED || '...');
    }

    if (status.code === 'delivered') {
        await returnReservation(order._id);
    }

    const target = { _id: order._id, title: order.tracking_code };
    await Order.deleteOne({ _id: order._id });

    logAction(ORDER_AUDIT_ACTIONS.ORDER_DELETED, req, actor, target, ORDER_MESSAGES.DELETED);
    return true;

};

// ================================================================================
// updateOrder: admin updates customer info + items (atomic)
// --------------------------------------------------------------------------------
//   - Only allowed while the order is still "pending".
//   - The order is re-read INSIDE the transaction (no stale data).
//   - Callback state is reset at start (withTransaction may retry it).
//   - Audit log is written AFTER the transaction.
// ================================================================================
const updateOrder = async (orderId, data, req = null, actor = null) => {

    // Validate city if provided
    if (data.city) {
        const city = await City.findOne({ _id: data.city, is_active: true }).lean();
        if (!city) throw new ApiError(404, ORDER_MESSAGES.CITY_NOT_FOUND);
    }

    const session = await Order.startSession();
    let modifications = {};
    let orderTitle;

    try {
        await session.withTransaction(async () => {

        // reset (retry safety)
        modifications = {};

        // 1. Re-read order inside the transaction
        const order = await Order.findById(orderId).session(session);
        if (!order) throw new ApiError(404, ORDER_MESSAGES.NOT_FOUND);

        orderTitle = order.tracking_code;

        // 2. Status check (fresh)
        const currentStatus = await OrderStatus.findById(order.status).session(session).lean();
        if (!currentStatus) throw new ApiError(500, 'Statut actuel introuvable.');
        if (!EDITABLE_STATUSES.includes(currentStatus.code)) {
            throw new ApiError(403, ORDER_MESSAGES.STATUS_IMMUTABLE);
        }

        // 3. Customer info
        const customerFields = ['customer_name', 'phone', 'city', 'address', 'note'];
        const customerChanges = applyChanges(order, data, customerFields);

        // 4. Items
        let itemsChanges = null;
        let newItems = null;

        if (Array.isArray(data.items)) {
            const { items, subtotal } = await buildOrderItems(data.items);
            itemsChanges = computeItemsChanges(order.items, items);

            const changed =
            itemsChanges.added.length > 0 ||
            itemsChanges.removed.length > 0 ||
            itemsChanges.updated.length > 0;

            if (changed) {
            newItems = items;
            order.subtotal = subtotal;
            order.total = Math.round((subtotal + order.shipping) * 100) / 100;
            } else {
            itemsChanges = null;
            }
        }

        // 5. No change
        const hasCustomerChanges = Object.keys(customerChanges).length > 0;
        const hasItemsChanges = !!itemsChanges;

        if (!hasCustomerChanges && !hasItemsChanges) {
            throw new ApiError(400, ORDER_MESSAGES.NO_MODIFICATION);
        }

        // 6. Reservations
        if (hasItemsChanges) {
            await releaseReservation(order._id, session);
            for (const item of newItems) {
            await reserveStock(item.variant, order._id, item.quantity, session);
            }
            order.items = newItems;
        }

        await order.save({ session });

        modifications = {
            ...customerChanges,
            ...(hasItemsChanges && { items: itemsChanges }),
        };
        });
    } catch (err) {
        logger.error({ err, orderId }, 'updateOrder transaction failed');
        throw err;
    } finally {
        await session.endSession();
    }

    // Audit (after commit)
    logAction(
        ORDER_AUDIT_ACTIONS.ORDER_UPDATED,
        req,
        actor,
        { _id: orderId, title: orderTitle },
        ORDER_MESSAGES.UPDATED,
        { modifications }
    );

    return getOrderById(orderId);

};




module.exports = {
  createOrder,
  getAllOrders,
  getOrderById,
  getOrderByTracking,
  updateOrderStatus,
  deleteOrder,
  updateOrder,
};