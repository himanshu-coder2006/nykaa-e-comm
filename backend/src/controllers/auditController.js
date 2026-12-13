const AuditLog = require('../models/AuditLog');

/**
 * Read-only audit log listing.
 *
 * GET /admin/audit
 *   ?page=1&limit=50        pagination (limit capped at 100)
 *   &entity=settings        exact module match
 *   &action=update          exact action match
 *   &actor=ops@example.com  substring match on actor.email (case-insensitive)
 *   &from=2026-01-01&to=2026-02-01  createdAt range (inclusive)
 *   &q=smtp                substring on entityLabel or action
 *
 * -> { success, data: { items, total, page, pages } }
 */

const escapeRegex = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

exports.listAuditLogs = async (req, res, next) => {
  try {
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 25));

    const filter = {};
    if (req.query.entity) filter.entity = String(req.query.entity).trim();
    if (req.query.action) filter.action = String(req.query.action).trim();

    if (req.query.actor) {
      filter['actor.email'] = { $regex: escapeRegex(String(req.query.actor).trim()), $options: 'i' };
    }
    if (req.query.from || req.query.to) {
      filter.createdAt = {};
      if (req.query.from) {
        const from = new Date(req.query.from);
        if (!Number.isNaN(from.getTime())) filter.createdAt.$gte = from;
      }
      if (req.query.to) {
        const to = new Date(req.query.to);
        if (!Number.isNaN(to.getTime())) {
          // treat a date-only `to` as inclusive of that whole day
          if (/^\d{4}-\d{2}-\d{2}$/.test(String(req.query.to).trim())) to.setHours(23, 59, 59, 999);
          filter.createdAt.$lte = to;
        }
      }
      if (Object.keys(filter.createdAt).length === 0) delete filter.createdAt;
    }
    if (req.query.q) {
      const rx = { $regex: escapeRegex(String(req.query.q).trim()), $options: 'i' };
      filter.$or = [{ entityLabel: rx }, { action: rx }];
    }

    const total = await AuditLog.countDocuments(filter);
    const items = await AuditLog.find(filter)
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean();

    res.json({
      success: true,
      data: { items, total, page, pages: Math.max(1, Math.ceil(total / limit)) },
    });
  } catch (err) { next(err); }
};
