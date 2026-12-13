const crypto = require('crypto');

/**
 * RFC-6238 TOTP built on `node:crypto` (no external dependency).
 *
 *   generateSecret()            -> base32 secret (20 random bytes)
 *   totp(secret, { timestamp })  -> 6-digit code (SHA1, 30s, 6 digits)
 *   verifyTotp(secret, code, { window }) -> boolean (±window steps)
 *   otpauthUrl({ email, secret, issuer }) -> otpauth:// URL for QR apps
 *   manualKey(secret)            -> 'ABCD EFGH IJKL ...' grouped in 4s
 *
 * Everything is exported as plain CommonJS functions; the auth controller
 * handles persistence/hashing of secrets and backup codes.
 */

const BASE32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
const DIGITS = 6;
const STEP = 30;

const base32Encode = (buffer) => {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of buffer) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32[(value << (5 - bits)) & 31];
  return output;
};

const base32Decode = (input) => {
  const clean = String(input || '').replace(/=+$/g, '').replace(/\s+/g, '').toUpperCase();
  const bytes = [];
  let bits = 0;
  let value = 0;
  for (const ch of clean) {
    const idx = BASE32.indexOf(ch);
    if (idx === -1) throw new Error('Invalid base32 character');
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
};

/** Cryptographically random base32 secret (20 bytes -> 32 chars). */
const generateSecret = () => base32Encode(crypto.randomBytes(20));

const hotp = (secret, counter) => {
  const buf = Buffer.alloc(8);
  buf.writeBigUInt64BE(BigInt(counter));
  const hmac = crypto.createHmac('sha1', base32Decode(secret)).update(buf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const bin =
    ((hmac[offset] & 0x7f) << 24) |
    (hmac[offset + 1] << 16) |
    (hmac[offset + 2] << 8) |
    hmac[offset + 3];
  return String(bin % 10 ** DIGITS).padStart(DIGITS, '0');
};

const counterFor = (timestamp = Date.now(), step = STEP) => Math.floor(timestamp / 1000 / step);

/** Generate the current time-based code. */
const totp = (secret, { timestamp = Date.now(), step = STEP } = {}) =>
  hotp(secret, counterFor(timestamp, step));

/**
 * Verify a code allowing ±`window` time steps (covers clock drift and a
 * code typed at the edge of a period).
 */
const verifyTotp = (secret, code, { window = 1, step = STEP, timestamp = Date.now() } = {}) => {
  const candidate = String(code || '').trim();
  if (!/^\d{6}$/.test(candidate)) return false;
  const counter = counterFor(timestamp, step);
  for (let i = -window; i <= window; i += 1) {
    const expected = hotp(secret, counter + i);
    const match = crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(candidate));
    if (match) return true;
  }
  return false;
};

/** Build the otpauth:// URL apps (Google Authenticator, 1Password...) scan. */
const otpauthUrl = ({ email, secret, issuer = 'Reflect Fashion' }) => {
  const label = `${encodeURIComponent(issuer)}:${encodeURIComponent(email || '')}`;
  const params = new URLSearchParams({
    secret,
    issuer,
    algorithm: 'SHA1',
    digits: String(DIGITS),
    period: String(STEP),
  });
  return `otpauth://totp/${label}?${params.toString()}`;
};

/** Human-friendly key for manual entry: 'ABCD EFGH IJKL ...'. */
const manualKey = (secret) =>
  String(secret).replace(/(.{4})/g, '$1 ').trim();

module.exports = { base32Encode, base32Decode, generateSecret, totp, verifyTotp, otpauthUrl, manualKey, DIGITS, STEP };
