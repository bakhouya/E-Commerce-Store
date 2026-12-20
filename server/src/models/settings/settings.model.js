
const mongoose = require('mongoose');
const {contactSchema, socialLinksSchema, brandingSchema, currencySchema, shippingSchema, maintenanceSchema} = require('./settings.schema');
const {titleField, descriptionField, tagsField} = require('../fields/fields');

const SINGLETON_KEY = 'main';
const UPDATABLE_FIELDS = ['title', 'description', 'tags', 'branding', 'contact', 'socialLinks', 'currency', 'shipping', 'maintenance'];

// ================================================================================
// settingsSchema: global site configuration (singleton)
// --------------------------------------------------------------------------------
// Why?
//   - Stores site-wide settings (branding, contact, currency, shipping, etc.).
//   - Only ONE document should exist in this collection.
// What happens here?
//   - The schema groups sub-schemas for clarity.
//   - A constant, immutable `key` + a unique index enforce the singleton pattern.
//   - Static methods getSettings() and updateSettings() are the only entry points.
// ================================================================================
const settingsSchema = new mongoose.Schema(
  {
    key             : { type: String, default: SINGLETON_KEY, immutable: true, select: false },

    title           : titleField(),
    description     : descriptionField(),
    tags            : tagsField(),

    branding        : { type: brandingSchema, default: () => ({}) },
    contact         : { type: contactSchema, default: () => ({}) },
    socialLinks     : { type: socialLinksSchema, default: () => ({}) },
    currency        : { type: currencySchema, default: () => ({}) },
    shipping        : { type: shippingSchema, default: () => ({}) },
    maintenance     : { type: maintenanceSchema, default: () => ({}) },
  },
  {
    timestamps      : true,
    versionKey      : false,
  }
);

// ================================================================================
// Index
// --------------------------------------------------------------------------------
// Why?
//   - `key` is a real schema field with a constant value.
//   - The unique index makes it impossible to have two settings documents.
// ================================================================================
settingsSchema.index({ key: 1 }, { unique: true });

// ================================================================================
// Static: getSettings
// --------------------------------------------------------------------------------
// Why?
//   - Returns the singleton document.
//   - Creates it on first call so the app never crashes for a missing config.
// Note:
//   - If two requests create it at the same time, the unique index rejects the
//     second one (E11000) and we simply read the document created by the first.
// ================================================================================
settingsSchema.statics.getSettings = async function () {
  let settings = await this.findOne();
  if (settings) return settings;

  try {
    return await this.create({ title: 'Ma Boutique' });
  } catch (err) {
    if (err.code === 11000) return this.findOne();
    throw err;
  }
};

// ================================================================================
// Static: updateSettings
// --------------------------------------------------------------------------------
// Why?
//   - Updates the singleton with whitelisted fields only.
//   - Nested objects are flattened to dot-notation so a partial update
//     (e.g. { branding: { logo } }) does not erase the sibling fields.
// ================================================================================
const flattenUpdate = (data = {}) => {
  const out = {};
  for (const field of UPDATABLE_FIELDS) {
    const value = data[field];
    if (value === undefined) continue;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      for (const [sub, subValue] of Object.entries(value)) out[`${field}.${sub}`] = subValue;
    } else {
      out[field] = value;
    }
  }
  return out;
};

settingsSchema.statics.updateSettings = async function (data) {
  const settings = await this.getSettings();
  const changes = flattenUpdate(data);
  if (Object.keys(changes).length === 0) return settings;

  return this.findByIdAndUpdate(settings._id, { $set: changes }, {
    new: true,
    runValidators: true,
  });
};


/* ================================================================================
 * Static: get
 * --------------------------------------------------------------------------------
 * Returns the singleton document.
 * Creates it on first call so the app never crashes for a missing config.
 * ================================================================================ */
settingsSchema.statics.get = async function () {
  let settings = await this.findOne();
  if (!settings) {
    settings = await this.create({ title: 'Ma Boutique' });
  }
  return settings;
};

module.exports = mongoose.model('Settings', settingsSchema);