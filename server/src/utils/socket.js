const { Server }    = require('socket.io');
const jwt           = require('jsonwebtoken');
const env           = require('../config/env');
const User          = require('../models/accounts/user.model');
const logger        = require('../config/logger');

let io              = null ;



// ================================================================================
// ALLOWED_AUDIENCES: whitelist of valid audiences
// --------------------------------------------------------------------------------
// Prevents emitting to an arbitrary room (e.g. a typo or a malicious value).
// Must match NOTIFICATION_AUDIENCES in notification.constants.js.
// ================================================================================
const ALLOWED_AUDIENCES = new Set([
  'all',
  'role:admin',
  'role:responsable',
  'permission:order:read',
  'permission:order:update',
]);
// ================================================================================


// ================================================================================
// initSocket: initialize Socket.IO on the HTTP server
// --------------------------------------------------------------------------------
// Socket.IO needs the http.Server instance (not app.listen).
// Auth: verify JWT before accepting the connection.
// Users join rooms based on their roles and permissions.
// ================================================================================
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: { origin: true, credentials: true },
    maxHttpBufferSize: 1e6, 
    pingTimeout: 30000,
    pingInterval: 25000,
  });

  // ==============================================================================
  // Auth middleware
  // ==============================================================================
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (typeof token !== 'string' || !token.trim()) {return next(new Error('Unauthorized'));}

      const decoded = jwt.verify(token, env.JWT_SECRET);

      const user = await User.findOne({ _id: decoded.sub, deleted_at: null, is_active: true }).populate({
        path: 'roles',
        populate: { path: 'permissions' },
      });

      if (!user) return next(new Error('Unauthorized'));

      socket.user = user;
      next();
    } catch (err) {
      logger.warn({ err: err.message }, 'Socket auth failed');
      next(new Error('Unauthorized'));
    }
  });

  // ==============================================================================
  // Connection
  // ==============================================================================
  io.on('connection', (socket) => {
    const user = socket.user;

    // 1. Join "all" room (every authenticated user)
    socket.join('all');

    // 2. Join role rooms + permission rooms
    for (const role of user.roles || []) {
      socket.join(`role:${role.slug}`);
      for (const perm of role.permissions || []) {
        socket.join(`permission:${perm.label}`);
      }
    }

    // 3. Superuser → admin room (bypass)
    if (user.is_superuser) {
      socket.join('role:admin');
    }

    logger.info(
      { userId: user._id, username: user.username },
      'Socket connected'
    );

    // ============================================================================
    // Disconnect
    // ============================================================================
    socket.on('disconnect', (reason) => {
      logger.info(
        { userId: user._id, reason },
        'Socket disconnected'
      );
    });

    // ============================================================================
    // Error handling
    // ============================================================================
    socket.on('error', (err) => {
      logger.error({ err, userId: user._id }, 'Socket error');
    });
  });

  // ==============================================================================
  // Engine-level error handling
  // ==============================================================================
  io.engine.on('connection_error', (err) => {
    logger.warn({ err: err.message }, 'Socket connection error');
  });

  return io;
};
// ================================================================================


// ================================================================================
// emitNotification: emit a notification to the right audience
// --------------------------------------------------------------------------------
//  Validates the audience against a whitelist.
//  Emits inside a try/catch (never crashes the caller).
// ================================================================================
const emitNotification = (notification) => {
  if (!io) {
    logger.warn('Socket.IO not initialized, skipping emit');
    return;
  }

  const audience = notification?.audience || 'all';

  if (!ALLOWED_AUDIENCES.has(audience)) {
    logger.warn({ audience }, 'Invalid audience, skipping emit');
    return;
  }

  try {
    io.to(audience).emit('notification:new', notification);
  } catch (err) {
    logger.error({ err, audience }, 'Failed to emit notification');
  }
};
// ================================================================================


// ================================================================================
// getIO: expose the io instance (for advanced use cases)
// ================================================================================
const getIO = () => io ;
// ================================================================================


module.exports = { initSocket, emitNotification, getIO };