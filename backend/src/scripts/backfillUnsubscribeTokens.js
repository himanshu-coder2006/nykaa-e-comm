const mongoose = require('mongoose');
const crypto = require('crypto');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });
require('dotenv').config();
const connectDB = require('../config/db');
const EmailSubscriber = require('../models/EmailSubscriber');

async function backfill() {
  await connectDB();
  const missing = await EmailSubscriber.find({
    $or: [{ unsubscribeToken: { $exists: false } }, { unsubscribeToken: '' }, { unsubscribeToken: null }],
  });
  console.log(`Found ${missing.length} subscribers without an unsubscribe token.`);

  let updated = 0;
  for (const sub of missing) {
    sub.unsubscribeToken = crypto.randomBytes(24).toString('hex');
    await sub.save();
    updated += 1;
  }
  console.log(`Backfilled ${updated} subscribers with unsubscribe tokens.`);

  // Verify status/isUnsubscribed consistency for all records.
  const all = await EmailSubscriber.find({});
  let fixed = 0;
  for (const sub of all) {
    const shouldBeUnsubscribed = sub.status !== 'active';
    if (sub.isUnsubscribed !== shouldBeUnsubscribed) {
      sub.isUnsubscribed = shouldBeUnsubscribed;
      if (sub.status === 'unsubscribed' && !sub.unsubscribedAt) {
        sub.unsubscribedAt = new Date();
      }
      await sub.save();
      fixed += 1;
    }
  }
  console.log(`Synced isUnsubscribed flag on ${fixed} records.`);

  await mongoose.connection.close();
  console.log('Done. Database connection closed.');
}

backfill().catch((err) => {
  console.error('Backfill failed:', err);
  process.exit(1);
});
