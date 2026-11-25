// Tahap 6: draft preview on the real website. A super admin gets a short-lived HMAC token; the website's server sends it
// (header, never a cookie) to a separate public endpoint that returns drafts. Without a valid token: never drafts.
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { after, before, describe, it } from 'node:test';
import type { RowDataPacket } from 'mysql2/promise';
import { buildApp } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import { config, PASSWORD, sessionCookie, setup, totpNow, type Harness } from './helpers.ts';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
let h: Harness;
let boss: string;
let cs: string;
before(async () => {
  h = await setup();
  boss = await sessionCookie(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() });
  cs = await sessionCookie(h.app, { username: 'cs1', password: PASSWORD });
});
after(() => h.close());

const post = (url: string, cookie: string, payload: unknown = {}) =>
  h.app.inject({ method: 'POST', url, headers: { origin: config.ALLOWED_ORIGIN, cookie, 'content-type': 'application/json' }, payload: JSON.stringify(payload) });
const preview = (token?: string, app = h.app) =>
  app.inject({ method: 'GET', url: '/api/public/content/preview', headers: token === undefined ? {} : { 'x-preview-token': token } });
const newToken = async () => {
  const res = await post('/api/admin/content/preview-token', boss);
  assert.equal(res.statusCode, 200, res.body);
  return res.json() as { token: string; expiresAt: string };
};
const product = (name: string): Json => ({
  code: '', name, kind: 'Pilihan Desain', category: '', tagline: '', description: '', features: [], colors: [], palette: [],
  homeLabel: '', featured: false, fullKit: false, pairedSlug: '', materialId: '', vectorFile: '', images: [],
});
const forge = (claims: Json, secret = config.PREVIEW_TOKEN_SECRET) => {
  const body = Buffer.from(JSON.stringify(claims)).toString('base64url');
  return `${body}.${createHmac('sha256', Buffer.from(secret, 'base64')).update(body).digest('base64url')}`;
};

describe('preview token', () => {
  it('only a super admin can get one (CS 403, no session 401); it lives at most 10 minutes and is audited without the token', async () => {
    assert.equal((await post('/api/admin/content/preview-token', cs)).statusCode, 403);
    assert.equal((await post('/api/admin/content/preview-token', '')).statusCode, 401);
    const { token, expiresAt } = await newToken();
    const life = new Date(expiresAt).getTime() - Date.now();
    assert.ok(life > 0 && life <= 10 * 60_000, `${life} ms`);
    const [[row]] = await h.pool.query<RowDataPacket[]>("SELECT details FROM audit_log WHERE action = 'content_preview_token' ORDER BY id DESC LIMIT 1");
    assert.ok(row, 'audited');
    assert.ok(!JSON.stringify(row.details).includes(token.split('.')[1]!), 'the token itself is not in the audit log');
    const claims = JSON.parse(Buffer.from(token.split('.')[0]!, 'base64url').toString());
    assert.deepEqual(Object.keys(claims).sort(), ['env', 'exp', 'nonce'], 'no user data inside the token');
  });

  it('with a valid token the preview shows drafts, uncached and unindexed; the public endpoint never does', async () => {
    const created = await post('/api/admin/content', boss, { type: 'product', slug: 'draft-only', data: product('Hanya Draf') });
    assert.equal(created.statusCode, 201, created.body);
    const { token } = await newToken();
    const res = await preview(token);
    assert.equal(res.statusCode, 200, res.body);
    assert.ok(res.json().products.some((p: Json) => p.slug === 'draft-only'));
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.equal(res.headers.etag, undefined);
    assert.equal(res.headers['referrer-policy'], 'no-referrer');
    assert.match(String(res.headers['x-robots-tag']), /noindex/);
    assert.equal(res.headers['set-cookie'], undefined);

    const pub = await h.app.inject({ method: 'GET', url: '/api/public/content' });
    assert.ok(!pub.body.includes('Hanya Draf'), 'drafts never reach the public endpoint');
  });

  it('refuses a missing, malformed, tampered, expired, too long-lived or other-environment token, and never shows drafts then', async () => {
    const { token } = await newToken();
    const [body, sig] = token.split('.');
    const tampered = `${Buffer.from(JSON.stringify({ ...JSON.parse(Buffer.from(body!, 'base64url').toString()), exp: Date.now() + 60_000 })).toString('base64url')}.${sig}`;
    const now = Date.now();
    const env = JSON.parse(Buffer.from(body!, 'base64url').toString()).env;
    const cases: [string, string | undefined][] = [
      ['missing', undefined],
      ['malformed', 'abc'],
      ['tampered claims', tampered],
      ['tampered signature', `${body}.${sig!.slice(0, -2)}xx`],
      ['expired', forge({ exp: now - 1000, env, nonce: 'n' })],
      ['lives longer than 10 minutes', forge({ exp: now + 60 * 60_000, env, nonce: 'n' })],
      ['other environment', forge({ exp: now + 60_000, env: 'production:insafi', nonce: 'n' })],
      ['signed with another secret', forge({ exp: now + 60_000, env, nonce: 'n' }, Buffer.alloc(32, 7).toString('base64'))],
    ];
    for (const [label, t] of cases) {
      const res = await preview(t);
      assert.equal(res.statusCode, 401, label);
      assert.ok(!res.body.includes('draft-only') && !res.body.includes('Hanya Draf'), `${label}: no drafts`);
      assert.equal(res.headers['cache-control'], 'no-store', label);
    }
  });

  it('a token is not accepted in the URL (it must come from the website server as a header)', async () => {
    const { token } = await newToken();
    const res = await h.app.inject({ method: 'GET', url: `/api/public/content/preview?token=${token}` });
    assert.equal(res.statusCode, 401);
  });

  it('an app configured with another secret rejects tokens of this one', async () => {
    const { token } = await newToken();
    const other = await buildApp({ ...config, DATA_DIR: h.dataDir, PREVIEW_TOKEN_SECRET: Buffer.alloc(32, 9).toString('base64') }, h.pool);
    try {
      assert.equal((await preview(token, other)).statusCode, 401);
    } finally {
      await other.close();
    }
  });
});

describe('PREVIEW_TOKEN_SECRET configuration', () => {
  it('is required, at least 32 random bytes, never the example value, and errors do not echo it', () => {
    const missing = { ...process.env, PREVIEW_TOKEN_SECRET: undefined };
    assert.throws(() => loadConfig(missing), /PREVIEW_TOKEN_SECRET/);
    const short = Buffer.alloc(16, 1).toString('base64');
    assert.throws(() => loadConfig({ ...process.env, PREVIEW_TOKEN_SECRET: short }), (e: Error) => /PREVIEW_TOKEN_SECRET/.test(e.message) && !e.message.includes(short));
    assert.throws(() => loadConfig({ ...process.env, PREVIEW_TOKEN_SECRET: 'ganti-dengan-32-byte-acak-dalam-base64' }), /PREVIEW_TOKEN_SECRET/);
    try {
      loadConfig({ ...process.env, NODE_ENV: 'production', COOKIE_SECURE: 'true', PREVIEW_TOKEN_SECRET: '' });
      assert.fail('production must refuse an empty secret');
    } catch (e) {
      assert.ok(!String(e).includes(process.env.PREVIEW_TOKEN_SECRET!), 'never echoes the real secret');
    }
  });
});
