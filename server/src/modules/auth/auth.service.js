const bcrypt    = require('bcryptjs');
const crypto    = require('crypto');
const jwt       = require('jsonwebtoken');
const User      = require('../../models/accounts/user.model');
const ApiError  = require('../../utils/ApiError');
const env       = require('../../config/env');
const { applyChanges } = require('../../utils/applyChanges');
const { log: auditLog } = require('../audit/audit.service');
const { AUDIT_ACTIONS } = require('../audit/audit.constants');

const { hashToken, generateTokens, formatUserMinimal } = require('./auth.helpers');
const { MAX_FAILED_ATTEMPTS, LOCK_DURATION_MS } = require('./auth.constants');

// ================================================================================
// SALT_ROUNDS: number of bcrypt hashing rounds
// --------------------------------------------------------------------------------
// Why?
//   - Controls how slow the password hashing is.
//   - Higher = more secure but slower. 12 is a good balance for production.
//   - Read from env so it can be tuned without code changes.
// ================================================================================
const SALT_ROUNDS = env.BCRYPT_SALT;

// ================================================================================
// DUMMY_HASH_PROMISE: a random hash used for timing-attack prevention
// --------------------------------------------------------------------------------
// Why?
//   - When a username does not exist, we still run bcrypt.compare against a dummy
//     hash. This makes the response time identical whether the user exists or not,
//     so attackers cannot enumerate valid usernames by measuring response time.
// Why a Promise?
//   - bcrypt.hash is async and takes time. We compute it once at startup and
//     reuse it for every login attempt with an unknown username.
// Why random bytes?
//   - The hash is unpredictable, so it cannot be guessed or reused.
// Why .catch fallback?
//   - Extremely unlikely, but if hashing fails at startup, we fall back to a
//     precomputed valid bcrypt hash so login still works safely.
// ================================================================================
const DUMMY_HASH_PROMISE = bcrypt
    .hash(crypto.randomBytes(32).toString('hex'), SALT_ROUNDS)
    .catch(() => '$2b$12$CAwypo.TGjDEP1bpKyNBmONsbOhf9Q7.lEV7aidUtjUQykF5a4t76');
// ================================================================================


// ================================================================================
// login
// --------------------------------------------------------------------------------
// Why?
//   - Authenticates a user with username + password and issues tokens.
// What happens here?
//   1. Validates input types (defense against NoSQL injection).
//   2. Normalizes the username (trim + lowercase) to match the DB.
//   3. Looks up the user, selecting the password field explicitly.
//   4. If no user: runs a dummy bcrypt compare to prevent timing attacks.
//   5. If the account is locked: rejects with the remaining lock time.
//   6. If the account is disabled: rejects immediately.
//   7. Compares the password with the stored hash.
//   8. On failure: increments failed attempts; locks the account if the limit
//      is reached; then returns a generic error.
//   9. On success: resets counters, updates last_login, generates tokens,
//      stores the refresh token hash, and returns minimal user info + tokens.
// Why store only the refresh token hash?
//   - So a DB leak does not expose usable refresh tokens.
// Why a single refresh_token_hash per user?
//   - Enforces a single active session. A new login invalidates the previous one.
// Result:
//   - A secure login that resists brute force, timing attacks, and token theft.
// ================================================================================
const login = async ({ username, password } = {}, req = null) => {
    
    // 1. Validate input types to block NoSQL injection objects like { $ne: null }
    if (typeof username !== 'string' || typeof password !== 'string' || !username.trim() || !password) {
        throw new ApiError(400, 'Veuillez fournir un nom d\'utilisateur et un mot de passe.');
    }

    // 2. Normalize username to match the stored lowercase value
    username = username.trim().toLowerCase();

    // 3. Fetch the user, explicitly selecting the password field
    const user = await User.findOne({ username, deleted_at: null }).select('+password');

    // 4. Timing-attack prevention: always run a bcrypt compare, even if no user
    if (!user) {
        const dummyHash = await DUMMY_HASH_PROMISE;
        await bcrypt.compare(password, dummyHash);

        auditLog({
            action: AUDIT_ACTIONS.LOGIN_FAILED,
            req,
            metadata: {
                username,
                raison: 'utilisateur_introuvable',
                message: 'Tentative de connexion avec un nom d\'utilisateur inexistant',
            },
        });

        throw new ApiError(401, 'Identifiants invalides. Vérifiez votre nom d\'utilisateur et mot de passe.');
    }

    // 5. Account lockout check: reject if still locked
    if (user.locked_until && user.locked_until > new Date()) {
        const minutesLeft = Math.ceil((user.locked_until - Date.now()) / 60000);

        auditLog({
            action: AUDIT_ACTIONS.LOGIN_LOCKED,
            req,
            actor: user,
            metadata: {
                minutes_restantes: minutesLeft,
                message: `Compte verrouillé ${minutesLeft} minute(s) restante(s) avant nouvelle tentative`,
            },
        });

        throw new ApiError(423, `Compte verrouillé suite à plusieurs tentatives échouées. Réessayez dans ${minutesLeft} minute(s).`);
    }

    // 6. Disabled account check
    if (!user.is_active) {

        auditLog({
            action: AUDIT_ACTIONS.LOGIN_FAILED,
            req,
            actor: user,
            metadata: {
                raison: 'compte_désactivé',
                message: 'Tentative de connexion sur un compte désactivé',
            },
        });

        throw new ApiError(403, 'Ce compte est désactivé. Veuillez contacter un administrateur.');
    }

    // 7. Compare the provided password with the stored hash
    const isMatch = await user.comparePassword(password);

    // 8. Wrong password: increment attempts, lock if needed, return generic error
    if (!isMatch) {
        user.failed_login_attempts += 1;
        if (user.failed_login_attempts >= MAX_FAILED_ATTEMPTS) {
            user.locked_until = new Date(Date.now() + LOCK_DURATION_MS);
        }
        await user.save();

        // Listen auditLog for failed login
        auditLog({
            action: AUDIT_ACTIONS.LOGIN_FAILED,
            req,
            actor: user,
            metadata: {
                raison: 'mot_de_passe_incorrect',
                tentatives: user.failed_login_attempts,
                message: `Mot de passe incorrect. Tentative ${user.failed_login_attempts}/${MAX_FAILED_ATTEMPTS}.`,
            },
        });

        throw new ApiError(401, 'Identifiants invalides. Vérifiez votre nom d\'utilisateur et mot de passe.');
    }

    // 9. Successful login: reset counters, update last_login, issue tokens
    user.failed_login_attempts = 0;
    user.locked_until = null;
    user.last_login = new Date();

    const tokens = generateTokens(user);
    user.refresh_token_hash = hashToken(tokens.refreshToken);
    await user.save();

    // listin to auditlog for this evenet
    auditLog({
        action: AUDIT_ACTIONS.LOGIN_SUCCESS,
        req,
        actor: user,
        metadata: {
            message: 'Connexion réussie.',
        },
    });

    return { user: formatUserMinimal(user), ...tokens };
};
// ================================================================================


// ================================================================================
// refresh
// --------------------------------------------------------------------------------
// Why?
//   - Issues a new access token using a valid refresh token (token rotation).
// What happens here?
//   1. Rejects missing or non-string tokens early.
//   2. Verifies the refresh token signature and expiration.
//   3. Ensures the token is of type 'refresh' and has a valid subject.
//   4. Loads the user, explicitly selecting the refresh_token_hash.
//   5. Rejects if the user is missing or disabled.
//   6. Compares the hash of the provided token with the stored hash.
//   7. Uses an atomic findOneAndUpdate to rotate the token:
//      - The update only applies if the stored hash still matches the one we read.
//      - This prevents race conditions and token reuse.
// Why atomic update?
//   - If two refresh requests arrive simultaneously, only one succeeds.
//   - The second one fails because the stored hash no longer matches.
// Why hash the new token before storing?
//   - Keeps the DB safe: only hashes are stored, never raw tokens.
// Result:
//   - A new access token and refresh token are issued; the old one is invalidated.
// ================================================================================
const refresh = async (token, req = null) => {
    // 1. Basic validation: token must be a non-empty string
    if (typeof token !== 'string' || !token.trim()) {
        throw new ApiError(401, 'Refresh token manquant. Veuillez vous reconnecter.');
    }

    // 2. Verify signature and expiration
    let decoded;
    try {
        decoded = jwt.verify(token, env.JWT_REFRESH_SECRET);
    } catch {
        throw new ApiError(401, 'Refresh token invalide ou expiré. Veuillez vous reconnecter.');
    }

    // 3. Ensure this is a refresh token with a valid subject
    if (decoded.type !== 'refresh' || typeof decoded.sub !== 'string') {
        throw new ApiError(401, 'Type de token invalide. Utilisez un refresh token.');
    }

    // 4. Load the user with the stored refresh token hash
    const user = await User.findOne({_id: decoded.sub, deleted_at: null}).select('+refresh_token_hash');

    // 5. Reject missing or disabled users
    if (!user) {throw new ApiError(401, 'Utilisateur introuvable. Veuillez vous reconnecter.');}
    if (!user.is_active) {throw new ApiError(403, 'Ce compte est désactivé. Veuillez contacter un administrateur.');}

    // 6. Compare the provided token's hash with the stored one
    const currentTokenHash = hashToken(token);
    if (user.refresh_token_hash !== currentTokenHash) {
        throw new ApiError(401, 'Refresh token invalide ou déjà utilisé. Veuillez vous reconnecter.');
    }

    // 7. Generate new tokens and rotate the stored hash atomically
    const tokens = generateTokens(user);
    const newTokenHash = hashToken(tokens.refreshToken);

    const updatedUser = await User.findOneAndUpdate(
        {
            _id: user._id,
            refresh_token_hash: currentTokenHash,
            is_active: true,
            deleted_at: null,
        },
        { $set: { refresh_token_hash: newTokenHash } },
        { new: true, runValidators: true }
    );

    // If no document was updated, the token was already used or rotated elsewhere
    if (!updatedUser) {
        throw new ApiError(401, 'Refresh token invalide ou déjà utilisé. Veuillez vous reconnecter.');
    }

    await auditLog({action: AUDIT_ACTIONS.REFRESH_TOKEN, req, actor: updatedUser});

    return tokens;
};
// ================================================================================


// ================================================================================
// updateProfile: update the user's own profile fields
// --------------------------------------------------------------------------------
// Why?
//   - Allow users to update their own info without touching roles or privileges.
// What happens here?
//   1. Loads the user (fresh data, not populated yet).
//   2. If email is being changed, checks it is not already used.
//   3. Applies only whitelisted fields (full_name, phone, avatar, email).
//   4. Saves the document.
//   5. Re-fetches the user with roles + permissions populated, so the response
//      matches GET /me exactly (easy to cache in react-query).
// Why re-fetch after save?
//   - After save, roles are still ObjectIds, not populated objects.
//   - Re-fetching with populate ensures the response shape is identical to /me.
// Result:
//   - The response can be used directly with setQueryData(['me'], user).
// ================================================================================
const updateProfile = async (userId, data, req = null) => {

    if (!userId) {throw new ApiError(401, 'Authentification requise.');}
    const user = await User.findOne({ _id: userId, deleted_at: null});

    if (!user) {throw new ApiError(404, 'Utilisateur introuvable.');}

    // If the email is being changed, ensure it is not already used
    if (data.email && data.email !== user.email) {
        const exists = await User.findOne({email: data.email, _id: { $ne: user._id }, deleted_at: null});
        if (exists) {throw new ApiError(409, 'Cet email est déjà utilisé.');}
    }

    // Whitelist: only these fields can be updated
    const allowedFields = ['full_name', 'phone', 'avatar', 'email'];

    allowedFields.forEach((field) => { if (data[field] !== undefined) {user[field] = data[field];} });

    await user.save();

    const modifications = applyChanges(user, data, allowedFields) ;

    if (Object.keys(modifications).length > 0) {
        auditLog({
            action: AUDIT_ACTIONS.PROFILE_UPDATE,
            req,
            actor: user,
            metadata: {modifications, message: 'Mise à jour du profil effectuée' },
        });
    }

    // Re-fetch with populate so the response matches GET /me exactly
    const populatedUser = await User.findById(user._id).populate({path: 'roles', populate: { path: 'permissions' }}).lean();

    return populatedUser;
};
// ================================================================================


// ================================================================================
// updatePassword: change the user's password after verifying the current one
// --------------------------------------------------------------------------------
// Why?
//   - Allow users to change their password securely.
//   - Require the current password to prevent unauthorized changes (e.g. if a
//     session is hijacked).
// What happens here?
//   1. Loads the user with the password field explicitly selected.
//   2. Compares the provided currentPassword with the stored hash.
//   3. If wrong, throws 401.
//   4. Sets the new password (hashed by the pre-save hook).
//   5. Clears refresh_token_hash to invalidate all existing sessions.
// Why clear refresh_token_hash?
//   - After a password change, old refresh tokens must no longer work.
//   - Forces the user to log in again on all devices.
// Result:
//   - Password is updated, old sessions are invalidated.
// ================================================================================
const updatePassword = async (userId, { currentPassword, newPassword }, req = null) => {

    const user = await User.findOne({_id: userId, deleted_at: null}).select('+password');

    if (!user) {throw new ApiError(404, 'Utilisateur introuvable.');}

    // Verify the current password
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {throw new ApiError(401, 'Mot de passe actuel incorrect.');}

    // Set the new password; the pre-save hook will hash it
    user.password = newPassword;

    // Invalidate all existing sessions
    user.refresh_token_hash = null;

    await user.save();

    auditLog({
        action: AUDIT_ACTIONS.PASSWORD_CHANGE,
        req,
        actor: user,
        metadata: {
            message: 'Mot de passe modifié avec succès',
        },
    });

    return true;
};
// ================================================================================





module.exports = { login, refresh, updateProfile, updatePassword };