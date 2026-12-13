const crypto = require('crypto');

/**
 * Public URL used to build tracking / unsubscribe links.
 * Never derived from the request host — always from PUBLIC_API_URL.
 */
const publicApiUrl = () => (process.env.PUBLIC_API_URL || `http://localhost:${process.env.PORT || 5000}/api/v1`).replace(/\/$/, '');

const UNSUBSCRIBE_FOOTER = `
<hr style="border:none;border-top:1px solid #eee;margin:24px 0" />
<p style="font:12px/1.5 sans-serif;color:#6b6b6b;text-align:center">
  You received this email because you are subscribed to Reflect Fashion.
  <a href="{{unsubscribe_url}}" style="color:#111111;text-decoration:underline">Unsubscribe</a> |
  <a style="color:#111111;text-decoration:underline">View in browser</a>
</p>`;

function hasUnsubscribeLink(html) { return /unsubscribe/i.test(html ?? ''); }

function appendUnsubscribeFooter(html) {
  if (!html) return UNSUBSCRIBE_FOOTER.trim();
  return hasUnsubscribeLink(html) ? html : `${html.trim()}\n${UNSUBSCRIBE_FOOTER.trim()}`;
}

/** Replace {{name}}, {{email}}, {{unsubscribe_url}} per recipient. */
function personalize(html, subscriber, unsubscribeUrl) {
  if (!html) return '';
  return html
    .replace(/\{\{\s*name\s*\}\}/g, subscriber.name || '')
    .replace(/\{\{\s*email\s*\}\}/g, subscriber.email)
    .replace(/\{\{\s*unsubscribe_url\s*\}\}/g, unsubscribeUrl);
}

/**
 * Wrap every <a href="http(s)://..."> with the click tracking URL,
 * but never wrap the unsubscribe link.
 */
function wrapClickLinks(html, clickUrl) {
  if (!html) return html;
  return html.replace(
    /<a\s+[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi,
    (match, href, inner) => {
      // Never wrap the unsubscribe link.
      if (href.includes('/email/unsubscribe/')) return match;
      // Only wrap absolute http(s) links.
      if (/^https?:\/\//i.test(href)) {
        return `<a href="${clickUrl(href)}">${inner}</a>`;
      }
      return match;
    }
  );
}

/** Inject the 1x1 open-tracking pixel at the end of the HTML. */
function injectOpenPixel(html, openPixel) {
  if (!html) return html;
  return `${html.trim()}\n<img src="${openPixel}" width="1" height="1" alt="" style="display:none" />`;
}

/**
 * Build fully decorated HTML for a single recipient:
 *  - personalize placeholders
 *  - wrap click links (skip unsubscribe)
 *  - append unsubscribe footer if none present
 *  - inject open-tracking pixel
 */
function decorateHtml({ campaign, subscriber }) {
  const origin = publicApiUrl();
  const recipientId = `${campaign._id}:${subscriber._id}`;
  const encodedRecipientId = encodeURIComponent(recipientId);
  const openPixel = `${origin}/email/track/open/${encodedRecipientId}.png`;
  const clickUrl = (url) => `${origin}/email/track/click/${encodedRecipientId}?u=${encodeURIComponent(url)}`;
  const unsubUrl = `${origin}/email/unsubscribe/${encodeURIComponent(subscriber.unsubscribeToken || subscriber._id)}`;

  let html = personalize(campaign.html, subscriber, unsubUrl);
  html = wrapClickLinks(html, clickUrl);
  html = appendUnsubscribeFooter(html);
  html = injectOpenPixel(html, openPixel);
  return html;
}

/** Build the public unsubscribe URL for a subscriber. */
function unsubscribeUrl(subscriber) {
  const origin = publicApiUrl();
  return `${origin}/email/unsubscribe/${encodeURIComponent(subscriber.unsubscribeToken || subscriber._id)}`;
}

/** Generate a random unsubscribe token. */
function generateUnsubscribeToken() {
  return crypto.randomBytes(24).toString('hex');
}

module.exports = {
  publicApiUrl,
  decorateHtml,
  unsubscribeUrl,
  generateUnsubscribeToken,
  personalize,
  wrapClickLinks,
  appendUnsubscribeFooter,
  injectOpenPixel,
};
