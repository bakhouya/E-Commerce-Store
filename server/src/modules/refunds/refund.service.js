

const mongoose                                              = require('mongoose');
const Refund                                                = require('../../models/finance/refund.model');
const Transaction                                           = require('../../models/finance/transaction.model');
const ApiError                                              = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }                = require('../../utils/pagination');
const { findRefundOrThrow, findOrderOrThrow, formatRefund } = require('./refund.helpers');
const { logAction }                                         = require('../../utils/auditLog');
const { applyChanges }                                      = require('../../utils/applyChanges');
const { createTransaction }                                 = require('../transactions/transaction.service');
const { invalidateTransactionCache }                        = require('../../utils/transactionCache');
const { REFUND_PUBLIC_FIELDS, ALLOWED_UPDATE_FIELDS, REFUND_AUDIT_ACTIONS, REFUND_MESSAGES } = require('./refund.constants');




/* ================================================================================
 * getAllRefunds: paginated list of refunds (admin)
 * ================================================================================ */
const getAllRefunds = async (query = {}) => {

    const { page, limit, skip } = getPagination(query);
    const filter = {};
    if (query.order) filter.order = query.order;
    if (query.status) filter.status = query.status;

    if (query.date_from || query.date_to) {
        filter.createdAt = {};
        if (query.date_from) filter.createdAt.$gte = new Date(query.date_from);
        if (query.date_to) filter.createdAt.$lte = new Date(query.date_to);
    }

    if (query.search) {
        filter.notes = { $regex: query.search, $options: 'i' };
    }

    const [refunds, total] = await Promise.all([
        Refund.find(filter)
        .select(REFUND_PUBLIC_FIELDS)
        .populate({ path: 'order', select: 'tracking_code total' })
        .populate({ path: 'created_by', select: 'username full_name' })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
        Refund.countDocuments(filter),
    ]);

    return {
        refunds: refunds.map(formatRefund),
        pagination: buildPaginationMeta(total, page, limit),
    };
};
/* ================================================================================ */


/* ================================================================================
 * getRefundById: fetch a single refund (admin)
 * ================================================================================ */
const getRefundById = async (refundId) => {
  const refund = await Refund.findOne({ _id: refundId })
    .select(REFUND_PUBLIC_FIELDS)
    .populate({ path: 'order', select: 'tracking_code total' })
    .populate({ path: 'created_by', select: 'username full_name' })
    .lean();

  if (!refund) throw new ApiError(404, REFUND_MESSAGES.NOT_FOUND);
  return formatRefund(refund);
};
/* ================================================================================ */


/* ================================================================================
 * createRefund: admin creates a new refund
 * --------------------------------------------------------------------------------
 * Why?
 *   A refund is recorded manually (customer returns an order).
 *   If the status is "approved", a Transaction is created automatically
 *     (type: expense, source: refund).
 * Why withTransaction?
 *   Ensures the Refund and the Transaction are created atomically.
 * ================================================================================ */
const createRefund = async (data, req = null, actor = null) => {

    const { order, amount, notes, status = 'pending' } = data;

    await findOrderOrThrow(order);

    const session = await mongoose.startSession();
    try {
        let refund;

        await session.withTransaction(async () => {
        refund = await Refund.create(
            [
            {
                order,
                amount,
                notes,
                created_by: actor?._id || null,
                status,
            },
            ],
            { session }
        ).then(([doc]) => doc);

        // Only create a transaction when the refund is approved
        if (status === 'approved') {
            await createTransaction(
            {
                type: 'expense',
                source: 'refund',
                debit: amount,
                credit: 0,
                description: `Remboursement commande ${order}`,
                reference: refund._id,
                referenceModel: 'Refund',
                payment_method: 'cash',
                created_by: actor?._id || null,
                date: new Date(),
                metadata: { refund_status: status },
            },
            session
            );
        }

        return refund;
        });

        invalidateTransactionCache();

        logAction(
        REFUND_AUDIT_ACTIONS.REFUND_CREATED,
        req,
        actor,
        refund,
        REFUND_MESSAGES.CREATED(refund._id)
        );

        return getRefundById(refund._id);
    } finally {
        await session.endSession();
    }

};
/* ================================================================================ */


/* ================================================================================
 * updateRefund: admin updates a refund
 * --------------------------------------------------------------------------------
 * Why withTransaction?
 *   Updates the Refund and its linked Transaction together.
 *   If either fails, both are rolled back.
 * Note:
 *   Cancelled refunds cannot be updated.
 *   If the status changes to "approved", a Transaction is created (if not exists).
 *   If the status changes to "cancelled", the Transaction is cancelled.
 * ================================================================================ */
const updateRefund = async (refundId, data, req = null, actor = null) => {

  const refund = await findRefundOrThrow(refundId);

  if (refund.status === 'cancelled') {
    throw new ApiError(400, REFUND_MESSAGES.CANNOT_UPDATE_CANCELLED);
  }

  const modifications = applyChanges(refund, data, ALLOWED_UPDATE_FIELDS);

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, REFUND_MESSAGES.NO_MODIFICATION);
  }

  const oldStatus = refund.status;

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await refund.save({ session });

      // If status changed to "approved", create a transaction (if not exists)
      if (oldStatus !== 'approved' && refund.status === 'approved') {
        await createTransaction(
          {
            type: 'expense',
            source: 'refund',
            debit: refund.amount,
            credit: 0,
            description: `Remboursement commande ${refund.order}`,
            reference: refund._id,
            referenceModel: 'Refund',
            payment_method: 'cash',
            created_by: actor?._id || null,
            date: new Date(),
            metadata: { refund_status: 'approved' },
          },
          session
        );
      }

      // If status changed to "cancelled", cancel the transaction
      if (oldStatus === 'approved' && refund.status === 'cancelled') {
        await Transaction.updateOne(
          { reference: refund._id, referenceModel: 'Refund' },
          { $set: { status: 'cancelled' } },
          { session }
        );
      }

      // If amount changed and transaction exists, update it
      if (refund.status === 'approved' && modifications.amount) {
        await Transaction.updateOne(
          { reference: refund._id, referenceModel: 'Refund' },
          { $set: { debit: refund.amount } },
          { session }
        );
      }

      return refund;
    });

    invalidateTransactionCache();

    logAction(
      REFUND_AUDIT_ACTIONS.REFUND_UPDATED,
      req,
      actor,
      refund,
      REFUND_MESSAGES.UPDATED(refund._id),
      { modifications }
    );

    return getRefundById(refund._id);
  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */



/* ================================================================================
 * cancelRefund: admin cancels a refund
 * --------------------------------------------------------------------------------
 * Cancelled refunds are excluded from totals.
 * The linked Transaction is also updated to 'cancelled'.
 * ================================================================================ */
const cancelRefund = async (refundId, req = null, actor = null) => {
  const refund = await findRefundOrThrow(refundId);

  if (refund.status === 'cancelled') {
    throw new ApiError(400, 'Ce remboursement est déjà annulé.');
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      refund.status = 'cancelled';
      await refund.save({ session });

      await Transaction.updateOne(
        { reference: refund._id, referenceModel: 'Refund' },
        { $set: { status: 'cancelled' } },
        { session }
      );

      return refund;
    });

    invalidateTransactionCache();

    logAction(
      REFUND_AUDIT_ACTIONS.REFUND_CANCELLED,
      req,
      actor,
      refund,
      REFUND_MESSAGES.CANCELLED(refund._id)
    );

    return getRefundById(refund._id);
  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */



/* ================================================================================
 * deleteRefund: hard delete a refund
 * --------------------------------------------------------------------------------
 * Deletes the refund and its linked Transaction.
 * Uses withTransaction for atomicity.
 * ================================================================================ */
const deleteRefund = async (refundId, req = null, actor = null) => {
  const refund = await findRefundOrThrow(refundId);

  const target = { _id: refund._id };

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await Transaction.deleteOne(
        { reference: refund._id, referenceModel: 'Refund' },
        { session }
      );

      await Refund.deleteOne({ _id: refund._id }, { session });

      return true;
    });

    invalidateTransactionCache();

    logAction(
      REFUND_AUDIT_ACTIONS.REFUND_DELETED,
      req,
      actor,
      target,
      REFUND_MESSAGES.DELETED(target._id)
    );

    return true;
  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */



module.exports = {
  getAllRefunds,
  getRefundById,
  createRefund,
  updateRefund,
  cancelRefund,
  deleteRefund,
};