

const mongoose = require('mongoose');

const permissionSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: [true, 'Permission label is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[a-z_]+:[a-z_]+$/, 'Permission label must follow "resource:action" format'],
    },
    title: {
      type: String,
      required: [true, 'Permission title is required'],
      trim: true,
      maxlength: [100, 'Title too long'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description too long'],
    },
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

permissionSchema.index({ is_system: 1 });

module.exports = mongoose.model('Permission', permissionSchema);