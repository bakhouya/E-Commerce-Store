


const { doubleCsrf } = require('csrf-csrf');
const env = require('./env');


// ========================================================================================
// CSRF Protection Configuration
// ========================================================================================
// Why?
//   - Centralizes the CSRF setup so it can be used in multiple places.
//   - app.js applies it globally, but auth.routes.js needs it for specific routes.
// ========================================================================================
const {generateCsrfToken, doubleCsrfProtection} = doubleCsrf({

    getSecret: () => env.CSRF_SECRET,
    getSessionIdentifier: (req) => req.user?._id?.toString() || req.ip,
    cookieName: env.NODE_ENV === 'production' ? '__Host-x-csrf-token' : 'x-csrf-token',
    cookieOptions: {
        httpOnly: false,
        sameSite: 'strict',
        secure: env.NODE_ENV === 'production',
        path: '/',
    },
    size: 32,
    ignoredMethods: ['GET', 'HEAD', 'OPTIONS'],
    getCsrfTokenFromRequest: (req) => req.headers['x-csrf-token'],
    
    // Skip
    skipCsrfProtection: () => env.NODE_ENV === 'development',
});
// ========================================================================================



module.exports = { generateCsrfToken, doubleCsrfProtection };