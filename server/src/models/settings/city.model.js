

const mongoose = require('mongoose');

// ================================================================================
// citySchema: a city (used for shipping addresses, store locations, etc.)
// --------------------------------------------------------------------------------
// Why?
//   - Cities are referenced by addresses and orders.
//   - Keeping them in a dedicated collection allows reuse and consistency.
// Fields:
//   - title: the city name (unique, trimmed)
//   - is_active: whether the city is selectable (inactive cities are hidden)
// ================================================================================
const citySchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le nom de la ville est requis'],
      unique: true,
      trim: true,
      minlength: [2, 'Le nom doit contenir au moins 2 caractères'],
      maxlength: [50, 'Le nom ne peut pas dépasser 50 caractères'],
    },
    is_active: {
      type: Boolean,
      default: true,
      index: true,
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
//   - title: unique index is already created by `unique: true`.
//   - is_active: index is already created by `index: true`.
//   - We only add indexes that are NOT already declared in the field definition.
// Note:
//   - Do NOT re-declare title or is_active here; it causes duplicate index warnings.
// ================================================================================

// ================================================================================
// Static: findActive
// ================================================================================
citySchema.statics.findActive = function () {
  return this.find({ is_active: true }).sort({ title: 1 }).lean();
};

// ================================================================================
// Static: findByTitle
// ================================================================================
const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

citySchema.statics.findByTitle = function (title) {
  if (typeof title !== 'string') return null;
  return this.findOne({
    title: { $regex: `^${escapeRegex(title.trim())}$`, $options: 'i' },
  });
};

module.exports = mongoose.model('City', citySchema);