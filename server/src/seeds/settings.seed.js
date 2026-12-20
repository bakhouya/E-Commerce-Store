

const Settings      = require('../models/settings/settings.model');
const logger        = require('../config/logger');



/* ================================================================================ */
/* DEFAULT_SETTINGS: default values for the site settings singleton
/* -------------------------------------------------------------------------------- */
/* Ensures the app has a valid settings document on first run.
/* The values are generic and safe; admins can update them later.
/* ================================================================================ */
const DEFAULT_SETTINGS = {
  title: 'Ma Boutique',
  description: 'Bienvenue sur notre boutique en ligne.',
  tags: ['ecommerce', 'boutique', 'maroc'],
  branding: {
    logo: null,
    favicon: null,
    banner: null,
  },
  contact: {
    email: null,
    phone: null,
  },
  socialLinks: {
    facebook: null,
    whatsapp: null,
    youtube: null,
    instagram: null,
    tiktok: null,
  },
  currency: {
    code: 'MAD',
    symbol: 'DH',
  },
  shipping: {
    cost: 30,
    free: false,
    min: 500,
  },
  maintenance: {
    enabled: false,
    message: 'Le site est en maintenance. Revenez bientôt.',
  },
};
/* ================================================================================ */



/* ================================================================================ */
/*  seedSettings: create the default settings document if missing
/* -------------------------------------------------------------------------------- */
/*  Runs automatically on startup so the app always has settings.
/*  Idempotent: does nothing if the singleton already exists.
/* ================================================================================ */
const seedSettings = async () => {

  const count = await Settings.estimatedDocumentCount();
  if (count > 0) { logger.info({ count }, 'Settings already seeded'); return;}
  await Settings.create(DEFAULT_SETTINGS);
  logger.info('Default settings seeded');
  
};
/* ================================================================================ */
  


module.exports = { seedSettings, DEFAULT_SETTINGS };