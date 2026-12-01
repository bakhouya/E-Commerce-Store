

const mongoose = require('mongoose');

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
      match: [/^[a-z_]+$/, 'Slug must be lowercase letters and underscores only'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description too long'],
    },
    permissions: [
      {type: mongoose.Schema.Types.ObjectId, ref: 'Permission'},
    ],
    is_system: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);


roleSchema.index({ is_system: 1 });

module.exports = mongoose.model('Role', roleSchema);