
const mongoose = require('mongoose');
const crypto = require('crypto');

// ================================================================================
// orderItemSchema: a line in the order (snapshot at purchase time)
// --------------------------------------------------------------------------------
// Why?
//   - The order must keep its prices even if products/offers change later.
//   - We store a snapshot of the product + variant + price + discount.
// ================================================================================
const orderItemSchema = new mongoose.Schema(
  {
    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Product',
      required: true,
    },
    variant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'ProductVariant',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'La quantité doit être au moins 1'],
    },
    // Snapshot (time of order)
    product_title: { type: String, required: true },
    product_image: { type: String, default: null },
    variant_values: { type: Array, default: [] },
    // Price snapshot
    price: { type: Number, required: true, min: 0 },
    oldPrice: { type: Number, default: null },
    discount: { type: Number, default: 0, min: 0, max: 100 },
    lineTotal: { type: Number, required: true, min: 0 },
  },
  { _id: true }
);

// ================================================================================
// orderSchema: a customer order (guest or user)
// --------------------------------------------------------------------------------
// Why?
//   - Guests can order without login (identified by tracking_code).
//   - Users can order after login (linked to their account).
//   - Each order has a unique tracking_code for tracking.
//   - Status is a reference to OrderStatus (default: pending).
// ================================================================================
const orderSchema = new mongoose.Schema(
  {
    // Identity
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    session_id: {
      type: String,
      trim: true,
      default: null,
    },
    tracking_code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      uppercase: true,
    },

    // Customer info (guest + user)
    customer_name: {
      type: String,
      required: [true, 'Le nom est requis'],
      trim: true,
      maxlength: [100, 'Nom trop long'],
    },
    phone: {
      type: String,
      required: [true, 'Le téléphone est requis'],
      trim: true,
      maxlength: [20, 'Téléphone trop long'],
    },
    city: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'City',
      required: [true, 'La ville est requise'],
    },
    address: {
      type: String,
      required: [true, 'L\'adresse est requise'],
      trim: true,
      maxlength: [500, 'Adresse trop longue'],
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note trop longue'],
      default: null,
    },

    // Items (snapshot)
    items: {
      type: [orderItemSchema],
      validate: {
        validator: (v) => Array.isArray(v) && v.length > 0,
        message: 'Une commande doit contenir au moins un article',
      },
    },

    // Totals (snapshot)
    subtotal: { type: Number, required: true, min: 0 },      // sum(lineTotal)
    shipping: { type: Number, default: 0, min: 0 },          // shipping cost
    total: { type: Number, required: true, min: 0 },         // subtotal + shipping

    // Status (default: pending)
    status: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'OrderStatus',
      required: true,
    },

    // Payment (cash on delivery)
    payment_method: {
      type: String,
      enum: ['cash_on_delivery'],
      default: 'cash_on_delivery',
    },
    payment_status: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending',
    },

    // Timestamps
    cancelled_at: { type: Date, default: null },
    delivered_at: { type: Date, default: null },
  },
  { timestamps: true, versionKey: false }
);

// ================================================================================
// Validation: user XOR session_id
// ================================================================================
orderSchema.pre('validate', function () {
  if (!this.user && !this.session_id) {
    throw new Error('Une commande doit avoir soit un utilisateur, soit une session.');
  }
  if (this.user && this.session_id) {
    throw new Error('Une commande ne peut pas avoir à la fois un utilisateur et une session.');
  }
});

// ================================================================================
// Indexes
// ================================================================================
orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ session_id: 1, createdAt: -1 });
orderSchema.index({ status: 1, createdAt: -1 });
orderSchema.index({ phone: 1 });

// ================================================================================
// Static: generateTrackingCode
// --------------------------------------------------------------------------------
// Why?
//   - Unique, human-readable code (e.g. ORD-AB12CD34).
//   - Generated server-side (never by the client).
// ================================================================================
orderSchema.statics.generateTrackingCode = function () {
  const random = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `ORD-${random}`;
};

module.exports = mongoose.model('Order', orderSchema);