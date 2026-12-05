


const dotenv = require('dotenv');
dotenv.config();

// ================================================================================
// requiredEnvs: list of environment variables that must be defined
// --------------------------------------------------------------------------------
// Why?
//   - Some variables are critical for the app to work (DB URI, JWT secrets).
//   - If any of them is missing, the app should fail fast instead of running
//     in a broken state.
// ================================================================================
const requiredEnvs = ['MONGO_URI', 'JWT_SECRET', 'JWT_REFRESH_SECRET', 'CSRF_SECRET'];

// ================================================================================
// Fail-fast validation
// --------------------------------------------------------------------------------
// Why?
//   - Catching a missing variable at startup is far better than discovering it
//     later at runtime (e.g. during login when a token is signed with undefined).
// Result:
//   - The process throws immediately with a clear message naming the missing key.
// ================================================================================
requiredEnvs.forEach((key) => {
  if (!process.env[key]) {throw new Error(`Missing env variable: ${key}`);}
});

// ================================================================================
// Exported configuration object
// --------------------------------------------------------------------------------
// Why?
//   - Centralizes all environment access in one place.
//   - The rest of the app imports this module instead of touching process.env
//     directly. This makes defaults, types, and validation consistent.
// Why defaults?
//   - NODE_ENV, PORT, token lifetimes, and BCRYPT_SALT have sensible defaults
//     so development works out of the box.
// Why Number() on BCRYPT_SALT?
//   - Ensures the value is a number, not a string, as bcrypt expects.
// ================================================================================
module.exports = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: process.env.PORT || 5000,
  MONGO_URI: process.env.MONGO_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN,
  BCRYPT_SALT: Number(process.env.BCRYPT_SALT) || 12,
  CSRF_SECRET: process.env.CSRF_SECRET,
  APP_URL: process.env.APP_URL || 'http://localhost:5000',
};