

const mongoose                                  = require('mongoose');
const Expense                                   = require('../../models/finance/expense.model');
const Transaction                               = require('../../models/finance/transaction.model');
const ApiError                                  = require('../../utils/ApiError');

const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const { logAction }                             = require('../../utils/auditLog');
const { applyChanges }                          = require('../../utils/applyChanges');
const { createTransaction }                     = require('../transactions/transaction.service');
const { invalidateTransactionCache }            = require('../../utils/transactionCache');

const { findExpenseOrThrow, findExpenseTypeOrThrow, formatExpense } = require('./expense.helpers');
const { EXPENSE_PUBLIC_FIELDS, ALLOWED_UPDATE_FIELDS, EXPENSE_AUDIT_ACTIONS, EXPENSE_MESSAGES } = require('./expense.constants');





/* ================================================================================
 * getAllExpenses: paginated list of expenses (admin)
 * ================================================================================ */
const getAllExpenses = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};

  if (query.expenseType) filter.expenseType = query.expenseType;
  if (query.status) filter.status = query.status;
  if (query.payment_method) filter.payment_method = query.payment_method;

  if (query.date_from || query.date_to) {
    filter.date = {};
    if (query.date_from) filter.date.$gte = new Date(query.date_from);
    if (query.date_to) filter.date.$lte = new Date(query.date_to);
  }

  if (query.search) {
    filter.description = { $regex: query.search, $options: 'i' };
  }

  const [expenses, total] = await Promise.all([
    Expense.find(filter)
      .select(EXPENSE_PUBLIC_FIELDS)
      .populate('expenseType', 'title')
      .sort({ date: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Expense.countDocuments(filter),
  ]);

  return {
    expenses: expenses.map(formatExpense),
    pagination: buildPaginationMeta(total, page, limit),
  };
};
/* ================================================================================ */



/* ================================================================================
 * getExpenseById: fetch a single expense (admin)
 * ================================================================================ */
const getExpenseById = async (expenseId) => {
  const expense = await Expense.findOne({ _id: expenseId })
    .select(EXPENSE_PUBLIC_FIELDS)
    .populate('expenseType', 'title')
    .lean();

  if (!expense) throw new ApiError(404, EXPENSE_MESSAGES.NOT_FOUND);
  return formatExpense(expense);
};
/* ================================================================================ */



/* ================================================================================
 * createExpense: admin creates a new expense
 * --------------------------------------------------------------------------------
 * Why?
 *  An expense is a manual entry (rent, electricity, ...).
 *  It automatically creates a Transaction (type: expense, source: expense).
 * Why withTransaction?
 *  Ensures the Expense and the Transaction are created atomically.
 *  If either fails, both are rolled back.
 * ================================================================================ */
const createExpense = async (data, req = null, actor = null) => {

  const { expenseType, amount, description, date, payment_method, notes } = data;
  await findExpenseTypeOrThrow(expenseType);
  const session = await mongoose.startSession();
  try {
    let expense;
    let transaction;

    await session.withTransaction(async () => {
      expense = await Expense.create(
        [
          {
            expenseType,
            amount,
            description,
            date: date || new Date(),
            payment_method: payment_method || 'cash',
            created_by: actor?._id || null,
            status: 'completed',
            notes,
          },
        ],
        { session }
      ).then(([doc]) => doc);

      // Create ONE transaction (linked 1:1 to this expense)
      transaction = await createTransaction(
        {
          type: 'expense',
          source: 'expense',
          debit: amount,
          credit: 0,
          description: description || 'Dépense manuelle',
          reference: expense._id,
          referenceModel: 'Expense',
          payment_method: payment_method || 'cash',
          created_by: actor?._id || null,
          date: date || new Date(),
          metadata: {
            expense_type: expenseType,
          },
        },
        session
      );
    });

    // Store the transaction id on the expense (1:1 link)
    expense.transaction = transaction._id;
    await expense.save();
    invalidateTransactionCache();

    logAction(
      EXPENSE_AUDIT_ACTIONS.EXPENSE_CREATED,
      req,
      actor,
      expense,
      EXPENSE_MESSAGES.CREATED(expense.description || expense._id)
    );

    return getExpenseById(expense._id);

  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */





/* ================================================================================
 * updateExpense: admin updates an expense
 * --------------------------------------------------------------------------------
 * Why withTransaction?
 *  Updates the Expense and its linked Transaction together.
 *  If either fails, both are rolled back.
 * Note:
 *  Cancelled expenses cannot be updated.
 *  Only whitelisted fields can be updated.
 * ================================================================================ */
const updateExpense = async (expenseId, data, req = null, actor = null) => {
  const expense = await findExpenseOrThrow(expenseId);

  if (expense.status === 'cancelled') {
    throw new ApiError(400, EXPENSE_MESSAGES.CANNOT_UPDATE_CANCELLED);
  }

  const modifications = applyChanges(expense, data, ALLOWED_UPDATE_FIELDS);

  if (!Object.keys(modifications).length) {
    throw new ApiError(400, EXPENSE_MESSAGES.NO_MODIFICATION);
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      await expense.save({ session });

      // Find the linked transaction by reference (no `expense.transaction` field)
      await Transaction.updateOne(
        { reference: expense._id, referenceModel: 'Expense' },
        {
          $set: {
            debit: expense.amount,
            description: expense.description,
            payment_method: expense.payment_method,
            date: expense.date,
          },
        },
        { session }
      );
    });
    invalidateTransactionCache();
    logAction(
      EXPENSE_AUDIT_ACTIONS.EXPENSE_UPDATED,
      req,
      actor,
      expense,
      EXPENSE_MESSAGES.UPDATED(expense._id),
      { modifications }
    );

    return getExpenseById(expense._id);
  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */
 


/* ================================================================================
 * cancelExpense: admin cancels an expense
 * --------------------------------------------------------------------------------
 * Cancelled expenses are excluded from totals (status: 'completed').
 * The linked Transaction is also updated to 'cancelled'.
 * ================================================================================ */
const cancelExpense = async (expenseId, req = null, actor = null) => {
  const expense = await findExpenseOrThrow(expenseId);

  if (expense.status === 'cancelled') {
    throw new ApiError(400, 'Cette dépense est déjà annulée.');
  }

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      expense.status = 'cancelled';
      await expense.save({ session });

      // Cancel the linked transaction (NOT create a new one)
      if (expense.transaction) {
        await Transaction.updateOne(
          { _id: expense.transaction },
          { $set: { status: 'cancelled' } },
          { session }
        );
      }
    });
    invalidateTransactionCache();
    logAction(
      EXPENSE_AUDIT_ACTIONS.EXPENSE_CANCELLED,
      req,
      actor,
      expense,
      EXPENSE_MESSAGES.CANCELLED(expense._id)
    );

    return getExpenseById(expense._id);
  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */



/* ================================================================================
 * deleteExpense: hard delete an expense
 * --------------------------------------------------------------------------------
 * Deletes the expense and marks its linked Transaction as cancelled.
 * Uses withTransaction for atomicity.
 * ================================================================================ */
const deleteExpense = async (expenseId, req = null, actor = null) => {
  const expense = await findExpenseOrThrow(expenseId);

  const target = { _id: expense._id, description: expense.description };

  const session = await mongoose.startSession();
  try {
    await session.withTransaction(async () => {
      // Delete the linked transaction
      if (expense.transaction) {
        await Transaction.deleteOne({ _id: expense.transaction }, { session });
      }
      await Expense.deleteOne({ _id: expense._id }, { session });
    });
    invalidateTransactionCache();
    logAction(
      EXPENSE_AUDIT_ACTIONS.EXPENSE_DELETED,
      req,
      actor,
      target,
      EXPENSE_MESSAGES.DELETED(target._id)
    );

    return true;
  } finally {
    await session.endSession();
  }
};
/* ================================================================================ */




module.exports = {
  getAllExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  cancelExpense,
  deleteExpense,
};