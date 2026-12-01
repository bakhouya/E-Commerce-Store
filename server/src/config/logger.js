


// ===============================================================================================
// ===============================================================================================
const pino = require('pino');
const env = require('./env');
// ===============================================================================================


// ===============================================================================================
// transport: pretty output in development, raw JSON in production
// -----------------------------------------------------------------------------------------------
// Why?
//   - In development, we want readable, colored logs (pino-pretty).
//   - In production, raw JSON is faster, smaller, and parseable by log tools
//     (Datadog, ELK, CloudWatch).
// Why ignore pid and hostname?
//   - They add noise in development and are not needed for debugging locally.
// ===============================================================================================
const transport = env.NODE_ENV === 'development' ? {
        target: 'pino-pretty',
        options: {colorize: true, translateTime: 'SYS:standard', ignore: 'pid,hostname' }} : undefined;


// ===============================================================================================
// logger: the main Pino logger instance
// -----------------------------------------------------------------------------------------------
// Why these settings?
//   - level: 'debug' in development (verbose), 'info' in production (quieter).
//   - base: in development we add env name; in production we remove pid/hostname
//     to avoid leaking infrastructure details.
//   - timestamp: ISO 8601 format, standard and readable.
//   - redact: hide sensitive fields from logs to prevent leaks (passwords,
//     tokens, authorization headers).
// Why redact?
//   - Even if a request body or header is accidentally logged, secrets stay hidden.
// Result:
//   - Safe, structured, environment-aware logging.
// ===============================================================================================
const logger = pino({

    level: env.NODE_ENV === 'production' ? 'info' : 'debug', transport,
    base: env.NODE_ENV === 'development' ? { env: env.NODE_ENV } : undefined,

    timestamp: pino.stdTimeFunctions.isoTime,

    redact: {
      paths: ['req.headers.authorization', 'req.headers.cookie', 'password', '*.password', 'body.password', 'refresh_token', 'refresh_token_hash'],
      censor: '[REDACTED]',
    },

});
// ===============================================================================================


module.exports = logger;