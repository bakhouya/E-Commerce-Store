
const Reservation = require('../models/sales/reservation.model');
const ProductVariant = require('../models/products/product-variant.model');
const ApiError = require('./ApiError');

const RESERVATION_TTL_MINUTES = 15;

// ================================================================================
// getAvailableStock: stock - sum(active reservations)
// ================================================================================
const getAvailableStock = async (variantId, session = null) => {
  const variant = await ProductVariant.findById(variantId).select('stock').session(session).lean();
  if (!variant) return 0 ;

  const reserved = await Reservation.aggregate([
    { $match: { variant: variant._id, status: 'active' } },
    { $group: { _id: null, total: { $sum: '$quantity' } } },
  ]).session(session);

  const reservedQty = reserved[0]?.total || 0;
  return Math.max(0, variant.stock - reservedQty);
};

// ================================================================================
// reserveStock: atomically reserve stock for an order
// ================================================================================
const reserveStock = async (variantId, orderId, quantity, session = null) => {
  const available = await getAvailableStock(variantId, session);
  if (available < quantity) {
    throw new ApiError(400, `Stock insuffisant. Disponible: ${available}`);
  }

  const expiresAt = new Date(Date.now() + RESERVATION_TTL_MINUTES * 60 * 1000);

  const [reservation] = await Reservation.create(
    [{
      variant: variantId,
      order: orderId,
      quantity,
      status: 'active',
      expires_at: expiresAt,
    }],
    { session }
  );

  return reservation;
};

// ================================================================================
// confirmReservation: confirm reservation (from active OR failed)
// --------------------------------------------------------------------------------
//  A failed reservation can be confirmed again (retry).
// ================================================================================
const confirmReservation = async (orderId, session = null) => {
  await Reservation.updateMany(
    { order: orderId, status: { $in: ['active', 'failed'] } },
    { $set: { status: 'confirmed' } },
    { session }
  );
};

// ================================================================================
// releaseReservation: release reserved stock (order cancelled)
// ================================================================================
const releaseReservation = async (orderId, session = null) => {
  await Reservation.updateMany(
    { order: orderId, status: 'active' },
    { $set: { status: 'released' } },
    { session }
  );
};

// ================================================================================
// deliverReservation: confirm sale on delivery (order delivered)
//   - Decreases stock.
//   - Marks reservation as delivered.
// ================================================================================
const deliverReservation = async (orderId, session = null) => {
  const reservations = await Reservation.find({ order: orderId, status: 'confirmed' }).session(session);

  for (const res of reservations) {
    await ProductVariant.updateOne(
      { _id: res.variant, stock: { $gte: res.quantity } },
      { $inc: { stock: -res.quantity } },
      { session }
    );

    res.status = 'delivered';
    await res.save({ session });
  }
};

// ================================================================================
// returnReservation: return stock on order return (order returned)
//   - Increases stock (product is back in the warehouse).
//   - Marks reservation as returned.
// ================================================================================
const returnReservation = async (orderId, session = null) => {
  const reservations = await Reservation.find({ order: orderId, status: 'delivered' }).session(session);

  for (const res of reservations) {
    await ProductVariant.updateOne(
      { _id: res.variant },
      { $inc: { stock: res.quantity } },
      { session }
    );

    res.status = 'returned';
    await res.save({ session });
  }
};

const failReservation = async (orderId, session = null) => {
  await Reservation.updateMany(
    { order: orderId, status: { $in: ['active', 'confirmed'] } },
    { $set: { status: 'failed' } },
    { session }
  );
};

// ================================================================================
// reactivateReservation: reactivate failed reservations (retry delivery)
// ================================================================================
const reactivateReservation = async (orderId, session = null) => {
  await Reservation.updateMany(
    { order: orderId, status: 'failed' },
    { $set: { status: 'active' } },
    { session }
  );
};

module.exports = {
  getAvailableStock,
  reserveStock,
  confirmReservation,
  releaseReservation,
  deliverReservation,
  returnReservation,
  failReservation,
  reactivateReservation,
  RESERVATION_TTL_MINUTES,
};