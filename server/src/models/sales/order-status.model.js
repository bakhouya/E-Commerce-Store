const mongoose = require('mongoose');
const { titleField, descriptionField } = require('../fields/fields');

// ================================================================================
// orderStatusSchema: a status for orders (e.g. pending, shipped, delivered)
// --------------------------------------------------------------------------------
// Why?
//   - Orders need a lifecycle; statuses define the possible states.
//   - Kept in a dedicated collection so admins can manage them (add/rename/color).
// Fields:
//   - title: human-readable name (from titleField, required, trimmed, max 100)
//   - code: unique machine-readable code (e.g. 'pending', 'shipped'), immutable
//   - description: optional description (from descriptionField, max 500)
//   - color: hex color used in the UI (e.g. '#FFA500')
//   - is_active: whether the status is selectable (inactive statuses are hidden)
// ================================================================================
const orderStatusSchema = new mongoose.Schema(
  {
    title: titleField(),
    code: {
      type: String,
      required: [true, 'Le code du statut est requis'],
      immutable: true, // the app logic relies on codes: they must never change
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9_]+$/, 'Le code ne peut contenir que des lettres minuscules, des chiffres et des underscores'],
      maxlength: [50, 'Le code ne peut pas dépasser 50 caractères'],
    },
    description: descriptionField(),
    color: {
      type: String,
      trim: true,
      default: '#6B7280',
      match: [/^#([0-9A-Fa-f]{3}|[0-9A-Fa-f]{6})$/, 'Couleur hexadécimale invalide (ex: #FFA500)'],
    },
    is_active: { type: Boolean, default: true },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);
// ================================================================================


// ================================================================================
// Indexes
// --------------------------------------------------------------------------------
// Why?
//   - code: unique (no two statuses with the same code)
//   - is_active + title: covers the filter and the sort of findActive
// ================================================================================
orderStatusSchema.index({ code: 1 }, { unique: true });
orderStatusSchema.index({ is_active: 1, title: 1 });
// ================================================================================


// ================================================================================
// Static: findActive
// --------------------------------------------------------------------------------
// Why?
//   - Returns only active statuses, sorted by title.
//   - Used in order forms and admin dashboards.
// ================================================================================
orderStatusSchema.statics.findActive = function () {
  return this.find({ is_active: true }).sort({ title: 1 }).lean();
};
// ================================================================================


// ================================================================================
// Static: findByCode
// --------------------------------------------------------------------------------
// Why?
//   - Lookup by the machine-readable code (case-insensitive, trimmed).
//   - Useful when updating an order's status by code.
// Note:
//   - Codes are stored lowercase, so a normalized exact match is enough.
// ================================================================================
orderStatusSchema.statics.findByCode = function (code) {
  if (typeof code !== 'string') return null;
  return this.findOne({ code: code.trim().toLowerCase() });
};
// ================================================================================

module.exports = mongoose.model('OrderStatus', orderStatusSchema);