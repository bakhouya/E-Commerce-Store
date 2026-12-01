
const asyncHandler              = require('../../utils/asyncHandler');
const ApiResponse               = require('../../utils/ApiResponse');
const authService               = require('./auth.service');
const env                       = require('../../config/env');
const { formatUserProfile }     = require('./auth.helpers');
const { REFRESH_COOKIE_MAX_AGE }= require('./auth.constants');
const { generateCsrfToken }     = require('../../config/csrf');

const { log: auditLog } = require('../audit/audit.service');
const { AUDIT_ACTIONS } = require('../audit/audit.constants');
const User              = require('../../models/accounts/user.model');  


// ================================================================================
// getRefreshCookieOptions
// --------------------------------------------------------------------------------
// Why?
//   - The refresh token is stored in an httpOnly cookie for security.
//   - These options define how the cookie behaves.
// Why these values?
//   - httpOnly: JS cannot read it → protects against XSS.
//   - secure: only sent over HTTPS in production → protects against MITM.
//   - sameSite: 'strict': not sent from other sites → protects against CSRF.
//   - maxAge: 7 days (from constants) → matches the refresh token lifetime.
//   - path: '/api/v1/auth': limits the cookie to auth routes only.
// Result:
//   - The refresh token is stored securely and only sent to auth endpoints.
// ================================================================================
const getRefreshCookieOptions = () => ({
    httpOnly      : true,
    secure        : env.NODE_ENV === 'production',
    sameSite      : 'strict',
    maxAge        : REFRESH_COOKIE_MAX_AGE,
    path          : '/api/v1/auth',
});
// ================================================================================


// ================================================================================
// login
// --------------------------------------------------------------------------------
// Why?
//   - Handles POST /login: validates credentials via the service, then returns
//     the access token to the client.
// What happens here?
//   - Calls authService.login with the request body.
//   - Sets the refresh token in an httpOnly cookie.
//   - Returns user (minimal) + accessToken in the response body.
//   - In development only, also returns refreshToken in the body so tools like
//     Postman can use it (since they may not handle cookies well).
// Result:
//   - Client gets a short-lived access token and a secure refresh cookie.
// ================================================================================
const login = asyncHandler(async (req, res) => {
    const { user, accessToken, refreshToken } = await authService.login(req.body, req);

    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

    const responseData = { user, accessToken };
    if (env.NODE_ENV === 'development') {
        responseData.refreshToken = refreshToken;
    }

    return ApiResponse.success(res, responseData);
});
// ================================================================================


// ================================================================================
// refresh
// --------------------------------------------------------------------------------
// Why?
//   - Handles POST /refresh: issues a new access token using the refresh token.
// What happens here?
//   - Reads the refresh token from the cookie first, then from the body.
//   - Calls authService.refresh to validate it and rotate the token.
//   - Sets the new refresh token in the cookie.
//   - Returns only the new access token.
// Result:
//   - The client gets a fresh access token without re-entering credentials.
// ================================================================================
const refresh = asyncHandler(async (req, res) => {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;

    const { accessToken, refreshToken } = await authService.refresh(token, req);

    res.cookie('refreshToken', refreshToken, getRefreshCookieOptions());

    return ApiResponse.success(res, { accessToken });
});
// ================================================================================


// ================================================================================
// logout
// --------------------------------------------------------------------------------
// Why?
//   - Handles POST /logout: clears the refresh token cookie.
// What happens here?
//   - Removes the refreshToken cookie from the client.
// Note:
//   - The refresh_token_hash in the DB is not cleared here. If you want full
//     logout (invalidate the token server-side too), call a service method
//     to nullify it.
// Result:
//   - The client no longer has a refresh token cookie.
// ================================================================================
const logout = asyncHandler(async (req, res) => {
    res.clearCookie('refreshToken', { path: '/api/v1/auth' });
    auditLog({
        action: AUDIT_ACTIONS.LOGOUT,
        req,
        actor: req.user || null,
        metadata: {
            message: 'Déconnexion réussie.',
        },
    });
    return ApiResponse.success(res, null);
});
// ================================================================================


// ================================================================================
// getProfile
// --------------------------------------------------------------------------------
// Why?
//   - Handles GET /me: returns the full profile of the authenticated user.
// What happens here?
//   - req.user is already populated (roles + permissions) by the protect middleware.
//   - formatUserProfile shapes it into a clean, deduplicated response.
// Result:
//   - Client receives user info, roles, and permissions in one response.
// ================================================================================
const getProfile = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).populate({path: 'roles', populate: { path: 'permissions' }}).lean();
    const profile = formatUserProfile(user);
    return ApiResponse.success(res, { user: profile });
});
// ================================================================================


// ================================================================================
// updateProfile
// --------------------------------------------------------------------------------
// Why?
//   - Handles PUT /me: updates the authenticated user's profile.
// What happens here?
//   - Calls the service with the user's id (from protect) and the request body.
//   - Formats the updated user with formatUserProfile.
// Result:
//   - Returns the updated profile in the same shape as GET /me.
// ================================================================================
const updateProfile = asyncHandler(async (req, res) => {
    const updatedUser = await authService.updateProfile(req.user._id, req.body, req);
    const profile = formatUserProfile(updatedUser);
    return ApiResponse.success(res, { user: profile });
});
// ================================================================================


// ================================================================================
// updatePassword
// --------------------------------------------------------------------------------
// Why?
//   - Handles PUT /me/password: changes the authenticated user's password.
// What happens here?
//   - Calls the service with the user's id and the request body.
//   - Returns a simple success message.
// Result:
//   - The password is updated, and all sessions are invalidated.
// ================================================================================
const updatePassword = asyncHandler(async (req, res) => {
    await authService.updatePassword(req.user._id, req.body, req);
    return ApiResponse.success(res, null, 200, 'Mot de passe mis à jour avec succès');
});
// ================================================================================


// ================================================================================
// getCsrfToken: returns a fresh CSRF token to the client
// --------------------------------------------------------------------------------
// Why?
//   - The client needs a token before making state-changing requests.
//   - The token is also set in a cookie by the middleware.
// ================================================================================
const getCsrfToken = asyncHandler(async (req, res) => {
    const token = generateCsrfToken(req, res);
    return ApiResponse.success(res, { csrfToken: token });
});
// ================================================================================


module.exports = { login, refresh, logout, getProfile, updateProfile, updatePassword, getCsrfToken };