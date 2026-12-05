
const mongoose = require('mongoose');
const { titleField, descriptionField, tagsField } = require('../fields/fields');

const productSchema = new mongoose.Schema(
  {
    title: titleField(),
    description: descriptionField(),
    details: { type: String, trim: true, maxlength: [5000, 'Détails trop longs'] },
    supplier: { type: mongoose.Schema.Types.ObjectId, ref: 'Supplier', default: null },
    categories: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category' }],
    images: {
      type: [{ type: String, trim: true, match: [/^https?:\/\/.+/i, "URL d'image invalide"] }],
      validate: {
        validator: (v) => v.length <= 10,
        message: 'Maximum 10 images par produit',
      },
    },
    tags: tagsField(),
    has_variant: { type: Boolean, default: false },
    is_active: { type: Boolean, default: true },
  },
  { timestamps: true, versionKey: false }
);

// Recherche texte (title > tags > description)
productSchema.index(
  { title: 'text', description: 'text', tags: 'text' },
  { default_language: 'none', weights: { title: 10, tags: 5, description: 1 } }
);

// Catalogue: actifs, nouveaux d'abord
productSchema.index({ is_active: 1, createdAt: -1 });
// Catalogue par catégorie
productSchema.index({ categories: 1, is_active: 1, createdAt: -1 });
// Admin: produits d'un fournisseur
productSchema.index({ supplier: 1, createdAt: -1 });

productSchema.virtual('variants', {
  ref: 'ProductVariant',
  localField: '_id',
  foreignField: 'product',
});

productSchema.set('toObject', { virtuals: true });
productSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Product', productSchema);