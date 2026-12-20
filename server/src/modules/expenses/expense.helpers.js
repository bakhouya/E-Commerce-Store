

const Expense                       = require('../../models/finance/expense.model');
const ExpenseType                   = require('../../models/finance/expense-type.model');
const ApiError                      = require('../../utils/ApiError');
const { EXPENSE_MESSAGES }          = require('./expense.constants');


/* ================================================================================
 * findExpenseOrThrow: find an expense or throw a 404
 * ================================================================================ */
const findExpenseOrThrow = async (expenseId, session = null) => {
    const query = Expense.findOne({ _id: expenseId });
    if (session) query.session(session);
    const expense = await query;
    if (!expense) {
        throw new ApiError(404, EXPENSE_MESSAGES.NOT_FOUND);
    }
    return expense;
};
/* ================================================================================ */


/* ================================================================================
 * findExpenseTypeOrThrow: find an expense type or throw a 404
 * ================================================================================ */
const findExpenseTypeOrThrow = async (expenseTypeId, session = null) => {
    const query = ExpenseType.findOne({ _id: expenseTypeId });
    if (session) query.session(session);
    const expenseType = await query;
    if (!expenseType) {
        throw new ApiError(404, EXPENSE_MESSAGES.EXPENSE_TYPE_NOT_FOUND);
    }
    return expenseType;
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
 * formatExpense: shape an expense for API responses
 * ================================================================================ */
const formatExpense = (expense) => ({...expense, amount: decimalToNumber(expense.amount)});
/* ================================================================================ */
;

module.exports = { findExpenseOrThrow, findExpenseTypeOrThrow, decimalToNumber, formatExpense };