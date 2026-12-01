
const jwt       = require('jsonwebtoken');
const crypto    = require('crypto');
const env       = require('../../config/env');

// ================================================================================
// hashToken: Hash the Refresh Token using SHA-256
// --------------------------------------------------------------------------------
// Why?
//   - Refresh Token stays valid for a long time (7 days). If stored in plain text
//     in the database, anyone who reads the DB could steal it and use it.
//   - By storing only the hash, even if the DB is leaked, the attacker cannot
//     use the token.
// Why SHA-256 and not bcrypt?
//   - Tokens have high entropy (very random), so they don't need slow bcrypt.
//   - SHA-256 is fast and sufficient for tokens (not for passwords).
// Result:
//   - Only the hash is stored in the DB, the original token stays with the user.
// ================================================================================
const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');
// ================================================================================


// ================================================================================
// formatUserMinimal: Return only the basic user information
// --------------------------------------------------------------------------------
// Why?
//   - On login, we don't need to return everything (email, phone, roles...).
//   - We only return _id and username so the client knows who logged in.
//   - Full info comes from GET /me (formatUserProfile).
// Result:
//   - Lightweight login responses, no sensitive data leaked.
// ================================================================================
const formatUserMinimal = (user) => ({_id: user._id, username: user.username});
// ================================================================================


// ================================================================================
// generateTokens: Generate Access Token and Refresh Token for the user
// --------------------------------------------------------------------------------
// Why?
//   - Access Token: short-lived (15m), used in every request, carries _id + roles.
//   - Refresh Token: long-lived (7d), used only to renew the Access Token.
//   - Each token uses a different secret, so if one leaks, the other stays safe.
// Why jti in Refresh Token?
//   - jti (JWT ID) = unique identifier for each token.
//   - Makes tokens easier to track and prevents duplication.
// Why roles in Access Token?
//   - So the middleware can quickly check roles without hitting the DB.
//   - But the middleware still populates to get full permissions.
// Result:
//   - Two secure tokens, each with its own purpose and lifetime.
// ================================================================================
const generateTokens = (user) => {
    const userId = user._id.toString();

    // Access Token: carries _id and roles (for fast middleware checks)
    const accessToken = jwt.sign(
        {
            sub: userId,
            roles: (user.roles || []).map((r) =>
                typeof r === 'object' ? r._id.toString() : r.toString()
            ),
        },
        env.JWT_SECRET,
        { expiresIn: env.JWT_EXPIRES_IN }
    );

    // Refresh Token: carries _id, type='refresh', and jti (unique)
    const refreshToken = jwt.sign(
        {
            sub: userId,
            type: 'refresh',
            jti: crypto.randomUUID(),
        },
        env.JWT_REFRESH_SECRET,
        { expiresIn: env.JWT_REFRESH_EXPIRES_IN }
    );

    return { accessToken, refreshToken };
};
// ================================================================================


// ================================================================================
// formatUserProfile: Format the full user profile (Roles + Permissions)
// --------------------------------------------------------------------------------
// Why?
//   - GET /me returns the full user info, including roles and permissions.
//   - The user knows what they can do in the system.
// Why a Set for permissions?
//   - To avoid duplicating the same permission if it appears in multiple roles.
//   - e.g. admin and editor both have product:read → it shows only once.
// Why return roles with their permissions?
//   - So the client can display "what each role can do".
//   - e.g. Administrator → [user:create, product:delete, ...]
// Result:
//   - Complete, organized, deduplicated profile, easy for the client.
// ================================================================================
const formatUserProfile = (user) => {
    // Set to prevent duplicate permissions
    const permissionsSet = new Set();

    // Iterate over each role and collect permissions
    const roles = (user.roles || []).map((role) => {
        // If the role is populated (object) and not an ObjectId
        if (typeof role === 'object' && role !== null) {

            // Add permissions to the Set (deduplicated)
            (role.permissions || []).forEach((perm) => {
                if (typeof perm === 'object' && perm.label) {
                    permissionsSet.add(perm.label);
                }
            });

            // Return the role with its information
            return {
                _id: role._id,
                title: role.title,
                slug: role.slug,
                description: role.description,
                // Permissions of this role (labels only)
                permissions: (role.permissions || []).map((p) =>
                    typeof p === 'object' ? p.label : p
                ),
            };
        }
        // If it's just an ObjectId (not populated), return it as-is
        return role;
    });

    // Return the full profile
    return {
        _id: user._id,
        username: user.username,
        email: user.email,
        full_name: user.full_name,
        phone: user.phone,
        avatar: user.avatar,
        roles,
        permissions: Array.from(permissionsSet), 
        is_superuser: user.is_superuser,
        email_verified: user.email_verified,
        last_login: user.last_login,
        createdAt: user.createdAt,
    };
};
// ================================================================================

module.exports = {hashToken, generateTokens, formatUserMinimal, formatUserProfile};