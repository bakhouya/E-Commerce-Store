

const Transaction                 = require('../../models/finance/transaction.model');
const ApiError                    = require('../../utils/ApiError');
const { TRANSACTION_MESSAGES }    = require('./transaction.constants');





// ================================================================================
// findTransactionOrThrow: find a transaction or throw a 404
// ================================================================================
const findTransactionOrThrow = async (transactionId) => {
  const transaction = await Transaction.findOne({ _id: transactionId });
  if (!transaction) {
    throw new ApiError(404, TRANSACTION_MESSAGES.NOT_FOUND);
  }
  return transaction;
};
/* ================================================================================ */



// ================================================================================
// decimalToNumber: convert Decimal128 to Number for responses
// --------------------------------------------------------------------------------
// Decimal128 is stored as an object; clients need plain numbers.
// ================================================================================
const decimalToNumber = (value) => {
  if (value === null || value === undefined) return 0;
  return Number(value.toString());
};
/* ================================================================================ */


/* ================================================================================
 * formatTransaction: shape a transaction for API responses
 * --------------------------------------------------------------------------------
 * Converts Decimal128 amounts to plain numbers.
 * Adds a `referenceLabel` based on the populated reference model:
 *   * Order  : tracking_code (e.g. "CMD-2026-0001")
 *   * Refund : reason (e.g. "Produit défectueux")
 *   * Expense: description (e.g. "Loyer bureau")
 * ================================================================================ */
const formatTransaction = (transaction) => {
  const { debit, credit, ...rest } = transaction;

  return {
    ...rest,
    debit: decimalToNumber(debit),
    credit: decimalToNumber(credit),
  };
};
/* ================================================================================ */

module.exports = { findTransactionOrThrow, decimalToNumber, formatTransaction };