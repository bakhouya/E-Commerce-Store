


/* ================================================================================ */
/* ================================================================================ */
const ExpenseType               = require('../../models/finance/expense-type.model');
const ApiError                  = require('../../utils/ApiError');
const { EXPENSE_TYPE_MESSAGES } = require('./expense-type.constants');
/* ================================================================================ */

/* ================================================================================ */
/* ================================================================================ */
const findExpenseTypeOrThrow = async (expenseTypeId) => {
    const expenseType = await ExpenseType.findOne({ _id: expenseTypeId });
    if (!expenseType) throw new ApiError(404, EXPENSE_TYPE_MESSAGES.NOT_FOUND);
    return expenseType;
};
/* ================================================================================ */

module.exports = { findExpenseTypeOrThrow };