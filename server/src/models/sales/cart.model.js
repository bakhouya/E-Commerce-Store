
const mongoose = require('mongoose');

// ================================================================================
// cartItemSchema: one line in the cart (product + variant + quantity)
// --------------------------------------------------------------------------------
// Why?
//   - A cart line is defined by the pair (product, variant).
//   - Price is NOT stored here; it is computed dynamically from the variant
//     and active offers (so the cart always reflects current offers).
// ================================================================================
const cartItemSchema = new mongoose.Schema(
  {
    product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
    variant: { type: mongoose.Schema.Types.ObjectId, ref: 'ProductVariant', required: true },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'La quantité doit être au moins 1'],
      validate: { validator: Number.isInteger, message: 'La quantité doit être un entier' },
    },
  },
  { _id: true }
);

// ================================================================================
// cartSchema: a shopping cart (guest or user)
// --------------------------------------------------------------------------------
// Why?
//   - A guest cart is identified by session_id (UUID from the client).
//   - A user cart is identified by user (ObjectId).
//   - Exactly one of (user, session_id) must be set.
//   - One cart per user, one cart per session.
// ================================================================================
const cartSchema = new mongoose.Schema(
  {
    user: {type: mongoose.Schema.Types.ObjectId,ref: 'User',default: null },
    session_id: { type: String, trim: true, default: null},
    items: [cartItemSchema],
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// ================================================================================
// Validation: user XOR session_id
// ================================================================================
cartSchema.pre('validate', function () {
  if (!this.user && !this.session_id) {
    throw new Error('Un panier doit avoir soit un utilisateur, soit une session.');
  }
  if (this.user && this.session_id) {
    throw new Error('Un panier ne peut pas avoir à la fois un utilisateur et une session.');
  }
});

// ================================================================================
// Indexes
// --------------------------------------------------------------------------------
// Why?
//   - One active cart per user.
//   - One active cart per session.
// ================================================================================
cartSchema.index({ user: 1, is_active: 1 }, { unique: true, partialFilterExpression: { user: { $type: 'objectId' }, is_active: true } });
cartSchema.index({ session_id: 1, is_active: 1 }, { unique: true, partialFilterExpression: { session_id: { $type: 'string' }, is_active: true } });

// ================================================================================
// Virtual: total_quantity
// ================================================================================
cartSchema.virtual('total_quantity').get(function () {
  return (this.items || []).reduce((sum, item) => sum + item.quantity, 0);
});

cartSchema.set('toObject', { virtuals: true });
cartSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Cart', cartSchema);