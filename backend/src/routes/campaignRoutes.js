const express = require('express');
const router = express.Router();
const { adminProtect } = require('../middleware/adminAuth');
const { requirePermission } = require('../middleware/rbac');
const EmailCampaign = require('../models/EmailCampaign');
const EmailSubscriber = require('../models/EmailSubscriber');
const { sendMail, isMailConfigured } = require('../utils/mailer');
const { decorateHtml } = require('../utils/emailTracking');

router.use(adminProtect);

const clean = (value, max = 20000) => String(value ?? '').trim().slice(0, max);
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function parseToEmails(value) {
  if (value === undefined) return { emails: [], error: null };
  if (!Array.isArray(value)) return { emails: [], error: 'Recipients must be a list of email addresses' };
  if (value.length > 1000) return { emails: [], error: 'A campaign can include up to 1000 manual recipients' };

  const emails = [...new Set(value.map((item) => clean(item, 200).toLowerCase()).filter(Boolean))];
  const invalid = emails.find((email) => !EMAIL_PATTERN.test(email));
  if (invalid) return { emails: [], error: `Invalid recipient email: ${invalid}` };
  return { emails, error: null };
}

async function recipients(campaign) {
  let subscriberList = [];
  if (campaign.segment === 'specific') {
    if (campaign.subscriberIds?.length) {
      subscriberList = await EmailSubscriber.find({ _id: { $in: campaign.subscriberIds }, status: 'active' }).lean();
    }
  } else {
    const now = new Date();
    const thirtyDays = new Date(now.getTime() - 30 * 86400000);
    const query = { status: 'active' };
    if (campaign.segment === 'new-customers') query.subscribedAt = { $gte: thirtyDays };
    if (campaign.segment === 'high-value') query.tags = { $in: ['vip', 'high-value'] };
    if (campaign.segment === 'abandoned-cart') query.tags = { $in: ['abandoned-cart'] };
    if (campaign.segment === 'repeat-buyers') query.tags = { $in: ['repeat-buyer', 'repeat-buyers'] };
    subscriberList = await EmailSubscriber.find(query).limit(5000).lean();
  }

  const manualList = (campaign.toEmails || []).map((email, index) => ({
    email,
    _id: `manual-${index}`,
    manual: true,
  }));
  const seen = new Set();
  return [...subscriberList, ...manualList].filter((recipient) => {
    const email = String(recipient.email || '').trim().toLowerCase();
    if (!email || seen.has(email)) return false;
    seen.add(email);
    return true;
  });
}

function decorate(html, campaign, subscriber) {
  const isSubscriber = Boolean(subscriber?._id && !subscriber.manual && subscriber._id !== 'test');
  if (isSubscriber) return decorateHtml({ campaign: { _id: campaign._id, html }, subscriber });
  return html
    .replace(/\{\{\s*name\s*\}\}/g, '')
    .replace(/\{\{\s*email\s*\}\}/g, subscriber?.email || '')
    .replace(/\{\{\s*unsubscribe_url\s*\}\}/g, '');
}

router.get('/', requirePermission('email.view'), async (req, res) => {
  try {
    const { q = '', status = '', page = 1, limit = 20 } = req.query;
    const filter = {};
    if (q) filter.$or = [{ name: { $regex: q, $options: 'i' } }, { subject: { $regex: q, $options: 'i' } }];
    if (status) filter.status = status;
    const pageNum = Math.max(1, Number(page) || 1);
    const size = Math.min(100, Math.max(1, Number(limit) || 20));
    const [items, total] = await Promise.all([
      EmailCampaign.find(filter).sort({ createdAt: -1 }).skip((pageNum - 1) * size).limit(size).lean(),
      EmailCampaign.countDocuments(filter),
    ]);
    res.json({ success: true, data: items, pagination: { page: pageNum, limit: size, total, pages: Math.ceil(total / size) } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/', requirePermission('email.create'), async (req, res) => {
  try {
    const { name, subject, previewText, html, text, layout, segment, subscriberIds, sendMode, scheduledAt, templateId } = req.body;
    if (!clean(name, 120) || !clean(subject, 200)) return res.status(400).json({ success: false, message: 'Name and subject are required' });
    const parsedRecipients = parseToEmails(req.body.toEmails);
    if (parsedRecipients.error) return res.status(400).json({ success: false, message: parsedRecipients.error });
    const campaign = await EmailCampaign.create({
      name: clean(name, 120), subject: clean(subject, 200), previewText: clean(previewText, 200),
      html: clean(html, 500000), text: clean(text, 50000), layout: layout === 'blank' ? 'blank' : 'branded',
      segment: segment || 'all', subscriberIds: subscriberIds || [], sendMode: sendMode === 'scheduled' ? 'scheduled' : 'immediate',
      toEmails: parsedRecipients.emails,
      scheduledAt: scheduledAt ? new Date(scheduledAt) : undefined, templateId: templateId || undefined,
      status: sendMode === 'scheduled' && scheduledAt ? 'scheduled' : 'draft',
      createdBy: req.admin?.name || '',
    });
    res.status(201).json({ success: true, data: campaign });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/:id', requirePermission('email.view'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id).lean();
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.put('/:id', requirePermission('email.edit'), async (req, res) => {
  try {
    const allowed = ['name', 'subject', 'previewText', 'html', 'text', 'layout', 'segment', 'subscriberIds', 'sendMode', 'scheduledAt', 'templateId', 'status'];
    const update = {};
    allowed.forEach((key) => { if (req.body[key] !== undefined) update[key] = req.body[key]; });
    if (update.name !== undefined) update.name = clean(update.name, 120);
    if (update.subject !== undefined) update.subject = clean(update.subject, 200);
    if (update.previewText !== undefined) update.previewText = clean(update.previewText, 200);
    if (update.html !== undefined) update.html = clean(update.html, 500000);
    if (update.text !== undefined) update.text = clean(update.text, 50000);
    if (req.body.toEmails !== undefined) {
      const parsedRecipients = parseToEmails(req.body.toEmails);
      if (parsedRecipients.error) return res.status(400).json({ success: false, message: parsedRecipients.error });
      update.toEmails = parsedRecipients.emails;
    }
    const campaign = await EmailCampaign.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: true });
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, data: campaign });
  } catch (error) { res.status(400).json({ success: false, message: error.message }); }
});

router.delete('/:id', requirePermission('email.delete'), async (req, res) => {
  try {
    const deleted = await EmailCampaign.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ success: false, message: 'Campaign not found' });
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

async function deliver(campaign, toTest) {
  const configured = await isMailConfigured();
  const list = toTest ? toTest : await recipients(campaign);
  let delivered = 0;
  let failed = 0;
  if (!configured) return { delivered, failed: list.length, configured, count: list.length };
  let firstError = '';
  for (const subscriber of list) {
    if (!subscriber.email) {
      failed += 1;
      if (!firstError) firstError = 'Recipient email is missing.';
      continue;
    }
    try {
      const result = await sendMail({
        to: subscriber.email, subject: campaign.subject,
        html: decorate(campaign.html || `<p>${campaign.subject}</p>`, campaign, subscriber),
        text: campaign.text || campaign.previewText || campaign.subject,
      });
      if (!result.delivered) {
        failed += 1;
        if (!firstError) firstError = result.error || result.reason || 'Email delivery failed.';
        continue;
      }
      delivered += 1;
    } catch (error) {
      failed += 1;
      if (!firstError) firstError = error instanceof Error ? error.message : 'Email delivery failed.';
    }
  }
  return { delivered, failed, configured, count: list.length, error: firstError };
}

router.post('/:id/send', requirePermission('email.manage'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (campaign.status === 'sent') return res.status(400).json({ success: false, message: 'Campaign was already sent' });
    if (campaign.status === 'sending') return res.status(409).json({ success: false, message: 'Campaign is already being sent' });
    if (campaign.status === 'failed' && campaign.deliveredCount > 0) {
      return res.status(409).json({ success: false, message: 'Some recipients already received this campaign. Create a separate campaign for failed recipients to avoid duplicate emails.' });
    }
    const targetCount = (await recipients(campaign)).length;
    if (!targetCount) return res.status(400).json({ success: false, message: 'Add at least one recipient or select subscribers before sending' });
    const lockedCampaign = await EmailCampaign.findOneAndUpdate(
      { _id: campaign._id, status: { $nin: ['sent', 'sending'] } },
      { $set: { status: 'sending' } },
      { new: true },
    );
    if (!lockedCampaign) return res.status(409).json({ success: false, message: 'Campaign is already being sent or has already been sent' });
    let result;
    try {
      result = await deliver(lockedCampaign, false);
    } catch (error) {
      lockedCampaign.status = 'failed';
      lockedCampaign.lastError = error instanceof Error ? error.message.slice(0, 300) : 'Email delivery failed.';
      await lockedCampaign.save();
      throw error;
    }
    lockedCampaign.status = result.failed ? 'failed' : 'sent';
    lockedCampaign.sentAt = result.delivered ? new Date() : undefined;
    lockedCampaign.deliveredCount = result.delivered;
    lockedCampaign.failedCount = result.failed;
    lockedCampaign.lastError = !result.configured
      ? 'SMTP is not configured. Configure SMTP in Settings to deliver email.'
      : result.failed
        ? `${result.failed} recipient(s) could not be delivered. ${result.error}`
        : '';
    lockedCampaign.stats = { ...(lockedCampaign.stats?.toObject?.() || lockedCampaign.stats || {}), total: result.count, sent: result.delivered, failed: result.failed };
    await lockedCampaign.save();
    if (!result.configured) {
      return res.status(503).json({ success: false, data: lockedCampaign, message: lockedCampaign.lastError });
    }
    if (result.failed) {
      return res.status(502).json({ success: false, data: lockedCampaign, message: `Delivered to ${result.delivered}; failed for ${result.failed} recipient(s). ${result.error}` });
    }
    res.json({ success: true, data: lockedCampaign, message: `Delivered to ${result.delivered} recipient(s)` });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/:id/test', requirePermission('email.manage'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id);
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    const email = clean(req.body?.email, 200);
    if (!email || !EMAIL_PATTERN.test(email)) return res.status(400).json({ success: false, message: 'A valid test email address is required' });
    const result = await deliver(campaign, [{ email, _id: 'test', manual: true }]);
    if (!result.configured) return res.status(503).json({ success: false, message: 'SMTP is not configured. Configure it in Settings → Email / SMTP before sending.' });
    if (!result.delivered) return res.status(502).json({ success: false, message: `Test email could not be delivered to ${email}. ${result.error}` });
    res.json({ success: true, data: { delivered: result.delivered, configured: result.configured }, message: `Test email sent to ${email}` });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.post('/:id/schedule', requirePermission('email.manage'), async (req, res) => {
  try {
    const sendAt = req.body?.sendAt ? new Date(req.body.sendAt) : null;
    if (!sendAt || Number.isNaN(sendAt.getTime()) || sendAt <= new Date()) {
      return res.status(400).json({ success: false, message: 'Choose a future date and time' });
    }
    const existing = await EmailCampaign.findById(req.params.id);
    if (!existing) return res.status(404).json({ success: false, message: 'Campaign not found' });
    if (existing.status === 'sent' || existing.status === 'sending') {
      return res.status(409).json({ success: false, message: 'A sent or currently sending campaign cannot be scheduled again' });
    }
    if (existing.status === 'failed' && existing.deliveredCount > 0) {
      return res.status(409).json({ success: false, message: 'Some recipients already received this campaign. Create a separate campaign to avoid duplicate emails.' });
    }
    existing.scheduledAt = sendAt;
    existing.sendMode = 'scheduled';
    existing.status = 'scheduled';
    existing.sentAt = undefined;
    const campaign = await existing.save();
    res.json({ success: true, data: campaign, message: 'Campaign scheduled. The scheduler sends it at the chosen time.' });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

router.get('/:id/stats', requirePermission('email.view'), async (req, res) => {
  try {
    const campaign = await EmailCampaign.findById(req.params.id).lean();
    if (!campaign) return res.status(404).json({ success: false, message: 'Campaign not found' });
    const delivered = campaign.deliveredCount || 0;
    const opened = campaign.openedCount || campaign.stats?.opened || 0;
    const clicked = campaign.clickedCount || campaign.stats?.clicked || 0;
    res.json({ success: true, data: {
      id: campaign._id, name: campaign.name, subject: campaign.subject, status: campaign.status,
      total: campaign.stats?.total || delivered + (campaign.failedCount || 0),
      sent: delivered, delivered, opened, clicked,
      unsubscribed: campaign.stats?.unsubscribed || 0,
      openRate: delivered ? +((opened / delivered) * 100).toFixed(1) : 0,
      clickRate: delivered ? +((clicked / delivered) * 100).toFixed(1) : 0,
      failed: campaign.failedCount || 0, lastError: campaign.lastError || '',
      sentAt: campaign.sentAt, scheduledAt: campaign.scheduledAt,
    } });
  } catch (error) { res.status(500).json({ success: false, message: error.message }); }
});

module.exports = router;
