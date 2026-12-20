

const crypto = require('crypto');


/* ================================================================================ */
/* hashIp: hash the IP (privacy)
/* ================================================================================ */
const hashIp = (ip) => {
  if (!ip) return null;
  return crypto.createHash('sha256').update(ip).digest('hex').slice(0, 64);
};
/* ================================================================================ */


/* ================================================================================ */
/* detectDevice: detect device type from user-agent
/* ================================================================================ */
const detectDevice = (userAgent = '') => {
  const ua = String(userAgent).toLowerCase();
  if (/mobile|iphone|ipod|android.*mobile|windows phone/.test(ua)) return 'mobile';
  if (/ipad|android(?!.*mobile)|tablet/.test(ua)) return 'tablet';
  if (/windows|macintosh|linux|x11/.test(ua)) return 'desktop';
  return 'other';
};
/* ================================================================================ */


/* ================================================================================ */
/* buildVisitorData: extract tracking data from req
/* ================================================================================ */
const buildVisitorData = (req, body = {}) => ({
  ip_hash: hashIp(req.ip),
  user_agent: req.headers['user-agent'] || null,
  device: detectDevice(req.headers['user-agent']),
  landing_page: body.landing_page || '/',
  referrer: body.referrer || null,
  utm_source: body.utm_source || null,
  utm_medium: body.utm_medium || null,
  utm_campaign: body.utm_campaign || null,
});
/* ================================================================================ */


module.exports = { hashIp, detectDevice, buildVisitorData };