const mongoose = require('mongoose');

/* ================================================================================
 * roleSchema: a role with a set of permissions
 * --------------------------------------------------------------------------------
 * Why?
 *  Roles group permissions and are assigned to users.
 *  System roles cannot be deleted.
 * Fields:
 *  title: human-readable name
 *  slug: unique machine-readable identifier
 *  description: optional description
 *  permissions: list of Permission references
 *  is_system: true for built-in roles (admin, responsable)
 *  is_active: whether the role is assignable
 * ================================================================================ */
const roleSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Role title is required'],
      trim: true,
      maxlength: [100, 'Title too long'],
    },
    slug: {
      type: String,
      required: [true, 'Role slug is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z0-9-]+$/, 'Slug must contain only lowercase letters, numbers, and hyphens'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description too long'],
    },
    permissions: [
      { type: mongoose.Schema.Types.ObjectId, ref: 'Permission' },
    ],
    is_system: {
      type: Boolean,
      default: false,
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

/* ================================================================================
 * Indexes
 * ================================================================================ */
roleSchema.index({ is_system: 1 });

module.exports = mongoose.model('Role', roleSchema);