

const mongoose = require('mongoose');
const { descriptionField } = require('../fields/fields');

// ================================================================================
// expenseSchema: a manual expense (rent, electricity, salaries, ...)
// --------------------------------------------------------------------------------
// Why?
//   - Stores manual expenses that are not tied to an order or a refund.
//   - Each expense creates an automatic Transaction (source: 'expense').
// Fields:
//  expenseType: reference to ExpenseType (category of expense)
//  amount: positive number (Decimal128)
//  currency: ISO code (default MAD)
//  description: human-readable label
//  date: when the expense occurred (default: now)
//  payment_method: cash, card, cod, bank_transfer
//  created_by: the user who recorded the expense
//  status: completed, pending, cancelled
//  notes: optional free text
//  metadata: flexible extra data
// ================================================================================
const expenseSchema = new mongoose.Schema(
  {
    expenseType: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ExpenseType',
      required: [true, 'Le type de dépense est requis'],
      index: true,
    },
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: [true, 'Le montant est requis'],
      default: mongoose.Types.Decimal128.fromString('0.00'),
    },
    description: descriptionField(),
    date: {
      type: Date,
      default: Date.now,
      index: true,
    },
    transaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Transaction',
      default: null,
    },
    payment_method: {
      type: String,
      enum: {
        values: ['cash', 'card', 'cod', 'bank_transfer'],
        message: 'Le moyen de paiement doit être "cash", "card", "cod" ou "bank_transfer"',
      },
      default: 'cash',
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
//   - Composite indexes for reporting (by type, by period, by status).
// ================================================================================
expenseSchema.index({ expenseType: 1, date: -1 });
expenseSchema.index({ date: -1 });
expenseSchema.index({ status: 1, date: -1 });
expenseSchema.index({ created_by: 1 });

// ================================================================================
// Validation: amount must be > 0
// --------------------------------------------------------------------------------
// Why?
//   - An expense must have a positive amount.
// ================================================================================
expenseSchema.pre('validate', async function () {
  const amount = Number(this.amount.toString());
  if (amount <= 0) {
    throw new Error('Le montant doit être supérieur à 0');
  }
});

// ================================================================================
// Static: getTotals
// --------------------------------------------------------------------------------
// Why?
//   - Returns total expenses for a date range.
// ================================================================================
expenseSchema.statics.getTotals = async function ({ startDate, endDate } = {}) {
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
        total: { $sum: '$amount' },
      },
    },
  ]);

  return totals?.total ? Number(totals.total.toString()) : 0;
};

module.exports = mongoose.model('Expense', expenseSchema);