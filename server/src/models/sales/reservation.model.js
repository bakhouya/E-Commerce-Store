

const mongoose = require('mongoose');

/* ================================================================================ */
/* reservationSchema: temporary stock reservation for a pending order */
/* -------------------------------------------------------------------------------- */
/* Why? */
/*   Prevents overselling: a variant is reserved when an order is created */
/*   The stock is NOT decreased until the order is confirmed */
/*   Reservations expire automatically (TTL) if the order is never confirmed */
/* Fields: */
/*   variant: the reserved variant */
/*   order: the order that reserved it */
/*   quantity: reserved quantity */
/*   status: active | confirmed | released */
/*   expires_at: TTL (auto-release) */
/* ================================================================================ */
const reservationSchema = new mongoose.Schema(
  {
    variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    order: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    quantity: { type: Number, required: true, min: [1, 'La quantité doit être au moins 1'] },
    status: { 
      type: String, 
      enum: ['active', 'confirmed', 'delivered', 'returned', 'failed', 'released'], 
      default: 'active' },
    expires_at: { type: Date, required: true },
  },
  { timestamps: true, versionKey: false }
);
/* ================================================================================ */


/* ================================================================================ */
/* Indexes */
/* ================================================================================ */
reservationSchema.index({ variant: 1, status: 1 });
reservationSchema.index({ order: 1 });
reservationSchema.index({ expires_at: 1 }, { expireAfterSeconds: 0 });  
/* ================================================================================ */

module.exports = mongoose.model('Reservation', reservationSchema);