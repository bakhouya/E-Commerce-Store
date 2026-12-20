
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const env = require('../../config/env');
const {usernameField, phoneField, emailField, passwordField, fullNameField} = require('../fields/fields');


// ================================================================================
// userSchema: the MongoDB schema for users
// --------------------------------------------------------------------------------
// Why?
//   - Defines the structure, validation, and behavior of user documents.
//   - Centralizes defaults (is_active, is_superuser, counters, timestamps).
// Why separate field definitions (fields/fields.js)?
//   - Reusability: the same field rules can be shared with other schemas.
//   - Consistency: one place to update validation rules.
// Why is_active default false?
//   - New users start inactive until they verify their email (or are activated).
// Why is_superuser default false?
//   - Superuser privileges must be granted explicitly, never by default.
// Why select: false on refresh_token_hash?
//   - Prevents accidental exposure in queries. It must be requested explicitly
//     with .select('+refresh_token_hash').
// Why track failed_login_attempts, locked_until, last_login, password_changed_at?
//   - Supports brute-force protection, account lockout, activity tracking, and
//     invalidating sessions after a password change.
// Why deleted_at?
//   - Soft delete: mark as deleted without removing the document.
// Why roles as an array of ObjectId refs?
//   - Many-to-many relationship between users and roles.
// ================================================================================
const userSchema = new mongoose.Schema(
  {
    username                : usernameField(),
    email                   : emailField({ required: true, unique: true }),
    password                : passwordField(),
    full_name               : fullNameField(),
    phone                   : phoneField(),
    avatar                  : {type: String, trim: true},
    is_active               : {type: Boolean, default: false},
    is_superuser            : {type: Boolean, default: false},
    refresh_token_hash      : { type: String, select: false },
    failed_login_attempts   : {type: Number, default: 0},
    locked_until            : {type: Date, default: null},
    last_login              : {type: Date, default: null},
    password_changed_at     : {type: Date, default: null},
    deleted_at              : {type: Date, default: null},

    roles: [{type: mongoose.Schema.Types.ObjectId, ref: 'Role'}],
  },
  {
    timestamps: true,
    versionKey: false,
  }
);


// ================================================================================
// Indexes
// --------------------------------------------------------------------------------
// Why?
//   - Speed up common queries.
//   - deleted_at: fast filtering of non-deleted users.
//   - is_active: fast filtering of active users (e.g. on login).
// Note:
//   - username and email already have unique indexes defined in their field
//     definitions, so we do not repeat them here.
// ================================================================================
userSchema.index({ deleted_at: 1 });
userSchema.index({ is_active: 1 });


// ================================================================================
// pre('save'): hash the password before saving
// --------------------------------------------------------------------------------
// Why?
//   - Passwords must never be stored in plain text.
//   - Hashing only when the password is modified avoids re-hashing on every save.
// Why update password_changed_at?
//   - Allows invalidating sessions after a password change.
// ================================================================================
userSchema.pre('save', async function () {

  if (!this.isModified('password')) return;
  this.password = await bcrypt.hash(this.password, Number(env.BCRYPT_SALT));
  this.password_changed_at = new Date();

});


// ================================================================================
// comparePassword: compare a plain password with the stored hash
// --------------------------------------------------------------------------------
// Why?
//   - Encapsulates the bcrypt comparison so the service layer stays clean.
// ================================================================================
userSchema.methods.comparePassword = async function (candidate) {
  if (!this.password) return false;
  return bcrypt.compare(candidate, this.password);
};

// ================================================================================
// toJSON: hide sensitive fields when serializing the document
// --------------------------------------------------------------------------------
// Why?
//   - Prevents leaking password and refresh_token_hash in API responses.
//   - Runs automatically whenever the document is converted to JSON.
// ================================================================================
userSchema.methods.toJSON = function () {
  const obj = this.toObject();

  delete obj.password;
  delete obj.refresh_token_hash;

  return obj;
};


module.exports = mongoose.model('User', userSchema);