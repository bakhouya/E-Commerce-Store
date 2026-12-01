// ===============================================================================================
// ===============================================================================================
const logger = require('../config/logger');

const SHUTDOWN_TIMEOUT = 10000;
// ===============================================================================================


// ===============================================================================================
// gracefulShutdown: closes the HTTP server and MongoDB connection cleanly
// -----------------------------------------------------------------------------------------------
// Why?
//   - On SIGTERM/SIGINT or fatal errors, we want to stop accepting new requests,
//     finish in-flight ones, close the DB connection, and exit cleanly.
//   - Abrupt exits can leave connections open, drop in-flight requests, and
//     corrupt data.
// What happens here?
//   1. Logs the incoming signal.
//   2. If no server instance exists, exits immediately with error code.
//   3. Calls server.close() to stop accepting new connections and wait for
//      in-flight requests to finish.
//   4. Once the server is closed, closes the MongoDB connection.
//   5. Exits with code 0 (success) if everything closes cleanly.
//   6. If MongoDB close fails, logs the error and exits with code 1.
// Why a timeout?
//   - If the server does not close within SHUTDOWN_TIMEOUT (e.g. a stuck request),
//     we force exit to avoid hanging forever.
// Why exit codes?
//   - 0 = clean shutdown, 1 = something went wrong.
//   - Process managers (PM2, Docker, systemd) rely on exit codes to decide
//     whether to restart the process.
// Result:
//   - A predictable, safe shutdown that releases resources and reports status.
// ===============================================================================================
const gracefulShutdown = (server) => (signal) => {

    logger.warn({ signal }, 'Démarrage de l\'arrêt gracieux...');

    if (!server) {
      logger.error('Aucun serveur à fermer. Fermeture du processus.');
      process.exit(1);
    }

    server.close(async () => {
      logger.info('Serveur HTTP fermé.');

      try {
        const mongoose = require('mongoose');
        await mongoose.connection.close();
        logger.info('Connexion MongoDB fermée.');
        process.exit(0);
      } catch (err) {
        logger.error({ err }, 'Erreur lors de la fermeture de MongoDB.');
        process.exit(1);
      }
    });

    setTimeout(() => {
      logger.error('Impossible de fermer les connexions à temps. Fermeture forcée.');
      process.exit(1);
    }, SHUTDOWN_TIMEOUT);

};
// ===============================================================================================

module.exports = gracefulShutdown;