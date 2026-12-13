const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const DemandSignal = require('../models/DemandSignal');
const { audit } = require('../utils/audit');

const TYPES = ['no_results', 'out_of_stock', 'pincode_demand', 'trending', 'low_results'];
const RESOLUTIONS = ['open', 'reviewing', 'acted', 'dismissed'];
const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);

/* Public intake endpoint used by the storefront to record demand. Rate-limited
   by the global /api limiter; accepts only a small, validated payload. */
router.post('/track', async (req, res) => {
  try {
    const type = TYPES.includes(req.body?.type) ? req.body.type : 'no_results';
    const query = clean(req.body?.query || req.body?.pincode, 200);
    if (!query) return res.status(400).json({ success: false, message: 'query is required' });
    const count = Math.min(100000, Math.max(1, Number(req.body?.count) || 1));
    const filter = { type, query: new RegExp(`^${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') };
    const existing = await DemandSignal.findOne(filter);
    if (existing) {
      existing.count += count;
      existing.lastSeenAt = new Date();
      if (req.body?.city) existing.city = clean(req.body.city, 100);
      if (req.body?.state) existing.state = clean(req.body.state, 100);
      await existing.save();
      return res.json({ success: true, data: existing });
    }
    const signal = await DemandSignal.create({
      type, query, count, city: clean(req.body?.city, 100), state: clean(req.body?.state, 100),
      pincode: /^\d{6}$/.test(query) ? query : '', source: clean(req.body?.source, 60) || 'website',
    });
    res.status(201).json({ success: true, data: signal });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.use(adminProtect);

router.get('/', requirePermission('demand.view'), async (req, res) => {
  try {
    const { q = '', type = '', resolved = '', page = 1, limit = 20, sort = '-lastSeenAt' } = req.query;
    const filter = {};
    if (TYPES.includes(type)) filter.type = type;
    if (RESOLUTIONS.includes(resolved)) filter.resolved = resolved;
    if (q) filter.query = { $regex: clean(q, 100), $options: 'i' };
    const pageNum = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(1, Number(limit) || 20));
    const sortField = /^-?(createdAt|updatedAt|lastSeenAt|count|query|type)$/.test(sort) ? sort : '-lastSeenAt';
    const [items, total, summaryRows] = await Promise.all([
      DemandSignal.find(filter).sort(sortField).skip((pageNum - 1) * size).limit(size).lean(),
      DemandSignal.countDocuments(filter),
      DemandSignal.aggregate([{ $group: { _id: { type: '$type', resolved: '$resolved' }, count: { $sum: 1 }, hits: { $sum: '$count' } } }]),
    ]);
    const summary = { total: 0, open: 0 };
    TYPES.forEach((t) => { summary[t] = 0; });
    summaryRows.forEach((row) => {
      summary.total += row.count;
      if (row._id.type) summary[row._id.type] = (summary[row._id.type] || 0) + row.count;
      if (row._id.resolved === 'open') summary.open += row.count;
    });
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) }, summary });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.put('/:id/resolve', requirePermission('demand.edit'), async (req, res) => {
  try {
    const resolved = req.body?.resolved || (req.body?.action === 'dismissed' ? 'dismissed' : 'acted');
    if (!RESOLUTIONS.includes(resolved)) return res.status(400).json({ success: false, message: 'Invalid resolution' });
    const signal = await DemandSignal.findByIdAndUpdate(req.params.id,
      { resolved, actionTaken: clean(req.body?.actionTaken || req.body?.note, 500), status: resolved === 'open' ? 'open' : 'resolved' },
      { new: true });
    if (!signal) return res.status(404).json({ success: false, message: 'Signal not found' });
    await audit({ req, action: 'update', entity: 'demand', entityId: String(signal._id), entityLabel: signal.query, meta: { resolved } });
    res.json({ success: true, data: signal });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.delete('/:id', requirePermission('demand.delete'), async (req, res) => {
  try {
    const deleted = await DemandSignal.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Signal not found' });
    res.json({ success: true, message: 'Signal deleted' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;
