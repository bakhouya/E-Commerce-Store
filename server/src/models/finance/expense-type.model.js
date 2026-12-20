

const mongoose = require('mongoose');

// ================================================================================
// expenseTypeSchema: a type/category of expense (advertising, shipping, ...)
// --------------------------------------------------------------------------------
// Why?
//   - Expenses need a type (e.g. advertising, shipping, internet, salaries).
//   - code is immutable: it identifies the type in the app logic (never changes).
//   - "other" is the fallback for expenses that don't fit any predefined type.
// Fields:
//   - title: display name (e.g. "Publicité")
//   - code: unique, immutable identifier (e.g. "advertising")
//   - description: optional description
//   - image: optional icon/image URL
//   - is_system: true for seeded types (cannot be deleted)
//   - is_active: whether the type is selectable
// ================================================================================
const expenseTypeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Le titre est requis'],
      trim: true,
      minlength: [2, 'Le titre doit contenir au moins 2 caractères'],
      maxlength: [100, 'Le titre ne peut pas dépasser 100 caractères'],
    },
    code: {
      type: String,
      required: [true, 'Le code est requis'],
      unique: true,
      immutable: true, 
      trim: true,
      lowercase: true,
      match: [/^[a-z_]+$/, 'Le code ne peut contenir que des lettres minuscules et des underscores'],
      maxlength: [50, 'Le code ne peut pas dépasser 50 caractères'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'La description ne peut pas dépasser 500 caractères'],
      default: null,
    },
    image: {
      type: String,
      trim: true,
      default: null,
    },
    is_system: {
      type: Boolean,
      default: false,
    },
    is_active: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true, versionKey: false }
);
// ================================================================================



// ================================================================================
// Indexes
// ================================================================================
expenseTypeSchema.index({ is_active: 1, title: 1 });
// ================================================================================

module.exports = mongoose.model('ExpenseType', expenseTypeSchema);