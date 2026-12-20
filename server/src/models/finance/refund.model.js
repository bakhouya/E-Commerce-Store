

const mongoose = require('mongoose');


/* ================================================================================
 * refundSchema: a refund (money returned to a customer)
 * --------------------------------------------------------------------------------
 * Why?
 *  A customer may return an order (partially or fully).
 *  The admin records a refund with the amount to return.
 *  Each refund creates an automatic Transaction (source: 'refund').
 * Fields:
 *  order: reference to the Order being refunded
 *  amount: positive number (Decimal128)
 *  notes: optional notes (reason, details)
 *  created_by: the user who recorded the refund
 *  status: pending, approved, refunded, cancelled
 * ================================================================================ */
const refundSchema = new mongoose.Schema(
  {
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Order',
      required: [true, 'La commande est requise'],
      index: true,
    },
    amount: {
      type: mongoose.Schema.Types.Decimal128,
      required: [true, 'Le montant est requis'],
      default: mongoose.Types.Decimal128.fromString('0.00'),
    },
    notes: {
      type: String,
      trim: true,
      maxlength: [1000, 'Notes trop longues'],
      default: null,
    },
    created_by: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: ['pending', 'approved', 'refunded', 'cancelled'],
        message: 'Le statut doit être "pending", "approved", "refunded" ou "cancelled"',
      },
      default: 'pending',
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
/* ================================================================================ */


/* ================================================================================
 * Indexes
 * --------------------------------------------------------------------------------
 * order + date: fast lookup of refunds for an order.
 * status + date: fast filtering by status and period.
 * ================================================================================ */
refundSchema.index({ order: 1, createdAt: -1 });
refundSchema.index({ status: 1, createdAt: -1 });
refundSchema.index({ created_by: 1 });
/* ================================================================================ */


/* ================================================================================
 * Validation: amount must be > 0
 * --------------------------------------------------------------------------------
 * Why?
 *   A refund must have a positive amount.
 * Note:
 *   Mongoose 7+ supports async pre hooks without `next`.
 * ================================================================================ */
refundSchema.pre('validate', async function () {
  const amount = Number(this.amount.toString());
  if (amount <= 0) {
    throw new Error('Le montant doit être supérieur à 0');
  }
});
/* ================================================================================ */


/* ================================================================================
 * Static: findByOrder
 * --------------------------------------------------------------------------------
 * Look up all refunds for a specific order.
 * ================================================================================ */
refundSchema.statics.findByOrder = function (orderId) {
  return this.find({ order: orderId }).sort({ createdAt: -1 }).lean();
};
/* ================================================================================ */



module.exports = mongoose.model('Refund', refundSchema);
