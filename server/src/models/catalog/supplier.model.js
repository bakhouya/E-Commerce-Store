


const mongoose = require('mongoose');
const { titleField, descriptionField, phoneField, urlField } = require('../fields/fields');

const supplierSchema = new mongoose.Schema(
  {
    name: titleField(),
    phone: phoneField({ maxlength: 20 }),
    address: descriptionField(),
    telegram: urlField(),
    web: urlField(),
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// Indexes
supplierSchema.index({ name: 1 }, { unique: true, collation: { locale: 'en', strength: 2 } });
supplierSchema.index({ is_active: 1, name: 1 });

// Statics
supplierSchema.statics.findActive = function () {
  return this.find({ is_active: true }).sort({ name: 1 }).lean();
};

supplierSchema.statics.findByName = function (name) {
  if (typeof name !== 'string') return null;
  return this.findOne({ name: name.trim() }).collation({
    locale: 'en',
    strength: 2,
  });
};

module.exports = mongoose.model('Supplier', supplierSchema);