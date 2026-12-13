// ===============================================================================================
// ===============================================================================================
const processHandlers = require('./src/bootstrap/process');
processHandlers.initEmergencyHandler();
// ===============================================================================================

// ===============================================================================================
// ===============================================================================================
const http                          = require('http');
const app                           = require('./src/app');
const connectDB                     = require('./src/config/db');
const env                           = require('./src/config/env');
const logger                        = require('./src/config/logger');
const { initSocket }                = require('./src/utils/socket');
const { runSeeds }                  = require('./src/seeds');
const createGracefulShutdown        = require('./src/bootstrap/shutdown');
// ===============================================================================================

// ===============================================================================================
// ===============================================================================================
const start = async () => {
  try {
    await connectDB();
    await runSeeds();

    const httpServer = http.createServer(app);
    initSocket(httpServer);

    const server = httpServer.listen(env.PORT, () => {
      logger.info({ port: env.PORT, env: env.NODE_ENV }, 'Server started');
    });

    if (env.NODE_ENV === 'production') {
      server.keepAliveTimeout = 65000;
      server.headersTimeout = 66000;
    }

    const gracefulShutdown = createGracefulShutdown(server);
    processHandlers.initRealHandlers({ logger, gracefulShutdown });
  } catch (err) {
    logger.fatal({ err }, 'Failed to start server');
    process.exit(1);
  }
};
// ===============================================================================================

start();