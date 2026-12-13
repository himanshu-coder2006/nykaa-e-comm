const express = require('express');
const multer = require('multer');
const { stringify } = require('csv-stringify/sync');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const EmailSubscriber = require('../models/EmailSubscriber');
const { audit } = require('../utils/audit');

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024 } });
const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());

router.use(adminProtect);

router.get('/', requirePermission('email.view'), async (req, res) => {
  try {
    const { q = '', status = '', segment = '', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (segment) filter.segment = segment;
    if (q) filter.$or = [{ email: { $regex: q, $options: 'i' } }, { name: { $regex: q, $options: 'i' } }];
    const pageNum = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(1, Number(limit) || 20));
    const [items, total, active] = await Promise.all([
      EmailSubscriber.find(filter).sort({ subscribedAt: -1 }).skip((pageNum - 1) * size).limit(size).lean(),
      EmailSubscriber.countDocuments(filter),
      EmailSubscriber.countDocuments({ status: 'active' }),
    ]);
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) }, summary: { active } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/', requirePermission('email.create'), async (req, res) => {
  try {
    const { email, name, phone, tags, segment, source } = req.body;
    if (!emailOk(email)) return res.status(400).json({ success: false, message: 'A valid email address is required' });
    const subscriber = await EmailSubscriber.create({
      email: clean(email, 200).toLowerCase(), name: clean(name, 120), phone: clean(phone, 30),
      tags: Array.isArray(tags) ? tags.map((tag) => clean(tag, 40)) : [],
      segment: clean(segment, 60), source: source || 'admin', status: 'active',
    });
    await audit({ req, action: 'create', entity: 'email', entityId: String(subscriber._id), entityLabel: subscriber.email });
    res.status(201).json({ success: true, data: subscriber });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ success: false, message: 'That subscriber already exists' });
    res.status(500).json({ success: false, message: error.message });
  }
});

router.put('/:id', requirePermission('email.edit'), async (req, res) => {
  try {
    const allowed = ['name', 'phone', 'tags', 'segment', 'status'];
    const update = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) update[key] = req.body[key]; });
    if (update.status && !['active', 'unsubscribed', 'bounced', 'complained'].includes(update.status)) {
      return res.status(400).json({ success: false, message: 'Invalid status' });
    }
    const subscriber = await EmailSubscriber.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!subscriber) return res.status(404).json({ success: false, message: 'Subscriber not found' });
    res.json({ success: true, data: subscriber });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.put('/:id/unsubscribe', requirePermission('email.edit'), async (req, res) => {
  try {
    const subscriber = await EmailSubscriber.findById(req.params.id);
    if (!subscriber) return res.status(404).json({ success: false, message: 'Subscriber not found' });
    subscriber.status = 'unsubscribed';
    subscriber.unsubscribedAt = new Date();
    subscriber.unsubscribeReason = clean(req.body?.reason, 200) || 'Unsubscribed by admin';
    await subscriber.save();
    res.json({ success: true, data: subscriber });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/export.csv', requirePermission('email.export'), async (req, res) => {
  try {
    const subscribers = await EmailSubscriber.find().sort({ subscribedAt: -1 }).lean();
    const csv = stringify([
      ['email', 'name', 'phone', 'status', 'segment', 'tags', 'subscribedAt'],
      ...subscribers.map((s) => [s.email, s.name, s.phone, s.status, s.segment, (s.tags || []).join('|'), s.subscribedAt]),
    ]);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="reflect-subscribers.csv"');
    res.send(`\ufeff${csv}`);
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/import.csv', requirePermission('email.create'), upload.single('file'), async (req, res) => {
  try {
    const raw = req.file?.buffer?.toString('utf8') || clean(req.body?.csv, 500000);
    if (!raw.trim()) return res.status(400).json({ success: false, message: 'Provide a CSV file or CSV text' });
    const lines = raw.replace(/^\ufeff/, '').split(/\r?\n/).filter((line) => line.trim());
    const header = lines.shift().split(',').map((h) => h.trim().toLowerCase());
    const emailIndex = header.indexOf('email');
    if (emailIndex < 0) return res.status(400).json({ success: false, message: 'CSV must contain an "email" column' });
    let created = 0; let updated = 0; const errors = [];
    for (let index = 0; index < lines.length; index += 1) {
      const cells = lines[index].split(',');
      const email = clean(cells[emailIndex], 200).toLowerCase();
      if (!emailOk(email)) { errors.push({ row: index + 2, message: 'Invalid email' }); continue; }
      const field = (name) => { const i = header.indexOf(name); return i >= 0 ? clean(cells[i], 120) : ''; };
      try {
        const result = await EmailSubscriber.updateOne(
          { email },
          { $set: { name: field('name'), phone: field('phone'), segment: field('segment'), status: 'active', source: 'import' },
            $addToSet: { tags: { $each: field('tags').split('|').filter(Boolean) } } },
          { upsert: true },
        );
        if (result.upsertedCount) created += 1; else updated += 1;
      } catch (error) { errors.push({ row: index + 2, message: error.message }); }
    }
    await audit({ req, action: 'import', entity: 'email', entityLabel: 'Subscribers', meta: { created, updated, failed: errors.length } });
    res.json({ success: true, data: { created, updated, failed: errors.length, errors: errors.slice(0, 50) } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;
