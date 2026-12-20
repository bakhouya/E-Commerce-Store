
const Transaction                               = require('../../models/finance/transaction.model');
const ApiError                                  = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const { logAction }                             = require('../../utils/auditLog');
const { applyChanges }                          = require('../../utils/applyChanges');
const { findTransactionOrThrow, formatTransaction } = require('./transaction.helpers');
const { TRANSACTION_PUBLIC_FIELDS, ALLOWED_UPDATE_FIELDS, TRANSACTION_AUDIT_ACTIONS, TRANSACTION_MESSAGES} = require('./transaction.constants');




// ================================================================================
// createTransaction: INTERNAL helper used by Order, Refund, Expense services
// --------------------------------------------------------------------------------
// Why?
//   - Transactions are created automatically by other services, not by the API.
//   - Centralizes the creation logic (debit/credit, source, reference).
// What it does:
//   - Validates that exactly one of debit/credit is > 0.
//   - Creates the transaction with is_system: true.
//   - Does NOT log an audit event (the source service logs it).
// Params:
//   - data: { type, source, debit, credit, description, reference, referenceModel,
//            payment_method, created_by, date, notes, metadata }
// ================================================================================
const createTransaction = async (data, session = null) => {
  const {
    type,
    source,
    debit = 0,
    credit = 0,
    description,
    reference = null,
    referenceModel = null,
    payment_method = 'cash',
    created_by = null,
    date = new Date(),
    notes = null,
    metadata = {},
    currency = 'MAD',
  } = data;

  const debitNum = Number(debit);
  const creditNum = Number(credit);

  if (debitNum > 0 && creditNum > 0) {
    throw new ApiError(400, 'Une transaction ne peut pas avoir à la fois débit et crédit.');
  }
  if (debitNum <= 0 && creditNum <= 0) {
    throw new ApiError(400, 'Une transaction doit avoir soit un débit, soit un crédit.');
  }

  const transactionData = {
    type,
    source,
    debit: debitNum,
    credit: creditNum,
    currency,
    description,
    reference,
    referenceModel,
    date,
    is_system: true,
    created_by,
    status: 'completed',
    payment_method,
    notes,
    metadata,
  };

  if (session) {
    const [transaction] = await Transaction.create([transactionData], { session });
    return transaction;
  }

  return Transaction.create(transactionData);
};
// ================================================================================



/* ================================================================================
 * getAllTransactions: paginated list of transactions (admin)
 * ================================================================================ */
const getAllTransactions = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};

  if (query.type) filter.type = query.type;
  if (query.source) filter.source = query.source;
  if (query.status) filter.status = query.status;
  if (query.payment_method) filter.payment_method = query.payment_method;
  if (query.reference) filter.reference = query.reference;
  if (query.referenceModel) filter.referenceModel = query.referenceModel;

  if (query.date_from || query.date_to) {
    filter.date = {};
    if (query.date_from) filter.date.$gte = new Date(query.date_from);
    if (query.date_to) filter.date.$lte = new Date(query.date_to);
  }

  if (query.search) {
    filter.description = { $regex: query.search, $options: 'i' };
  }

  const [transactions, total] = await Promise.all([
    Transaction.find(filter).select(TRANSACTION_PUBLIC_FIELDS).populate({
        path: 'reference',
        select: 'tracking_code description reason',
        transform: (doc) => {
          if (!doc) return doc;
          return {
            _id: doc._id,
            label: doc.tracking_code || doc.description || doc.reason || null,
          };
        },
      })
      .populate({
        path: 'created_by',
        select: 'full_name',
      })
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Transaction.countDocuments(filter),
  ]);

  return {
    transactions: transactions.map(formatTransaction),
    pagination: buildPaginationMeta(total, page, limit),
  };
};
// ================================================================================



/* ================================================================================
 * getTransactionById: fetch a single transaction (admin)
 * ================================================================================ */
const getTransactionById = async (transactionId) => {
  const transaction = await Transaction.findOne({ _id: transactionId })
    .select(TRANSACTION_PUBLIC_FIELDS)
    .populate({
      path: 'reference',
      select: 'tracking_code description reason',
      transform: (doc) => {
        if (!doc) return doc;
        return {
          _id: doc._id,
          label: doc.tracking_code || doc.description || doc.reason || null,
        };
      },
    })
    .populate({path: 'created_by', select: 'full_name'})
    .lean();

  if (!transaction) throw new ApiError(404, TRANSACTION_MESSAGES.NOT_FOUND);
  return formatTransaction(transaction);
};
// ================================================================================



// ================================================================================
// getTotals: financial totals (admin)
// ================================================================================
const getTotals = async ({ startDate, endDate } = {}) => {
  return Transaction.getTotals({ startDate, endDate });
};
// ================================================================================



// ================================================================================
// getTransactionsByReference: transactions for a specific Order/Refund/Expense
// ================================================================================
const getTransactionsByReference = async (referenceId, referenceModel) => {
  const transactions = await Transaction.findByReference(referenceId, referenceModel);
  return transactions.map(formatTransaction);
};
// ================================================================================



// ================================================================================
// updateTransaction: admin updates a manual transaction
// --------------------------------------------------------------------------------
// Why?
//   - System transactions (is_system: true) are immutable.
//   - Only manual transactions (is_system: false) can be updated.
// ================================================================================
const updateTransaction = async (transactionId, data, req = null, actor = null) => {
  const transaction = await findTransactionOrThrow(transactionId);

  if (transaction.is_system) {
    throw new ApiError(403, TRANSACTION_MESSAGES.CANNOT_UPDATE_SYSTEM);
  }

  const modifications = applyChanges(transaction, data, ALLOWED_UPDATE_FIELDS);

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, TRANSACTION_MESSAGES.NO_MODIFICATION);
  }

  await transaction.save();

  logAction(
    TRANSACTION_AUDIT_ACTIONS.TRANSACTION_UPDATED,
    req,
    actor,
    transaction,
    TRANSACTION_MESSAGES.UPDATED(transaction._id),
    { modifications }
  );

  return getTransactionById(transaction._id);
};
// ================================================================================



// ================================================================================
// cancelTransaction: admin cancels a transaction
// --------------------------------------------------------------------------------
// Why?
//   - Cancelled transactions are excluded from totals (status: 'completed').
//   - System transactions cannot be cancelled.
// ================================================================================
const cancelTransaction = async (transactionId, req = null, actor = null) => {
  const transaction = await findTransactionOrThrow(transactionId);

  if (transaction.is_system) {
    throw new ApiError(403, TRANSACTION_MESSAGES.CANNOT_DELETE_SYSTEM);
  }

  if (transaction.status === 'cancelled') {
    throw new ApiError(400, 'Cette transaction est déjà annulée.');
  }

  transaction.status = 'cancelled';
  await transaction.save();

  logAction(
    TRANSACTION_AUDIT_ACTIONS.TRANSACTION_CANCELLED,
    req,
    actor,
    transaction,
    TRANSACTION_MESSAGES.CANCELLED(transaction._id)
  );

  return getTransactionById(transaction._id);
};
// ================================================================================


// ================================================================================
// deleteTransaction: hard delete a manual transaction
// ================================================================================
const deleteTransaction = async (transactionId, req = null, actor = null) => {
  const transaction = await findTransactionOrThrow(transactionId);

  if (transaction.is_system) {
    throw new ApiError(403, TRANSACTION_MESSAGES.CANNOT_DELETE_SYSTEM);
  }

  const target = { _id: transaction._id, description: transaction.description };

  await Transaction.deleteOne({ _id: transaction._id });

  logAction(
    TRANSACTION_AUDIT_ACTIONS.TRANSACTION_DELETED,
    req,
    actor,
    target,
    TRANSACTION_MESSAGES.DELETED(target._id)
  );

  return true;
};
// ================================================================================


module.exports = {
  createTransaction,
  getAllTransactions,
  getTransactionById,
  getTotals,
  getTransactionsByReference,
  updateTransaction,
  cancelTransaction,
  deleteTransaction,
};