
const mongoose = require('mongoose');
const { urlField, imageUrlField, emailField, phoneField, currencyCodeField, currencySymbolField } = require('../fields/fields');

// ================================================================================
// contactSchema: contact information
// --------------------------------------------------------------------------------
// Why?
//   - Groups email and phone together (used in footer, contact page).
// ================================================================================
const contactSchema = new mongoose.Schema(
  {email: emailField(), phone: phoneField()},{ _id: false }
);

// ================================================================================
// socialLinksSchema: social media links
// --------------------------------------------------------------------------------
// Why?
//   - Groups all social links together; used in footer and header.
// ================================================================================
const socialLinksSchema = new mongoose.Schema(
  {facebook: urlField(), whatsapp: urlField(), youtube: urlField(), instagram: urlField(), tiktok: urlField()}, { _id: false }
);

// ================================================================================
// brandingSchema: visual identity (logo, favicon, banner)
// --------------------------------------------------------------------------------
// Why?
//   - Groups all image URLs used across the site.
// ================================================================================
const brandingSchema = new mongoose.Schema(
  {logo: imageUrlField(), favicon: imageUrlField(), banner: imageUrlField()}, { _id: false }
);

// ================================================================================
// currencySchema: currency configuration
// --------------------------------------------------------------------------------
// Why?
//   - Groups code and symbol; used in pricing everywhere.
// ================================================================================
const currencySchema = new mongoose.Schema(
  {code: currencyCodeField(), symbol: currencySymbolField()}, { _id: false }
);

// ================================================================================
// shippingSchema: shipping configuration
// --------------------------------------------------------------------------------
// Why?
//   - Controls shipping cost and free shipping rules.
// Field names:
//   - cost: shipping cost
//   - free: whether free shipping is enabled
//   - min: minimum order total for free shipping
// Why short names?
//   - Keeps the JSON payload small; the meaning is still clear.
// ================================================================================
const shippingSchema = new mongoose.Schema(
  {
    cost: {type: Number, default: 0, min: [0, 'Le coût ne peut pas être négatif']},
    free: {type: Boolean, default: false},
    min: {type: Number, default: 0, min: [0, 'Le seuil ne peut pas être négatif']},
  }, { _id: false }
);

// ================================================================================
// maintenanceSchema: maintenance mode
// --------------------------------------------------------------------------------
// Why?
//   - Allows admins to put the site in maintenance mode with a custom message.
// ================================================================================
const maintenanceSchema = new mongoose.Schema(
  {
    enabled: {type: Boolean, default: false},
    message: {
      type: String,
      trim: true,
      default: 'Le site est en maintenance. Revenez bientôt.',
      maxlength: [500, 'Message trop long'],
    },
  },
  { _id: false }
);


module.exports = {
  contactSchema,
  socialLinksSchema,
  brandingSchema,
  currencySchema,
  shippingSchema,
  maintenanceSchema,
};