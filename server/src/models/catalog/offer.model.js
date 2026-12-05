

const mongoose = require('mongoose');
const { titleField, descriptionField, imageUrlField } = require('../fields/fields');

const offerSchema = new mongoose.Schema(
  {
    title: titleField(),
    description: descriptionField(),
    image: imageUrlField(),
    start_date: {type: Date, required: [true, 'La date de début est requise']},
    end_date: {
      type: Date,
      required: [true, 'La date de fin est requise'],
      validate: {
        validator: function (value) {
          const start = this instanceof mongoose.Query
            ? this.get('start_date')
            : this?.start_date;
          if (!start) return true;
          return new Date(value) > new Date(start);
        },
        message: 'La date de fin doit être après la date de début',
      },
    },
    percentage: {
      type: Number,
      required: [true, 'Le pourcentage est requis'],
      min: [1, 'Le pourcentage doit être au moins 1'],
      max: [99, 'Le pourcentage ne peut pas dépasser 99'],
      validate: {
        validator: Number.isInteger,
        message: 'Le pourcentage doit être un nombre entier',
      },
    },
    products: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Product' }],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'Une offre doit contenir au moins un produit',
      },
    },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// Enlever les doublons dans products
offerSchema.pre('validate', function (next) {
  if (this.products?.length) {
    this.products = [...new Set(this.products.map(String))];
  }
  next();
});

// Indexes
offerSchema.index({ products: 1, is_active: 1, start_date: 1, end_date: 1 });
offerSchema.index({ is_active: 1, start_date: 1, end_date: 1 });
offerSchema.index({ is_active: 1, createdAt: -1 });

// Statics
offerSchema.statics.findActive = function () {
  const now = new Date();
  return this.find({ is_active: true, start_date: { $lte: now }, end_date: { $gte: now }})
    .sort({ createdAt: -1 })
    .lean();
};

offerSchema.statics.findActiveByProduct = function (productId) {
  const now = new Date();
  return this.find({ products: productId, is_active: true, start_date: { $lte: now }, end_date: { $gte: now }})
    .sort({ percentage: -1 }) 
    .lean();
};

module.exports = mongoose.model('Offer', offerSchema);