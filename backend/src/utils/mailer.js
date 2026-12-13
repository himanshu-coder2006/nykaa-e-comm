const nodemailer = require('nodemailer');
const Setting = require('../models/Setting');

/**
 * Settings-driven mailer. NEVER throws: if SMTP is not configured, disabled
 * or unreachable the caller receives a structured skip/error payload.
 *
 * sendMail({ to, subject, html, text, from, replyTo })
 *   -> { delivered, skipped, reason?, messageId?, error? }
 *
 * `reason` is 'SMTP_NOT_CONFIGURED' | 'SMTP_DISABLED' | the transport error
 * message. `from` overrides the configured sender when supplied.
 */

const getSmtp = async () => {
  const value = await Setting.getApp();
  const smtp = value && value.smtp;
  if (!smtp || typeof smtp !== 'object') return null;
  return smtp;
};

const buildFrom = (smtp, override) => {
  if (override) return override;
  const address = smtp.from || smtp.user || '';
  const name = smtp.fromName || '';
  if (!address) return '';
  return name ? `${name} <${address}>` : address;
};

async function isMailConfigured() {
  try {
    const smtp = await getSmtp();
    return Boolean(smtp && smtp.enabled && smtp.host && smtp.port && (smtp.user || smtp.from));
  } catch (err) {
    return false;
  }
}

async function sendMail({ to, subject, html, text, from, replyTo } = {}) {
  if (!to || !subject || (!html && !text)) {
    return { delivered: false, skipped: true, reason: 'INVALID_MESSAGE', error: 'to, subject and html/text are required' };
  }
  try {
    const smtp = await getSmtp();
    if (!smtp || !smtp.host || !smtp.port) {
      return { delivered: false, skipped: true, reason: 'SMTP_NOT_CONFIGURED' };
    }
    if (!smtp.enabled) {
      return { delivered: false, skipped: true, reason: 'SMTP_DISABLED' };
    }

    const port = Number(smtp.port);
    const transport = nodemailer.createTransport({
      host: String(smtp.host),
      port,
      secure: smtp.secure === true || port === 465,
      auth: smtp.user ? { user: String(smtp.user), pass: String(smtp.pass || '') } : undefined,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 20000,
    });

    const info = await transport.sendMail({
      from: buildFrom(smtp, from),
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

module.exports = { sendMail, isMailConfigured };
