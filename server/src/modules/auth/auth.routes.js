


const router                    = require('express').Router();
const rateLimit                 = require('express-rate-limit');

const validate                  = require('../../middlewares/validate.middleware');
const authController            = require('./auth.controller');
const { protect }               = require('./auth.middleware');
const { doubleCsrfProtection }  = require('../../config/csrf');
const { loginSchema, refreshSchema, updateProfileSchema, updatePasswordSchema } = require('./auth.validator');

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: {
    success: false,
    message: 'Trop de tentatives. Réessayez dans 15 minutes.',
  },
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Trop de tentatives. Réessayez plus tard.',
  },
});

router.get('/csrf-token', authController.getCsrfToken);
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/refresh', refreshLimiter, validate(refreshSchema), authController.refresh);
router.post('/logout', authController.logout);
router.get('/profile', protect, authController.getProfile);
router.put('/profile', protect, doubleCsrfProtection, validate(updateProfileSchema), authController.updateProfile);
router.put('/profile/password',protect, doubleCsrfProtection, validate(updatePasswordSchema),authController.updatePassword);

module.exports = router;