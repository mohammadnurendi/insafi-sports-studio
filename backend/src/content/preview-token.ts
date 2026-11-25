// Draft-preview tokens for the website (Tahap 6). `base64url(claims).base64url(HMAC-SHA256)`, no user data inside:
// claims are only the expiry, the environment (so a token from dev is refused in production even if a secret leaked
// across) and a random nonce. Valid for at most 10 minutes; it only unlocks draft website content.
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';
import type { Config } from '../config.ts';

export const PREVIEW_TTL_MS = 10 * 60_000;

const environmentOf = (config: Config) => `${config.NODE_ENV}:${config.DB_NAME}`;
const sign = (config: Config, body: string) =>
  createHmac('sha256', Buffer.from(config.PREVIEW_TOKEN_SECRET, 'base64')).update(body).digest('base64url');

export const issuePreviewToken = (config: Config, now = Date.now()) => {
  const exp = now + PREVIEW_TTL_MS;
  const body = Buffer.from(JSON.stringify({ exp, env: environmentOf(config), nonce: randomBytes(12).toString('base64url') })).toString('base64url');
  return { token: `${body}.${sign(config, body)}`, expiresAt: new Date(exp).toISOString() };
};

/** True only for an untampered, unexpired token of this environment whose lifetime is within the 10-minute bound. */
export const verifyPreviewToken = (config: Config, token: unknown, now = Date.now()): boolean => {
  if (typeof token !== 'string' || token.length > 512) return false;
  const [body, signature, extra] = token.split('.');
  if (!body || !signature || extra !== undefined) return false;
  const expected = Buffer.from(sign(config, body));
  const given = Buffer.from(signature);
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  try {
    const claims = JSON.parse(Buffer.from(body, 'base64url').toString('utf8')) as { exp?: unknown; env?: unknown };
    return typeof claims.exp === 'number' && claims.exp > now && claims.exp - now <= PREVIEW_TTL_MS && claims.env === environmentOf(config);
  } catch {
    return false;
  }
};
