
const Joi = require('joi');



// ================================================================================
// loginSchema: Validation rules for the login endpoint
// --------------------------------------------------------------------------------
// Why?
//   - To validate user input BEFORE it reaches the service layer.
//   - Prevents NoSQL injection, malformed data, and unexpected types.
// Why these rules?
//   - username: trim (remove spaces), lowercase (match DB), 3-30 chars,
//     only lowercase letters, numbers, and underscores (blocks $, {, } injection).
//   - password: 8-128 chars (min for security, max for bcrypt performance).
// Why no complexity pattern on password?
//   - On login, we only check that the password matches. Complexity rules
//     are enforced at registration.
// Result:
//   - Invalid input is rejected early with a clear error, before hitting the DB.
// ================================================================================
const loginSchema = Joi.object({
    username: Joi.string().trim().lowercase().min(3).max(30).pattern(/^[a-z0-9_]+$/).required(),
    password: Joi.string().min(8).max(128).required(),
});
// ================================================================================


// ================================================================================
// registerSchema: Validation rules for the register endpoint
// --------------------------------------------------------------------------------
// Why?
//   - To validate all fields before creating a new user.
//   - Ensures username, email, and password meet our requirements.
// Why these rules?
//   - username: same as login (3-30 chars, lowercase, alphanumeric + underscore).
//   - email: must be a valid email format, lowercased for consistency.
//   - password: 8-128 chars, must contain at least one uppercase, one lowercase,
//     and one digit (stronger than login).
//   - full_name: optional, max 100 chars.
//   - phone: optional, max 20 chars.
// Result:
//   - New users are created with valid, consistent data.
// ================================================================================
const registerSchema = Joi.object({
    username: Joi.string().trim().lowercase().min(3).max(30).pattern(/^[a-z0-9_]+$/).required(),
    email: Joi.string().email().lowercase().required(),
    password: Joi.string().min(8).max(128).pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/).required(),
    full_name: Joi.string().trim().max(100).optional(),
    phone: Joi.string().trim().max(20).optional(),
});
// ================================================================================


// ================================================================================
// refreshSchema: Validation rules for the refresh token endpoint
// --------------------------------------------------------------------------------
// Why?
//   - The refresh token can come from a cookie (web) or from the body (mobile).
//   - When it comes from the body, we still validate it's a string.
// Why optional?
//   - Because the token is primarily read from the httpOnly cookie.
//   - Body is just a fallback for clients that can't use cookies.
// Result:
//   - The refresh endpoint accepts both cookie and body tokens safely.
// ================================================================================
const refreshSchema = Joi.object({
    refreshToken: Joi.string().optional(),
});
// ================================================================================

// ================================================================================
// updateProfileSchema: validation for profile updates
// --------------------------------------------------------------------------------
// Why?
//   - Only allow safe fields (full_name, phone, avatar, email).
//   - Prevent users from changing roles, is_superuser, is_active, password, etc.
// Why all fields optional?
//   - The user may update only one field at a time.
// Why .min(1) on the object?
//   - Reject empty bodies: at least one field must be provided.
// ================================================================================
const updateProfileSchema = Joi.object({
    full_name: Joi.string().trim().max(100).optional(),
    phone: Joi.string().trim().max(20).optional(),
    avatar: Joi.string().trim().uri().max(500).optional(),
    email: Joi.string().email().lowercase().optional(),
}).min(1).messages({
    'object.min': 'Veuillez fournir au moins un champ à mettre à jour.',
});
// ================================================================================



// ================================================================================
// updatePasswordSchema: validation for password change
// --------------------------------------------------------------------------------
// Why?
//   - Require both current and new password.
//   - Enforce the same complexity rules as registration.
//   - Prevent using the same password again.
// ================================================================================
const updatePasswordSchema = Joi.object({
    currentPassword: Joi.string().min(8).max(128).required(),
    newPassword: Joi.string()
        .min(8)
        .max(128)
        .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/)
        .required()
        .invalid(Joi.ref('currentPassword'))
        .messages({
            'string.pattern.base': 'Le nouveau mot de passe doit contenir au moins une majuscule, une minuscule et un chiffre.',
            'any.invalid': 'Le nouveau mot de passe doit être différent de l\'ancien.',
        }),
});
// ================================================================================

module.exports = { loginSchema, registerSchema, refreshSchema, updateProfileSchema, updatePasswordSchema };