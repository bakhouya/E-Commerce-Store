


const router            = require('express').Router();
const rateLimit         = require('express-rate-limit');
const validate          = require('../middlewares/validate.middleware');
const authController    = require('../controllers/auth.controller');
const { loginSchema, refreshSchema } = require('../validators/auth.validator');


const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, 
    message: {success: false, message: 'Trop de tentatives. Réessayez dans 15 minutes.'},
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  message: {success: false, message: 'Trop de tentatives. Réessayez plus tard.'},
});

// ==========================================
// Routes
// ==========================================
router.post('/login', loginLimiter, validate(loginSchema), authController.login);
router.post('/refresh', refreshLimiter, validate(refreshSchema), authController.refresh);
router.post('/logout', authController.logout);

module.exports = router;