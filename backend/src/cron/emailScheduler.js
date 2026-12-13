const cron = require('node-cron');
const EmailCampaign = require('../models/EmailCampaign');
const CampaignRecipient = require('../models/CampaignRecipient');
const EmailSubscriber = require('../models/EmailSubscriber');
const { sendMail } = require('../utils/emailSender');
const { decorateHtml, generateUnsubscribeToken } = require('../utils/emailTracking');

let task = null;
let running = false;

async function dispatchDue() {
  if (running) return;
  running = true;
  try {
    const due = await EmailCampaign.find({ status: 'scheduled', scheduledAt: { $lte: new Date() } }).limit(10).lean();
    if (!due.length) return;

    for (const campaign of due) {
      try {
        // Only send to reachable, subscribed contacts. Exclude unsubscribed,
        // bounced, complained, and any record where isUnsubscribed is true.
        const subscribers = await EmailSubscriber.find({
          status: { $nin: ['unsubscribed', 'bounced', 'complained'] },
          isUnsubscribed: { $ne: true },
        }).lean();
        const total = subscribers.length;

        const recipientOps = subscribers.map((s) => ({
          updateOne: {
            filter: { campaignId: campaign._id, subscriberId: s._id },
            update: { $setOnInsert: { campaignId: campaign._id, subscriberId: s._id, status: 'pending', error: '', messageId: '' } },
            upsert: true,
          },
        }));
        if (recipientOps.length) await CampaignRecipient.bulkWrite(recipientOps);

        await EmailCampaign.updateOne({ _id: campaign._id }, {
          $set: { status: 'sending', stats: { total, sent: 0, failed: 0, opened: 0, clicked: 0, unsubscribed: 0 } },
        });

        const BATCH = 20;
        const DELAY_MS = 700;
        let sent = 0; let failed = 0;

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
                if (recipient) { recipient.status = 'sent'; recipient.messageId = result.messageId || ''; await recipient.save(); }
              } else {
                failed += 1;
                if (recipient) { recipient.status = 'failed'; recipient.error = (result.error || result.reason || '').slice(0, 300); await recipient.save(); }
              }
            } catch (err) {
              failed += 1;
              try {
                const recipient = await CampaignRecipient.findOne({ campaignId: campaign._id, subscriberId: subscriber._id });
                if (recipient) { recipient.status = 'failed'; recipient.error = String(err && err.message ? err.message : 'UNKNOWN').slice(0, 300); await recipient.save(); }
              } catch { /* best effort */ }
            }
          }));
          if (i + BATCH < subscribers.length) await new Promise((r) => setTimeout(r, DELAY_MS));
        }

        await EmailCampaign.updateOne({ _id: campaign._id }, {
          $set: { status: 'sent', sentAt: new Date(), stats: { total, sent, failed, opened: 0, clicked: 0, unsubscribed: 0 } },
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
  if (task) return;
  // Every minute, check for scheduled campaigns due to send.
  task = cron.schedule('* * * * *', () => { void dispatchDue(); }, { scheduled: true, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone });
  task.start();
  // Also run once shortly after startup.
  setTimeout(() => { void dispatchDue(); }, 5000).unref?.();
}

function stop() {
  if (task) { task.stop(); task = null; }
}

module.exports = { start, stop, dispatchDue };
