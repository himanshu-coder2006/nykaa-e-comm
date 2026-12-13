const express = require('express');
const router = express.Router();
const EmailCampaign = require('../models/EmailCampaign');
const EmailSubscriber = require('../models/EmailSubscriber');

const PIXEL = Buffer.from(
  'R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7', 'base64',
); // 1x1 transparent GIF

async function bump(id, field) {
  if (!id || !id.includes(':')) return;
  const [campaignId, subscriberIdRaw] = id.split(':');
  const subscriberId = String(subscriberIdRaw).replace(/\.png$/, '');
  const statisticField = field === 'openedCount' ? 'opened' : 'clicked';
  try {
    await Promise.all([
      EmailCampaign.updateOne({ _id: campaignId }, { $inc: { [field]: 1, [`stats.${statisticField}`]: 1 } }),
      field === 'openedCount' && subscriberId && subscriberId !== 'test'
        ? EmailSubscriber.updateOne({ _id: subscriberId }, { $set: { lastOpenedAt: new Date() } })
        : Promise.resolve(),
      field === 'clickedCount' && subscriberId && subscriberId !== 'test'
        ? EmailSubscriber.updateOne({ _id: subscriberId }, { $set: { lastClickedAt: new Date() } })
        : Promise.resolve(),
    ]);
  } catch { /* tracking must never break image/redirect delivery */ }
}

/* Public endpoints — deliberately unauthenticated so email clients can call them. */
router.get('/track/open/:recipientId.png', async (req, res) => {
  res.setHeader('Content-Type', 'image/gif');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.status(200).end(PIXEL);
  void bump(req.params.recipientId, 'openedCount');
});

router.get('/track/click/:recipientId', async (req, res) => {
  const raw = String(req.query.u || '');
  // Only allow http(s) destinations — prevents open-redirect abuse.
  const safe = /^https?:\/\//i.test(raw) ? raw : '/';
  res.redirect(302, safe);
  void bump(req.params.recipientId, 'clickedCount');
});

router.get('/unsubscribe/:id', async (req, res) => {
  try {
    // The URL param is the unsubscribeToken, not a MongoDB _id. Look it up by token.
    const token = String(req.params.id || '').trim();
    const subscriber = await EmailSubscriber.findOne({ unsubscribeToken: token })
      || (/^[a-f\d]{24}$/i.test(token) ? await EmailSubscriber.findById(token) : null);
    if (subscriber) {
      subscriber.status = 'unsubscribed';
      subscriber.isUnsubscribed = true;
      subscriber.unsubscribedAt = new Date();
      subscriber.unsubscribeReason = 'Link in campaign';
      await subscriber.save();
      res.type('html').send(`<!doctype html><html><head><meta charset="utf-8"><title>Unsubscribed | Reflect Fashion</title></head>
        <body style="font-family:system-ui;background:#f1f1f1;color:#111111;display:grid;place-items:center;min-height:100vh;margin:0">
        <div style="background:#fff;border-radius:20px;padding:36px;max-width:420px;text-align:center;box-shadow:0 8px 24px rgba(17,17,17,.08)">
        <h1 style="font-size:22px;margin:0 0 10px">You're unsubscribed</h1>
        <p style="color:#6b6b6b;font-size:14px;line-height:1.6">You will no longer receive marketing emails from Reflect Fashion. You can resubscribe any time.</p>
        </div></body></html>`);
    } else {
      res.type('html').status(400).send('<h1>Invalid unsubscribe link</h1>');
    }
  } catch {
    res.type('html').status(400).send('<h1>Invalid unsubscribe link</h1>');
  }
});

module.exports = router;
