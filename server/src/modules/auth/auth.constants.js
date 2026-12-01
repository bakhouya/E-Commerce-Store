


// =============================================================================
// Authentication Constants
// =============================================================================
module.exports = {
  /* Maximum number of failed login attempts before temporarily locking the account */ 
  MAX_FAILED_ATTEMPTS   : 5,

  /* How long the account stays locked after reaching the maximum failed attempts (15 minutes) */ 
  LOCK_DURATION_MS      : 15 * 60 * 1000,

  /* Access token validity period */ 
  ACCESS_TOKEN_EXPIRES  : '6d',

  /* Refresh token validity period */ 
  REFRESH_TOKEN_EXPIRES : '7d',

  /* Maximum age of the refresh token cookie (7 days, in milliseconds) */ 
  REFRESH_COOKIE_MAX_AGE: 7 * 24 * 60 * 60 * 1000,
};

// =============================================================================
