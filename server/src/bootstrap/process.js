// ===============================================================================================
// ===============================================================================================
const bootstrapLog = require('./logger');

let logger = null;
let shutdownFn = null;
// ===============================================================================================


// ===============================================================================================
// initEmergencyHandler: registers a temporary handler for fatal startup errors
// -----------------------------------------------------------------------------------------------
// Why?
//   - Before the real logger is loaded, we still need to catch uncaught exceptions.
//   - This handler uses bootstrapLog (no dependencies) so it works even if the
//     rest of the app fails to load.
// Why process.exit(1)?
//   - Uncaught exceptions leave the process in an unknown state.
//   - Exiting immediately is safer than continuing.
// Result:
//   - Fatal startup errors are logged and the process exits cleanly.
// ===============================================================================================
const initEmergencyHandler = () => {
  process.on('uncaughtException', (err) => {
    bootstrapLog.fatal('UNCAUGHT EXCEPTION', err);
    process.exit(1);
  });
};
// ===============================================================================================


// ===============================================================================================
// initRealHandlers: replaces the emergency handler with the real logger
// -----------------------------------------------------------------------------------------------
// Why?
//   - Once the real logger is loaded, we want all process events logged properly.
//   - The emergency handler is removed to avoid duplicate logging.
// What happens here?
//   - Removes the old uncaughtException listener.
//   - Registers new handlers using the real logger for:
//       uncaughtException, unhandledRejection, SIGTERM, SIGINT.
// Why removeAllListeners('uncaughtException')?
//   - Prevents both the bootstrap and the real handler from running.
// Why shutdownFn for unhandledRejection and signals?
//   - These events should trigger a graceful shutdown, not an abrupt exit.
// Result:
//   - Consistent, structured logging for all process-level events.
// ===============================================================================================
const initRealHandlers = ({ logger: realLogger, gracefulShutdown }) => {
    logger = realLogger;
    shutdownFn = gracefulShutdown;

    process.removeAllListeners('uncaughtException');

    process.on('uncaughtException', (err) => {
      logger.fatal({ err }, 'UNCAUGHT EXCEPTION');
      process.exit(1);
    });

    process.on('unhandledRejection', (err) => {
      logger.fatal({ err }, 'UNHANDLED REJECTION');
      shutdownFn('unhandledRejection');
    });

    process.on('SIGTERM', () => shutdownFn('SIGTERM'));
    process.on('SIGINT', () => shutdownFn('SIGINT'));
};

module.exports = { initEmergencyHandler, initRealHandlers };
// ===============================================================================================