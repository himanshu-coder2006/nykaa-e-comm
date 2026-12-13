const nodemailer = require('nodemailer');

/**
 * Provider-agnostic SMTP mailer driven by .env variables.
 *
 * Reads SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, MAIL_FROM_NAME,
 * MAIL_FROM_EMAIL from process.env — works with Brevo, Amazon SES,
 * Resend SMTP, Mailgun, Postmark, or any SMTP relay.
 *
 * sendMail({ to, subject, html, text, from, replyTo })
 *   -> { delivered, skipped, reason?, messageId?, error? }
 *
 * NEVER throws: transport failures return a structured payload.
 */

const FROM_EMAIL = process.env.MAIL_FROM_EMAIL || process.env.SMTP_USER || '';
const FROM_NAME = process.env.MAIL_FROM_NAME || 'Reflect Fashion';

let transport = null;
let transportError = null;

function buildTransport() {
  if (transport) return transport;
  const host = String(process.env.SMTP_HOST || '');
  const port = Number(process.env.SMTP_PORT || 587);
  if (!host) {
    transportError = 'SMTP_NOT_CONFIGURED';
    return null;
  }
  try {
    transport = nodemailer.createTransport({
      host,
      port,
      secure: port === 465 || process.env.SMTP_SECURE === 'true',
      auth: process.env.SMTP_USER ? { user: String(process.env.SMTP_USER), pass: String(process.env.SMTP_PASS || '') } : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });
  } catch (err) {
    transportError = err && err.message ? err.message : 'SMTP_ERROR';
  }
  return transport;
}

function isConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_PORT && FROM_EMAIL);
}

async function sendMail({ to, subject, html, text, from, replyTo } = {}) {
  if (!to || !subject || (!html && !text)) {
    return { delivered: false, skipped: true, reason: 'INVALID_MESSAGE', error: 'to, subject and html/text are required' };
  }
  if (!isConfigured()) {
    return { delivered: false, skipped: true, reason: 'SMTP_NOT_CONFIGURED', error: transportError || 'SMTP not configured in .env' };
  }
  try {
    const tr = buildTransport();
    if (!tr) {
      return { delivered: false, skipped: true, reason: 'SMTP_ERROR', error: transportError || 'Transport creation failed' };
    }
    const info = await tr.sendMail({
      from: from || (FROM_NAME ? `${FROM_NAME} <${FROM_EMAIL}>` : FROM_EMAIL),
      to,
      subject,
      html,
      text: text || undefined,
      replyTo: replyTo || undefined,
    });
    return { delivered: true, skipped: false, messageId: info.messageId || '' };
  } catch (err) {
    return {
      delivered: false,
      skipped: true,
      reason: err && err.message ? err.message : 'SMTP_ERROR',
      error: err && err.message ? err.message : 'SMTP_ERROR',
    };
  }
}

module.exports = { sendMail, isConfigured, buildTransport };
