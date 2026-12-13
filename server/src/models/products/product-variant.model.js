


const mongoose = require('mongoose');

const productVariantSchema = new mongoose.Schema(
    {
      product: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
        required: [true, 'Le produit est requis'],
      },
      sku: {
        type: String,
        required: [true, 'Le SKU est requis'],
        unique: true,
        trim: true,
        uppercase: true,
        maxlength: [50, 'SKU trop long'],
      },
      price: {
        type: Number,
        required: [true, 'Le prix est requis'],
        min: [0, 'Le prix ne peut pas être négatif'],
      },
      stock: {
        type: Number,
        required: [true, 'Le stock est requis'],
        min: [0, 'Le stock ne peut pas être négatif'],
        default: 0,
        validate: { validator: Number.isInteger, message: 'Le stock doit être un entier' },
      },
      values: {
        type: [
          {
            _id: false,
            name: { type: String, required: true, trim: true, lowercase: true }, 
            value: { type: String, required: true, trim: true },                 
          },
        ],
        validate: [
          { validator: (v) => v.length <= 10, message: 'Maximum 10 attributs par variante' },
          {
            validator: (v) => new Set(v.map((a) => a.name)).size === v.length,
            message: 'Un attribut ne peut apparaître qu’une seule fois',
          },
        ],
      },
      is_default: { type: Boolean, default: false },
      is_active: { type: Boolean, default: true },
    },
    { timestamps: true, versionKey: false }
);

// Variantes d'un produit (+ filtre actif)
productVariantSchema.index({ product: 1, is_active: 1 });
productVariantSchema.index({ product: 1, price: 1 });
productVariantSchema.index({ product: 1, 'values.name': 1, 'values.value': 1 });

// Un seul variant par défaut par produit
productVariantSchema.index(
  { product: 1 },
  { unique: true, partialFilterExpression: { is_default: true } }
);


module.exports = mongoose.model('ProductVariant', productVariantSchema);