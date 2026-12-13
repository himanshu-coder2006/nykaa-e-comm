const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const NotificationTemplate = require('../models/NotificationTemplate');
const EmailSubscriber = require('../models/EmailSubscriber');
const EmailCampaign = require('../models/EmailCampaign');
const { sendMail, isMailConfigured } = require('../utils/mailer');
const { audit } = require('../utils/audit');

const safe = (value, max = 20000) => String(value ?? '').trim().slice(0, max);

/* --------------------------------------------- /admin/templates (mounted at /admin) */
const templates = express.Router();
templates.use(adminProtect);

templates.get('/', requirePermission('notifications.view'), async (req, res) => {
  try {
    const filter = {};
    if (req.query.kind) filter.kind = req.query.kind;
    const items = await NotificationTemplate.find(filter).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: items });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

templates.post('/', requirePermission('notifications.create'), async (req, res) => {
  try {
    const { name, kind, subject, body, isActive } = req.body;
    if (!safe(name, 120) || !['email', 'sms', 'whatsapp'].includes(kind)) {
      return res.status(400).json({ success: false, message: 'Name and a valid channel (email/sms/whatsapp) are required' });
    }
    const template = await NotificationTemplate.create({ name: safe(name, 120), kind, subject: safe(subject, 200), body: safe(body), isActive: isActive !== false });
    await audit({ req, action: 'create', entity: 'notifications', entityId: String(template._id), entityLabel: template.name });
    res.status(201).json({ success: true, data: template });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

templates.put('/:id', requirePermission('notifications.edit'), async (req, res) => {
  try {
    const { name, kind, subject, body, isActive } = req.body;
    const update = {};
    if (name !== undefined) update.name = safe(name, 120);
    if (kind !== undefined) {
      if (!['email', 'sms', 'whatsapp'].includes(kind)) return res.status(400).json({ success: false, message: 'Invalid channel' });
      update.kind = kind;
    }
    if (subject !== undefined) update.subject = safe(subject, 200);
    if (body !== undefined) update.body = safe(body);
    if (isActive !== undefined) update.isActive = Boolean(isActive);
    const template = await NotificationTemplate.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!template) return res.status(404).json({ success: false, message: 'Template not found' });
    await audit({ req, action: 'update', entity: 'notifications', entityId: String(template._id), entityLabel: template.name, changes: Object.keys(update).map((field) => ({ field })) });
    res.json({ success: true, data: template });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

templates.delete('/:id', requirePermission('notifications.delete'), async (req, res) => {
  try {
    const deleted = await NotificationTemplate.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Template not found' });
    await audit({ req, action: 'delete', entity: 'notifications', entityId: String(deleted._id), entityLabel: deleted.name });
    res.json({ success: true, message: 'Template deleted' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

/** Send a template to a segment. Every send is recorded in campaign history. */
templates.post('/:id/send', requirePermission('notifications.manage'), async (req, res) => {
  try {
    const template = await NotificationTemplate.findById(req.params.id);
    if (!template || !template.isActive) return res.status(404).json({ success: false, message: 'Active template not found' });
    const segment = req.body?.segment || 'all';
    const query = { status: 'active' };
    if (segment === 'high-value') query.tags = { $in: ['vip', 'high-value'] };
    if (segment === 'new-customers') query.subscribedAt = { $gte: new Date(Date.now() - 30 * 86400000) };
    const subscribers = await EmailSubscriber.find(query).limit(5000).lean();
    const configured = await isMailConfigured();
    let delivered = 0;
    if (template.kind === 'email') {
      for (const subscriber of subscribers) {
        if (configured && subscriber.email) {
          try { await sendMail({ to: subscriber.email, subject: template.subject || template.name, html: template.body, text: template.body.replace(/<[^>]+>/g, '') }); delivered += 1; } catch { /* count only successes */ }
        }
      }
    }
    const campaign = await EmailCampaign.create({
      name: `Notification: ${template.name}`, subject: template.subject || template.name,
      html: template.body, segment, status: 'sent', sentAt: new Date(),
      deliveredCount: template.kind === 'email' ? delivered : subscribers.length,
      templateId: template._id, createdBy: req.admin?.name || '',
    });
    await audit({ req, action: 'send', entity: 'notifications', entityId: String(template._id), entityLabel: template.name, meta: { segment, recipients: subscribers.length, channel: template.kind } });
    res.json({ success: true, data: campaign,
      message: template.kind === 'email'
        ? (configured ? `Sent to ${delivered} subscriber(s)` : 'SMTP is not configured — configure it in Settings to deliver notifications')
        : `${subscribers.length} recipient(s) queued for ${template.kind} (configure the provider in Settings to deliver)` });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

/* ------------------------------------------ /admin/notifications (history) */
const history = express.Router();
history.use(adminProtect);
history.get('/', requirePermission('notifications.view'), async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const pageNum = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(1, Number(limit) || 20));
    const filter = { name: { $regex: /^Notification:/ } };
    const [items, total] = await Promise.all([
      EmailCampaign.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean(),
      EmailCampaign.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.use('/templates', templates);
router.use('/notifications', history);
module.exports = router;
