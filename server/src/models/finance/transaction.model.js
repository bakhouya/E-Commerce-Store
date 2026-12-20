const mongoose = require('mongoose');
const { descriptionField } = require('../fields/fields');

// ================================================================================
// transactionSchema: a financial movement (income or expense)
// --------------------------------------------------------------------------------
// Why?
//   - Central ledger for all money movements (income + expenses).
//   - Uses double-entry style: debit (out) and credit (in).
//     * income  → credit > 0, debit = 0
//     * expense → debit > 0, credit = 0
// Fields:
//   - type: income or expense (classification)
//   - source: order, refund, or expense (where it comes from)
//   - debit: amount going out (Decimal128, 0 for income)
//   - credit: amount coming in (Decimal128, 0 for expense)
//   - currency: ISO code (default MAD)
//   - description: human-readable label
//   - reference: the source document id (Order, Refund, Expense)
//   - referenceModel: the source model name ('Order', 'Refund', 'Expense')
//   - date: when the movement occurred (default: now)
//   - is_system: true when created automatically by the system
//   - created_by: the user who triggered it (for manual entries)
//   - status: completed, pending, or cancelled
//   - payment_method: cash, card, cod, bank_transfer
//   - notes: optional free text
//   - metadata: flexible extra data
// ================================================================================
const transactionSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: {
        values: ['income', 'expense'],
        message: 'Le type doit être "income" ou "expense"',
      },
      required: [true, 'Le type de transaction est requis'],
      index: true,
    },
    source: {
      type: String,
      enum: {
        values: ['order', 'refund', 'expense'],
        message: 'La source doit être "order", "refund" ou "expense"',
      },
      required: [true, 'La source de la transaction est requise'],
      index: true,
    },
    debit: {
      type: mongoose.Schema.Types.Decimal128,
      default: mongoose.Types.Decimal128.fromString('0.00'),
    },
    credit: {
      type: mongoose.Schema.Types.Decimal128,
      default: mongoose.Types.Decimal128.fromString('0.00'),
    },
    description: descriptionField(),
    reference: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'referenceModel',
      default: null,
    },
    referenceModel: {
      type: String,
      enum: ['Order', 'Refund', 'Expense'],
      default: null,
    },
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    is_system: {
      type: Boolean,
      default: false,
      index: true,
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['completed', 'pending', 'cancelled'],
        message: 'Le statut doit être "completed", "pending" ou "cancelled"',
      },
      default: 'completed',
      index: true,
    },
    payment_method: {
      type: String,
      enum: {
        values: ['cash', 'card', 'cod', 'bank_transfer'],
        message: 'Le moyen de paiement doit être "cash", "card", "cod" ou "bank_transfer"',
      },
      default: 'cash',
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes trop longues'],
      default: null,
    },
    metadata: {
      type: Object,
      default: {},
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// ================================================================================
// Indexes
// --------------------------------------------------------------------------------
// Why?
//   - Composite indexes for common queries (reporting, filtering by period/type).
//   - reference + referenceModel: fast lookup of transactions for a source.
// ================================================================================
transactionSchema.index({ type: 1, status: 1, date: -1 });
transactionSchema.index({ source: 1, date: -1 });
transactionSchema.index({ reference: 1, referenceModel: 1 });
transactionSchema.index({ date: -1 });
transactionSchema.index({ created_by: 1 });

// ================================================================================
// Validation: exactly one of debit or credit must be > 0
// --------------------------------------------------------------------------------
// Why?
//   - A transaction is either money in (credit) or money out (debit), not both.
//   - Prevents accidental entries with both zero or both positive.
// Note:
//   - Decimal128 values are converted to Number for the check.
// ================================================================================
transactionSchema.pre('validate', async function () {
    const debit = Number(this.debit.toString());
    const credit = Number(this.credit.toString());

    const hasDebit = debit > 0;
    const hasCredit = credit > 0;

    if (hasDebit && hasCredit) {
        throw new Error('Une transaction ne peut pas avoir à la fois débit et crédit');
    }
    if (!hasDebit && !hasCredit) {
        throw new Error('Une transaction doit avoir soit un débit, soit un crédit');
    }
});

// ================================================================================
// Static: getTotals
// --------------------------------------------------------------------------------
// Why?
//   - Returns total debit, total credit, and net balance for a date range.
//   - Net = credit - debit (positive = profit, negative = loss).
// Note:
//   - Decimal128 values are converted to Number for the arithmetic.
// ================================================================================
transactionSchema.statics.getTotals = async function ({ startDate, endDate } = {}) {
  const match = { status: 'completed' };
  if (startDate || endDate) {
    match.date = {};
    if (startDate) match.date.$gte = new Date(startDate);
    if (endDate) match.date.$lte = new Date(endDate);
  }

  const [totals] = await this.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        debit: { $sum: '$debit' },
        credit: { $sum: '$credit' },
      },
    },
  ]);

  const debit = totals?.debit ? Number(totals.debit.toString()) : 0;
  const credit = totals?.credit ? Number(totals.credit.toString()) : 0;

  return { debit, credit, net: credit - debit };

};

// ================================================================================
// Static: findByReference
// --------------------------------------------------------------------------------
// Look up transactions for a specific Order, Refund, or Expense.
// ================================================================================
transactionSchema.statics.findByReference = function (referenceId, referenceModel) {
  return this.find({ reference: referenceId, referenceModel }).sort({ date: -1 }).lean();
};

module.exports = mongoose.model('Transaction', transactionSchema);