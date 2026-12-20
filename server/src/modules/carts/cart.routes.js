

const router            = require('express').Router();
const validate          = require('../../middlewares/validate.middleware');
const { addItemSchema, updateItemSchema, mergeCartSchema } = require('./cart.validator');
const cartController    = require('./cart.controller');
const { optionalAuth, protect } = require('../auth/auth.middleware');

// ================================================================================
// Guest routes (session_id via header or cookie)
// ================================================================================
router.get('/', optionalAuth, cartController.getCart);
router.post('/items', optionalAuth, validate(addItemSchema), cartController.addItem);
router.patch('/items/:itemId', optionalAuth, validate(updateItemSchema), cartController.updateItem);
router.delete('/items/:itemId', optionalAuth, cartController.removeItem);
router.delete('/', optionalAuth, cartController.clearCart);

router.post('/merge', protect, validate(mergeCartSchema), cartController.mergeCart);

module.exports = router;