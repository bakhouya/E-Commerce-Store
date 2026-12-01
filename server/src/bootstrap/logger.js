// ===============================================================================================
// bootstrapLog: a minimal, dependency-free logger for bootstrap phase only
// -----------------------------------------------------------------------------------------------
// Why?
//   - This logger is used before the main Pino logger is loaded.
//   - It must not depend on anything (no env, no config, no other modules),
//     because if those fail to load, we still need to report the error.
// Why write to process.stderr?
//   - process.stderr is always available in Node.js, even before any module loads.
//   - It is synchronous enough for fatal startup errors and is captured by most
//     process managers (PM2, Docker, systemd, etc.).
// Why only fatal?
//   - This logger is used exclusively for unrecoverable startup errors.
//   - Once the real logger is loaded, this one is replaced.
// Result:
//   - A safe fallback that works even when the rest of the app cannot start.
// ===============================================================================================
const bootstrapLog = {
  fatal: (msg, err) => {
    // Write the fatal message to stderr (always available)
    process.stderr.write(`[FATAL] ${msg}\n`);

    // Append error details if provided
    if (err) {
      if (err.message) process.stderr.write(`${err.message}\n`);
      if (err.stack) process.stderr.write(`${err.stack}\n`);
    }
  },
};
// ===============================================================================================

module.exports = bootstrapLog;