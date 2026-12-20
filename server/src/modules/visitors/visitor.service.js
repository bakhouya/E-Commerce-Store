


const Visitor                                   = require('../../models/visitors/visitor.model');
const Visit                                     = require('../../models/visitors/visit.model');
const ApiError                                  = require('../../utils/ApiError');
const { getPagination, buildPaginationMeta }    = require('../../utils/pagination');
const { buildVisitorData }                      = require('./visitor.helpers');
const {
  VISITOR_PUBLIC_FIELDS,
  VISITOR_FULL_FIELDS,
  VISIT_PUBLIC_FIELDS,
  VISITOR_MESSAGES } = require('./visitor.constants');




/* ================================================================================ */
/* trackVisit: record a visitor + a visit (24h-based)
/* -------------------------------------------------------------------------------- */
/* A visitor is identified by visitor_id (header).
/* First visit: create Visitor + Visit.
/* Returning visitor: check the last visit (24h). If > 24h, create a new Visit.
/* ================================================================================ */
const trackVisit = async (req, body = {}) => {
  const visitorId = req.headers['x-visitor-id'];
  if (typeof visitorId !== 'string' || !visitorId.trim()) {
    throw new ApiError(400, VISITOR_MESSAGES.VISITOR_ID_REQUIRED);
  }

  const data = buildVisitorData(req, body);
  const now = new Date();

  // 1. Find or create visitor
  let visitor = await Visitor.findOne({ visitor_id: visitorId });

  if (!visitor) {
    visitor = await Visitor.create({
      visitor_id: visitorId,
      first_visit_at: now,
      last_visit_at: now,
      visits_count: 1,
      ...data,
    });

    await Visit.create({
      visitor: visitor._id,
      visited_at: now,
      landing_page: data.landing_page,
      referrer: data.referrer,
      utm_source: data.utm_source,
      utm_medium: data.utm_medium,
      utm_campaign: data.utm_campaign,
      ip_hash: data.ip_hash,
      user_agent: data.user_agent,
      device: data.device,
    });

    return { visitor, isNewVisit: true };
  }

  // 2. Returning visitor: check last visit (24h)
  const lastVisit = await Visit.findOne({ visitor: visitor._id })
    .sort({ visited_at: -1 })
    .lean();

  const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);

  const shouldRecordVisit = !lastVisit || lastVisit.visited_at < twentyFourHoursAgo;

  if (shouldRecordVisit) {
    await Visit.create({
      visitor: visitor._id,
      visited_at: now,
      landing_page: data.landing_page,
      referrer: data.referrer,
      utm_source: data.utm_source,
      utm_medium: data.utm_medium,
      utm_campaign: data.utm_campaign,
      ip_hash: data.ip_hash,
      user_agent: data.user_agent,
      device: data.device,
    });

    visitor.visits_count += 1;
    visitor.last_visit_at = now;
    await visitor.save();
  }

  return { visitor, isNewVisit: shouldRecordVisit };
};
/* ================================================================================ */


/* ================================================================================ */
/* getAllVisitors: admin list (with filters + pagination)
/* ================================================================================ */
const getAllVisitors = async (query = {}) => {
  const { page, limit, skip } = getPagination(query);

  const filter = {};
  if (query.search) filter.visitor_id = { $regex: query.search, $options: 'i' };
  if (query.device) filter.device = query.device;
  if (query.from || query.to) {
    filter.last_visit_at = {};
    if (query.from) filter.last_visit_at.$gte = new Date(query.from);
    if (query.to) filter.last_visit_at.$lte = new Date(query.to);
  }

  const [visitors, total] = await Promise.all([
    Visitor.find(filter)
      .select(VISITOR_PUBLIC_FIELDS)
      .sort({ last_visit_at: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Visitor.countDocuments(filter),
  ]);

  return { visitors, pagination: buildPaginationMeta(total, page, limit) };
};
/* ================================================================================ */


/* ================================================================================ */
/* getVisitorById: admin detail (visitor + last 50 visits)
/* ================================================================================ */
const getVisitorById = async (visitorId) => {
  const visitor = await Visitor.findById(visitorId).select(VISITOR_FULL_FIELDS).lean();
  if (!visitor) throw new ApiError(404, VISITOR_MESSAGES.NOT_FOUND);

  const visits = await Visit.find({ visitor: visitorId })
    .select(VISIT_PUBLIC_FIELDS)
    .sort({ visited_at: -1 })
    .limit(50)
    .lean();

  return { ...visitor, visits };
};
/* ================================================================================ */


/* ================================================================================ */
/* getVisitorStats: admin statistics (for charts)
/* -------------------------------------------------------------------------------- */
/* Why?
/*   Overview: total visitors, total visits, today, last 7/30 days.
/*   Trend: visits per day (for line chart).
/*   Devices: distribution.
/*   Top pages: landing pages.
/* ================================================================================ */
/* ================================================================================ */
/* getVisitorStats: compact + dynamic stats for the dashboard
/* -------------------------------------------------------------------------------- */
/* Why?
/*   Short keys (d, v, p, k) for a small JSON.
/*   Dynamic (devices come from the DB).
/*   Percentages (comparison with yesterday / last week / last month).
/* ================================================================================ */
const getVisitorStats = async (days = 7) => {
  const now = new Date();
  const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  const dayMs = 24 * 60 * 60 * 1000;
  const yesterdayStart = new Date(startOfDay.getTime() - dayMs);
  const last7Start = new Date(startOfDay.getTime() - 6 * dayMs);
  const prev7Start = new Date(startOfDay.getTime() - 13 * dayMs);
  const prev7End = new Date(startOfDay.getTime() - 7 * dayMs);
  const last30Start = new Date(startOfDay.getTime() - 29 * dayMs);
  const prev30Start = new Date(startOfDay.getTime() - 59 * dayMs);
  const prev30End = new Date(startOfDay.getTime() - 30 * dayMs);
  const trendStart = new Date(startOfDay.getTime() - (days - 1) * dayMs);

  const [
    totalVisitors,
    totalVisits,
    todayVisits,
    yesterdayVisits,
    last7Visits,
    prev7Visits,
    last30Visits,
    prev30Visits,
    trend,
    devices,
    frequency,
    pages,
  ] = await Promise.all([
    Visitor.countDocuments(),
    Visit.countDocuments(),
    Visit.countDocuments({ visited_at: { $gte: startOfDay } }),
    Visit.countDocuments({ visited_at: { $gte: yesterdayStart, $lt: startOfDay } }),
    Visit.countDocuments({ visited_at: { $gte: last7Start } }),
    Visit.countDocuments({ visited_at: { $gte: prev7Start, $lt: prev7End } }),
    Visit.countDocuments({ visited_at: { $gte: last30Start } }),
    Visit.countDocuments({ visited_at: { $gte: prev30Start, $lt: prev30End } }),

    Visit.aggregate([
      { $match: { visited_at: { $gte: trendStart } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$visited_at' } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]),

    Visitor.aggregate([
      { $group: { _id: '$device', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),

    Visitor.aggregate([
      {
        $bucket: {
          groupBy: '$visits_count',
          boundaries: [1, 2, 6, 11, Infinity],
          default: 'other',
          output: { count: { $sum: 1 } },
        },
      },
    ]),

    Visit.aggregate([
      { $group: { _id: '$landing_page', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 10 },
    ]),
  ]);

  // Helper: percentage change
  const pct = (current, previous) => {
    if (!previous) return null;
    return Math.round(((current - previous) / previous) * 1000) / 10;
  };

  // Helper: share (%)
  const share = (value, total) => {
    if (!total) return 0;
    return Math.round((value / total) * 1000) / 10;
  };

  // Frequency buckets labels
  const bucketLabels = ['1', '2-5', '6-10', '10+'];
  const bucketKeys = [1, 2, 6, 11];
  const frequencyFormatted = bucketLabels.map((label, idx) => {
    const bucket = frequency.find((b) => b._id === bucketKeys[idx]);
    const count = bucket?.count || 0;
    return { name: label, count, percent: share(count, totalVisitors) };
  });

  return {
    overview: {
      visitors: totalVisitors,
      visits: totalVisits,
      today: { count: todayVisits, change: pct(todayVisits, yesterdayVisits) },
      week: { count: last7Visits, change: pct(last7Visits, prev7Visits) },
      month: { count: last30Visits, change: pct(last30Visits, prev30Visits) },
    },
    trend: trend.map((t) => ({ date: t._id, count: t.count })),
    devices: devices.map((d) => ({
      name: d._id || 'other',
      count: d.count,
      percent: share(d.count, totalVisitors),
    })),
    frequency: frequencyFormatted,
    pages: pages.map((p) => ({
      name: p._id || '/',
      count: p.count,
      percent: share(p.count, totalVisits),
    })),
  };
};
/* ================================================================================ */

module.exports = { trackVisit, getAllVisitors, getVisitorById, getVisitorStats };