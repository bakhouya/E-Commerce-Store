const mongoose = require('mongoose');
const { titleField, descriptionField, imageUrlField } = require('../fields/fields');

const serviceSchema = new mongoose.Schema(
  {
    title: titleField(),
    description: descriptionField(),
    image: imageUrlField(),
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// Indexes
serviceSchema.index({ title: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
serviceSchema.index({ is_active: 1, title: 1 });

// Statics
serviceSchema.statics.findActive = function () {
  return this.find({ is_active: true }).sort({ title: 1 }).lean();
};

serviceSchema.statics.findByTitle = function (title) {
  if (typeof title !== 'string') return null;
  return this.findOne({ title: title.trim() }).collation({ locale: 'en', strength: 2 });
};

module.exports = mongoose.model('Service', serviceSchema);