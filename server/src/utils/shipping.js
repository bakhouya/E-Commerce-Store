

const Settings = require('../models/settings/settings.model');

// ================================================================================
// calculateShipping: compute shipping cost based on settings + subtotal
// --------------------------------------------------------------------------------
// Why?
//   - Shipping cost comes from Settings (admin can change it).
//   - Free shipping applies if enabled AND subtotal >= min.
// Returns:
//   - { cost: number, isFree: boolean }
// ================================================================================
const calculateShipping = async (subtotal) => {

  const settings = await Settings.getSettings();
  const shipping = settings.shipping || {};

  const cost = Number(shipping.cost) || 0;
  const free = Boolean(shipping.free);
  const min = Number(shipping.min) || 0;

  // Free shipping if enabled AND subtotal >= min
  if (free && subtotal >= min) {
    return { cost: 0, isFree: true };
  }

  return { cost, isFree: false };
  
};

module.exports = { calculateShipping };