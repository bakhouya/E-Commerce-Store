

const mongoose = require('mongoose');
const { titleField, descriptionField, imageUrlField, urlField } = require('../fields/fields');

const sliderSchema = new mongoose.Schema(
  {
    title: titleField(),
    description: descriptionField(),
    image: {...imageUrlField(), required: [true, "L'image du slider est requise"]},
    link: urlField(),
    order: { type: Number, default: 0, min: 0 },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// Index composé: filter + sort
sliderSchema.index({ is_active: 1, order: 1, createdAt: -1 });

sliderSchema.statics.findActive = function (limit = 10) {
  return this.find({ is_active: true }).sort({ order: 1, createdAt: -1 }).limit(limit).lean();
};

module.exports = mongoose.model('Slider', sliderSchema);