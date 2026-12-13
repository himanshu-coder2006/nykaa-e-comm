const EmailCampaign = require('../models/EmailCampaign');
const EmailSubscriber = require('../models/EmailSubscriber');
const { sendMail, isMailConfigured } = require('./mailer');
const { decorateHtml } = require('./emailTracking');

let timer = null;
let running = false;

async function dispatch() {
  if (running) return;
  running = true;
  try {
    const due = await EmailCampaign.find({ status: 'scheduled', scheduledAt: { $lte: new Date() } }).limit(20).lean();
    if (!due.length) return;
    const configured = await isMailConfigured();
    for (const campaign of due) {
      try {
        const lock = await EmailCampaign.updateOne(
          { _id: campaign._id, status: 'scheduled' },
          { $set: { status: 'sending' } },
        );
        if (!lock.modifiedCount) continue;

        const query = { status: 'active' };
        if (campaign.segment === 'specific') {
          query._id = { $in: campaign.subscriberIds || [] };
        } else if (campaign.segment === 'new-customers') {
          query.subscribedAt = { $gte: new Date(Date.now() - 30 * 86400000) };
        } else if (campaign.segment === 'high-value') {
          query.tags = { $in: ['vip', 'high-value'] };
        } else if (campaign.segment === 'abandoned-cart') {
          query.tags = { $in: ['abandoned-cart'] };
        } else if (campaign.segment === 'repeat-buyers') {
          query.tags = { $in: ['repeat-buyer', 'repeat-buyers'] };
        }
        const subscribers = campaign.segment === 'specific' && !campaign.subscriberIds?.length
          ? []
          : await EmailSubscriber.find(query).limit(5000).lean();
        const manualRecipients = (campaign.toEmails || []).map((email) => ({ email, manual: true }));
        const seen = new Set();
        const targets = [...subscribers, ...manualRecipients].filter((recipient) => {
          const email = String(recipient.email || '').trim().toLowerCase();
          if (!email || seen.has(email)) return false;
          seen.add(email);
          return true;
        });

        if (!targets.length) {
          await EmailCampaign.updateOne({ _id: campaign._id }, {
            $set: { status: 'failed', failedCount: 0, deliveredCount: 0, lastError: 'No recipients were selected.' },
          });
          continue;
        }
        if (!configured) {
          await EmailCampaign.updateOne({ _id: campaign._id }, {
            $set: {
              status: 'failed',
              failedCount: targets.length,
              deliveredCount: 0,
              lastError: 'SMTP is not configured. Configure SMTP in Settings to deliver email.',
            },
          });
          continue;
        }

        let delivered = 0;
        let failed = 0;
        let firstError = '';
        for (const recipient of targets) {
          const isSubscriber = !recipient.manual && recipient._id;
          const html = isSubscriber
            ? decorateHtml({ campaign, subscriber: recipient })
            : (campaign.html || '')
              .replace(/\{\{\s*name\s*\}\}/g, '')
              .replace(/\{\{\s*email\s*\}\}/g, recipient.email)
              .replace(/\{\{\s*unsubscribe_url\s*\}\}/g, '');
          const result = await sendMail({
            to: recipient.email,
            subject: campaign.subject,
            html,
            text: campaign.text || campaign.previewText || campaign.subject,
          });
          if (result.delivered) delivered += 1;
          else {
            failed += 1;
            if (!firstError) firstError = result.error || result.reason || 'Email delivery failed.';
          }
        }
        await EmailCampaign.updateOne({ _id: campaign._id }, {
          $set: {
            status: failed ? 'failed' : 'sent',
            sentAt: delivered ? new Date() : undefined,
            deliveredCount: delivered,
            failedCount: failed,
            lastError: firstError,
            stats: { total: targets.length, sent: delivered, failed, opened: 0, clicked: 0, unsubscribed: 0 },
          },
        });
      } catch (error) {
        await EmailCampaign.updateOne({ _id: campaign._id }, { $set: { status: 'failed', lastError: String(error.message).slice(0, 300) } });
      }
    }
  } finally {
    running = false;
  }
}

function start() {
  if (timer) return;
  timer = setInterval(() => { void dispatch(); }, 60 * 1000);
  timer.unref?.();
  setTimeout(() => { void dispatch(); }, 5000).unref?.();
}

module.exports = { start, dispatch };
