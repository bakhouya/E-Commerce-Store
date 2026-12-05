

const mongoose = require('mongoose');
const { titleField, descriptionField, imageUrlField } = require('../fields/fields');

const categorySchema = new mongoose.Schema({
    title: titleField(),
    slug: { type: String, lowercase: true, trim: true }, 
    description: descriptionField(),
    image: imageUrlField(),
    is_active: { type: Boolean, default: true }, 
  },
  { timestamps: true, versionKey: false }
);


categorySchema.index(
  { title: 1 },
  { unique: true, collation: { locale: 'en', strength: 2 } }
);

categorySchema.index({ slug: 1 }, { unique: true, sparse: true });
categorySchema.index({ is_active: 1, title: 1 });

categorySchema.statics.findActive = function () {
  return this.find({ is_active: true }).sort({ title: 1 }).lean();
};

categorySchema.statics.findByTitle = function (title) {
  if (typeof title !== 'string') return null;
  return this.findOne({ title: title.trim() }).collation({
    locale: 'en',
    strength: 2,
  });
};

module.exports = mongoose.model('Category', categorySchema);