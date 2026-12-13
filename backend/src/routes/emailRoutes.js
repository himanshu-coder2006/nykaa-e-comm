const express = require('express');
const router = express.Router();
const multer = require('multer');
const { stringify } = require('csv-stringify/sync');
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const { audit } = require('../utils/audit');
const EmailSubscriber = require('../models/EmailSubscriber');
const EmailCampaign = require('../models/EmailCampaign');
const CampaignRecipient = require('../models/CampaignRecipient');
const { sendMail, isConfigured } = require('../utils/emailSender');
const { decorateHtml, unsubscribeUrl, generateUnsubscribeToken } = require('../utils/emailTracking');
const User = require('../models/User');
const Order = require('../models/Order');

router.use(adminProtect);

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const clean = (v, max = 200) => String(v ?? '').trim().slice(0, max);
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
const pageInfo = (req) => ({
  page: Math.max(1, Number(req.query.page) || 1),
  limit: Math.min(100, Math.max(1, Number(req.query.limit) || 20)),
});

const escapeRegExp = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Background batch sender: never blocks the HTTP request. */
async function sendCampaignInBackground(campaignId) {
  let campaign;
  try {
    campaign = await EmailCampaign.findById(campaignId);
    if (!campaign) return;

    // Only send to reachable, subscribed contacts. Exclude unsubscribed,
    // bounced, complained, and any record where isUnsubscribed is true.
    const subscribers = await EmailSubscriber.find({
      status: { $nin: ['unsubscribed', 'bounced', 'complained'] },
      isUnsubscribed: { $ne: true },
    }).lean();
    const total = subscribers.length;

    // Initialize recipient rows.
    const recipientOps = subscribers.map((s) => ({
      updateOne: {
        filter: { campaignId: campaign._id, subscriberId: s._id },
        update: {
          $setOnInsert: {
            campaignId: campaign._id,
            subscriberId: s._id,
            status: 'pending',
            error: '',
            messageId: '',
          },
        },
        upsert: true,
      },
    }));
    if (recipientOps.length) await CampaignRecipient.bulkWrite(recipientOps);

    campaign.status = 'sending';
    campaign.stats = { total, sent: 0, failed: 0, opened: 0, clicked: 0, unsubscribed: 0 };
    await campaign.save();

    const BATCH = 20;
    const DELAY_MS = 700;
    let sent = 0;
    let failed = 0;

    for (let i = 0; i < subscribers.length; i += BATCH) {
      const batch = subscribers.slice(i, i + BATCH);
      await Promise.all(batch.map(async (subscriber) => {
        try {
          // Generate a token on the fly if this subscriber has none.
          let token = subscriber.unsubscribeToken;
          if (!token) {
            token = generateUnsubscribeToken();
            await EmailSubscriber.updateOne(
              { _id: subscriber._id },
              { $set: { unsubscribeToken: token } },
            );
          }
          const html = decorateHtml({ campaign, subscriber: { ...subscriber, unsubscribeToken: token } });
          const result = await sendMail({
            to: subscriber.email,
            subject: campaign.subject,
            html,
            text: campaign.text || campaign.previewText || campaign.subject,
          });

          const recipient = await CampaignRecipient.findOne({ campaignId: campaign._id, subscriberId: subscriber._id });
          if (result.delivered) {
            sent += 1;
            if (recipient) {
              recipient.status = 'sent';
              recipient.messageId = result.messageId || '';
              await recipient.save();
            }
          } else {
            failed += 1;
            if (recipient) {
              recipient.status = 'failed';
              recipient.error = result.error || result.reason || '';
              await recipient.save();
            }
          }
        } catch (err) {
          failed += 1;
          try {
            const recipient = await CampaignRecipient.findOne({ campaignId: campaign._id, subscriberId: subscriber._id });
            if (recipient) {
              recipient.status = 'failed';
              recipient.error = String(err && err.message ? err.message : 'UNKNOWN').slice(0, 300);
              await recipient.save();
            }
          } catch { /* best effort */ }
        }
      }));

      // Small delay between batches to avoid overwhelming the SMTP relay.
      if (i + BATCH < subscribers.length) {
        await new Promise((resolve) => setTimeout(resolve, DELAY_MS));
      }
    }

    campaign.status = 'sent';
    campaign.sentAt = new Date();
    campaign.stats = { total, sent, failed, opened: 0, clicked: 0, unsubscribed: 0 };
    await campaign.save();
  } catch (err) {
    try {
      if (campaign) {
        campaign.status = 'failed';
        campaign.lastError = String(err && err.message ? err.message : 'UNKNOWN').slice(0, 300);
        await campaign.save();
      }
    } catch { /* best effort */ }
  }
}

/* ------------------------------------------------------------------ */
/* Subscribers                                                        */
/* ------------------------------------------------------------------ */

// GET /api/v1/admin/email/subscribers  — list with search, pagination, status filter
router.get('/subscribers', requirePermission('email.view'), async (req, res) => {
  try {
    const search = String(req.query.search || req.query.q || '').trim();
    const status = req.query.status;
    const filter = {};
    if (status) filter.status = status;
    if (search) {
      const escaped = escapeRegExp(search);
      filter.$or = [
        { email: { $regex: escaped, $options: 'i' } },
        { name: { $regex: escaped, $options: 'i' } },
      ];
    }
    const { page: pageNum, limit: size } = pageInfo({ query: { page: req.query.page, limit: req.query.limit } });
    const [items, total, active] = await Promise.all([
      EmailSubscriber.find(filter).sort({ subscribedAt: -1 }).skip((pageNum - 1) * size).limit(size).lean(),
      EmailSubscriber.countDocuments(filter),
      EmailSubscriber.countDocuments({ status: 'active' }),
    ]);
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) }, summary: { active } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST /api/v1/admin/email/subscribers  — add single subscriber
router.post('/subscribers', requirePermission('email.create'), async (req, res) => {
  try {
    const { email, name, phone, tags, segment, source } = req.body;
    if (!emailOk(email)) return res.status(400).json({ success: false, message: 'A valid email address is required' });
    const subscriber = await EmailSubscriber.create({
      email: clean(email, 200).toLowerCase(),
      name: clean(name, 120),
      phone: clean(phone, 30),
      tags: Array.isArray(tags) ? tags.map((t) => clean(t, 40)) : [],
      segment: clean(segment, 60),
      source: source || 'admin',
      status: 'active',
    });
    await audit({ req, action: 'create', entity: 'email', entityId: String(subscriber._id), entityLabel: subscriber.email });
    res.status(201).json({ success: true, data: subscriber });
  } catch (error) {
    if (error?.code === 11000) return res.status(409).json({ success: false, message: 'That subscriber already exists' });
    res.status(500).json({ success: false, message: error.message });
  }
});

// DELETE /api/v1/admin/email/subscribers/:id
router.delete('/subscribers/:id', requirePermission('email.delete'), async (req, res) => {
  try {
    const deleted = await EmailSubscriber.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Subscriber not found' });
    await CampaignRecipient.deleteMany({ subscriberId: deleted._id });
    await audit({ req, action: 'delete', entity: 'email', entityId: req.params.id, entityLabel: deleted.email });
    res.json({ success: true, message: 'Subscriber deleted' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// GET /api/v1/admin/email/subscribers/export.csv
router.get('/subscribers/export.csv', requirePermission('email.export'), async (req, res) => {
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

// POST /api/v1/admin/email/subscribers/import.csv
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 3 * 1024 * 1024 } });
router.post('/subscribers/import.csv', requirePermission('email.create'), upload.single('file'), async (req, res) => {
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
          {
            $set: { name: field('name'), phone: field('phone'), segment: field('segment'), status: 'active', source: 'import' },
            $addToSet: { tags: { $each: field('tags').split('|').filter(Boolean) } },
          },
          { upsert: true },
        );
        if (result.upsertedCount) created += 1; else updated += 1;
      } catch (error) { errors.push({ row: index + 2, message: error.message }); }
    }
    await audit({ req, action: 'import', entity: 'email', entityLabel: 'Subscribers', meta: { created, updated, failed: errors.length } });
    res.json({ success: true, data: { created, updated, failed: errors.length, errors: errors.slice(0, 50) } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST /api/v1/admin/email/subscribers/sync — pull existing users + order customers
router.post('/subscribers/sync', requirePermission('email.create'), async (req, res) => {
  try {
    let synced = 0;
    // Registered users who are not already subscribers.
    const users = await User.find({}, 'name email').lean();
    for (const u of users) {
      if (!u.email || !emailOk(u.email)) continue;
      const result = await EmailSubscriber.updateOne(
        { email: u.email.toLowerCase() },
        { $setOnInsert: { email: u.email.toLowerCase(), name: u.name || '', source: 'signup', status: 'active' } },
        { upsert: true },
      );
      if (result.upsertedCount) synced += 1;
    }
    // Customers from completed orders.
    const orders = await Order.find({}, 'user email').lean();
    const seen = new Set(users.map((u) => u.email));
    for (const o of orders) {
      const email = (o.email || '').toLowerCase();
      if (!email || !emailOk(email) || seen.has(email)) continue;
      seen.add(email);
      const result = await EmailSubscriber.updateOne(
        { email },
        { $setOnInsert: { email, name: '', source: 'order', status: 'active' } },
        { upsert: true },
      );
      if (result.upsertedCount) synced += 1;
    }
    await audit({ req, action: 'create', entity: 'email', entityLabel: 'Subscribers sync', meta: { synced } });
    res.json({ success: true, data: { synced } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

/* ------------------------------------------------------------------ */
/* Campaigns                                                          */
/* ------------------------------------------------------------------ */

// GET /api/v1/admin/email/campaigns — list history
router.get('/campaigns', requirePermission('email.view'), async (req, res) => {
  try {
    const { q = '', status = '', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (q) filter.$or = [{ name: { $regex: q, $options: 'i' } }, { subject: { $regex: q, $options: 'i' } }];
    const { page: pageNum, limit: size } = pageInfo({ query: { page, limit } });
    const [items, total] = await Promise.all([
      EmailCampaign.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean(),
      EmailCampaign.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST /api/v1/admin/email/campaigns — create or update draft
router.post('/campaigns', requirePermission('email.create'), async (req, res) => {
  try {
    const { name, subject, previewText, html, designJson, text, layout, segment, subscriberIds, sendMode, scheduledAt } = req.body;
    if (!clean(name, 120) || !clean(subject, 200)) return res.status(400).json({ success: false, message: 'Name and subject are required' });
    const mode = sendMode === 'scheduled' ? 'scheduled' : 'immediate';
    const campaign = await EmailCampaign.create({
      name: clean(name, 120),
      subject: clean(subject, 200),
      previewText: clean(previewText, 300),
      html: clean(html, 500000),
      designJson: designJson || {},
      text: clean(text, 50000),
      layout: layout === 'blank' ? 'blank' : 'branded',
      segment: segment || 'all',
      subscriberIds: Array.isArray(subscriberIds) ? subscriberIds : [],
      sendMode: mode,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined,
      status: mode === 'scheduled' && scheduledAt ? 'scheduled' : 'draft',
      createdBy: req.admin?.name || '',
    });
    res.status(201).json({ success: true, data: campaign });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// GET /api/v1/admin/email/campaigns/:id — get one
router.get('/campaigns/:id', requirePermission('email.view'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id).lean();
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// PUT /api/v1/admin/email/campaigns/:id — update draft
router.put('/campaigns/:id', requirePermission('email.edit'), async (req, res) => {
  try {
    const allowed = ['name', 'subject', 'previewText', 'html', 'designJson', 'text', 'layout', 'segment', 'subscriberIds', 'sendMode', 'scheduledAt', 'status'];
    const update = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) update[key] = req.body[key]; });
    if (update.name !== undefined) update.name = clean(update.name, 120);
    if (update.subject !== undefined) update.subject = clean(update.subject, 200);
    if (update.previewText !== undefined) update.previewText = clean(update.previewText, 300);
    if (update.html !== undefined) update.html = clean(update.html, 500000);
    if (update.text !== undefined) update.text = clean(update.text, 50000);
    const campaign = await EmailCampaign.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
});

// DELETE /api/v1/admin/email/campaigns/:id — delete draft
router.delete('/campaigns/:id', requirePermission('email.delete'), async (req, res) => {
  try {
    const deleted = await EmailCampaign.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Campaign not found' });
    await CampaignRecipient.deleteMany({ campaignId: deleted._id });
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST /api/v1/admin/email/campaigns/:id/test — send test email
router.post('/campaigns/:id/test', requirePermission('email.manage'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    const email = clean(req.body?.email, 200);
    if (!email || !emailOk(email)) return res.status(400).json({ success: false, message: 'A valid test email address is required' });

    const fakeSubscriber = { email, name: 'Test Recipient', _id: 'test' };
    const html = decorateHtml({ campaign, subscriber: fakeSubscriber });

    const result = await sendMail({
      to: email,
      subject: `[TEST] ${campaign.subject}`,
      html: finalHtml,
      text: campaign.text || campaign.previewText || campaign.subject,
    });

    res.json({
      success: true,
      data: { delivered: result.delivered, configured: result.configured !== false, messageId: result.messageId || '' },
      message: result.delivered ? `Test email sent to ${email}` : (result.reason || 'Test email could not be delivered'),
    });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST /api/v1/admin/email/campaigns/:id/send — send now (background batches)
router.post('/campaigns/:id/send', requirePermission('email.manage'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status === 'sent') return res.status(400).json({ success: false, message: 'Campaign was already sent' });
    if (campaign.status === 'sending') return res.status(400).json({ success: false, message: 'Campaign is already being sent' });

    // Fire and forget — HTTP returns immediately, sending continues in background.
    void sendCampaignInBackground(campaign._id);

    res.json({ success: true, message: 'Campaign sending started in the background. You can check progress in Campaign history.' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// POST /api/v1/admin/email/campaigns/:id/schedule
router.post('/campaigns/:id/schedule', requirePermission('email.manage'), async (req, res) => {
  try {
    const sendAt = req.body?.sendAt ? new Date(req.body.sendAt) : null;
    if (!sendAt || Number.isNaN(sendAt.getTime()) || sendAt <= new Date()) {
      return res.status(400).json({ success: false, message: 'Choose a future date and time' });
    }
    const campaign = await EmailCampaign.findByIdAndUpdate(req.params.id,
      { scheduledAt: sendAt, sendMode: 'scheduled', status: 'scheduled' }, { new: true });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign, message: 'Campaign scheduled. The scheduler sends it at the chosen time.' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// GET /api/v1/admin/email/campaigns/:id/stats
router.get('/campaigns/:id/stats', requirePermission('email.view'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id).lean();
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    const st = campaign.stats || {};
    const delivered = st.sent || 0;
    res.json({ success: true, data: {
      id: campaign._id, name: campaign.name, subject: campaign.subject, status: campaign.status,
      sent: campaign.sentAt, scheduledAt: campaign.scheduledAt,
      total: st.total || 0, sent: delivered, failed: st.failed || 0,
      opened: st.opened || 0, clicked: st.clicked || 0, unsubscribed: st.unsubscribed || 0,
      openRate: delivered ? +(((st.opened || 0) / delivered) * 100).toFixed(1) : 0,
      clickRate: delivered ? +(((st.clicked || 0) / delivered) * 100).toFixed(1) : 0,
      lastError: campaign.lastError || '',
    } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

// GET /api/v1/admin/email/smtp-status — check if SMTP is configured
router.get('/smtp-status', requirePermission('email.view'), async (req, res) => {
  res.json({ success: true, data: { configured: isConfigured() } });
});

module.exports = router;
