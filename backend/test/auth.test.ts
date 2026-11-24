import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import Fastify from 'fastify';
import type { RowDataPacket } from 'mysql2/promise';
import { installAccessControl } from '../src/access.ts';
import { buildApp } from '../src/app.ts';
import { LOGIN_RATE_LIMIT } from '../src/auth.ts';
import { config, freshIp, login, PASSWORD, recoveryCodes, sessionCookie, setup, totpNow, type Harness } from './helpers.ts';

let h: Harness;
before(async () => {
  h = await setup();
});
after(() => h.close());
// Each test starts unlocked and with TOTP replay state cleared (codes repeat within one 30 s window).
beforeEach(() => h.pool.query('UPDATE users SET failed_login_count = 0, locked_until = NULL, totp_last_step = NULL'));

const csLogin = { username: 'cs1', password: PASSWORD };
const get = (url: string, cookie?: string) => h.app.inject({ method: 'GET', url, headers: cookie ? { cookie } : {} });
const lastAudit = async () => {
  const [rows] = await h.pool.query<RowDataPacket[]>('SELECT action, details FROM audit_log ORDER BY id DESC LIMIT 1');
  const row = rows[0]!;
  // MariaDB 10.4 returns JSON columns as strings, 10.5+ as parsed values; accept both.
  return {
    action: row.action as string,
    details: (typeof row.details === 'string' ? JSON.parse(row.details) : row.details) as Record<string, unknown>,
  };
};

describe('health and headers', () => {
  it('GET /health reports the DB and sends security headers', async () => {
    const res = await get('/health');
    assert.equal(res.statusCode, 200);
    assert.deepEqual(res.json(), { status: 'ok' });
    assert.equal(res.headers['x-content-type-options'], 'nosniff');
    assert.equal(res.headers['x-frame-options'], 'DENY');
    assert.equal(res.headers['referrer-policy'], 'no-referrer');
    assert.equal(res.headers['x-robots-tag'], 'noindex, nofollow');
    assert.equal(res.headers['cache-control'], 'no-store');
    assert.match(String(res.headers['content-security-policy']), /default-src 'none'/);
    assert.equal(res.headers['strict-transport-security'], undefined, 'no HSTS on plain-http dev config');
  });
});

describe('login', () => {
  it('CS logs in with password only; cookie is HttpOnly, SameSite=Lax, Path=/', async () => {
    const res = await login(h.app, csLogin);
    assert.equal(res.statusCode, 200);
    assert.equal(res.json().user.role, 'cs');
    const cookie = res.cookies[0]!;
    assert.equal(cookie.name, 'insafi_sid');
    assert.equal(cookie.httpOnly, true);
    assert.equal(cookie.sameSite, 'Lax');
    assert.equal(cookie.path, '/');
    assert.match(cookie.value, /^[A-Za-z0-9_-]{43}$/);
    const [rows] = await h.pool.query<RowDataPacket[]>('SELECT token_hash FROM sessions');
    assert.ok(rows.every((r) => r.token_hash !== cookie.value), 'only the hash is stored');

    const me = await get('/api/admin/me', `${cookie.name}=${cookie.value}`);
    assert.equal(me.json().user.username, 'cs1');
  });

  it('wrong password and unknown user get the same answer, both audited', async () => {
    const wrong = await login(h.app, { username: 'cs1', password: 'wrong-password-123' });
    assert.equal(wrong.statusCode, 401);
    assert.deepEqual(wrong.json(), { error: 'invalid_credentials' });
    assert.equal((await lastAudit()).action, 'login_failed');
    const unknown = await login(h.app, { username: 'nobody', password: 'wrong-password-123' });
    assert.equal(unknown.statusCode, 401);
    assert.deepEqual(unknown.json(), wrong.json());
  });

  it('super admin needs TOTP; a valid code works once only', async () => {
    const noOtp = await login(h.app, { username: 'boss', password: PASSWORD });
    assert.deepEqual([noOtp.statusCode, noOtp.json()], [401, { error: 'otp_required' }]);
    assert.equal(noOtp.cookies.length, 0);

    const bad = await login(h.app, { username: 'boss', password: PASSWORD, otp: '000000' });
    assert.equal(bad.statusCode, 401);

    const otp = totpNow();
    const ok = await login(h.app, { username: 'boss', password: PASSWORD, otp });
    assert.equal(ok.statusCode, 200);
    assert.equal(ok.json().user.role, 'super_admin');

    const replay = await login(h.app, { username: 'boss', password: PASSWORD, otp });
    assert.equal(replay.statusCode, 401, 'same code must not log in twice');
  });

  it('wrong password with a valid TOTP is still rejected', async () => {
    const res = await login(h.app, { username: 'boss', password: 'wrong-password-123', otp: totpNow() });
    assert.equal(res.statusCode, 401);
  });

  it('a recovery code logs in once, then is spent', async () => {
    const code = recoveryCodes[0]!;
    const first = await login(h.app, { username: 'boss', password: PASSWORD, recoveryCode: code.toUpperCase() });
    assert.equal(first.statusCode, 200);
    assert.deepEqual((await lastAudit()).details, { recoveryCodeUsed: true });
    const again = await login(h.app, { username: 'boss', password: PASSWORD, recoveryCode: code });
    assert.equal(again.statusCode, 401);
  });

  it('rejects malformed bodies with 400', async () => {
    const res = await login(h.app, { username: 'cs1' });
    assert.equal(res.statusCode, 400);
  });
});

describe('lockout and rate limit', () => {
  it('locks the account for 1 minute after 5 failures, even for the right password', async () => {
    for (let i = 0; i < 5; i++) await login(h.app, { username: 'cs1', password: 'wrong-password-123' });
    const blocked = await login(h.app, csLogin);
    assert.deepEqual([blocked.statusCode, blocked.json()], [401, { error: 'invalid_credentials' }]);
    assert.equal((await lastAudit()).details.reason, 'locked');

    const [[row]] = await h.pool.query<RowDataPacket[]>(
      "SELECT TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(3), locked_until) AS s FROM users WHERE username = 'cs1'",
    );
    assert.ok(row!.s > 50 && row!.s <= 60, `locked ~60 s, got ${row!.s}`);
  });

  it('lock is temporary and grows: after it expires the next failure locks for 2 minutes', async () => {
    for (let i = 0; i < 5; i++) await login(h.app, { username: 'cs1', password: 'wrong-password-123' });
    await h.pool.query("UPDATE users SET locked_until = UTC_TIMESTAMP(3) - INTERVAL 1 SECOND WHERE username = 'cs1'");
    await login(h.app, { username: 'cs1', password: 'wrong-password-123' });
    const [[row]] = await h.pool.query<RowDataPacket[]>(
      "SELECT failed_login_count AS n, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(3), locked_until) AS s FROM users WHERE username = 'cs1'",
    );
    assert.equal(row!.n, 6);
    assert.ok(row!.s > 110 && row!.s <= 120, `locked ~120 s, got ${row!.s}`);

    await h.pool.query("UPDATE users SET locked_until = UTC_TIMESTAMP(3) - INTERVAL 1 SECOND WHERE username = 'cs1'");
    assert.equal((await login(h.app, csLogin)).statusCode, 200, 'expired lock lets the right password in');
    const [[reset]] = await h.pool.query<RowDataPacket[]>("SELECT failed_login_count AS n FROM users WHERE username = 'cs1'");
    assert.equal(reset!.n, 0, 'success resets the counter');
  });

  it('caps the lock at 60 minutes', async () => {
    await h.pool.query("UPDATE users SET failed_login_count = 40 WHERE username = 'cs1'");
    await login(h.app, { username: 'cs1', password: 'wrong-password-123' });
    const [[row]] = await h.pool.query<RowDataPacket[]>(
      "SELECT TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(3), locked_until) AS s FROM users WHERE username = 'cs1'",
    );
    assert.ok(row!.s > 3590 && row!.s <= 3600, `capped at 3600 s, got ${row!.s}`);
  });

  it('a wrong TOTP counts as a failure toward the lock', async () => {
    await login(h.app, { username: 'boss', password: PASSWORD, otp: '000000' });
    const [[row]] = await h.pool.query<RowDataPacket[]>("SELECT failed_login_count AS n FROM users WHERE username = 'boss'");
    assert.equal(row!.n, 1);
  });

  it('limits login attempts per IP (429), separately for other IPs', async () => {
    const ip = freshIp();
    const codes = [];
    for (let i = 0; i <= LOGIN_RATE_LIMIT.max; i++) codes.push((await login(h.app, { username: 'nobody', password: 'x' }, ip)).statusCode);
    assert.equal(codes.at(-1), 429);
    assert.ok(codes.slice(0, -1).every((c) => c === 401));
    assert.equal((await login(h.app, csLogin, freshIp())).statusCode, 200);
  });

  it('uses X-Forwarded-For only from 127.0.0.1', async () => {
    const spoof = freshIp();
    for (let i = 0; i < LOGIN_RATE_LIMIT.max; i++) {
      await h.app.inject({
        method: 'POST', url: '/api/admin/auth/login', remoteAddress: spoof,
        headers: { origin: config.ALLOWED_ORIGIN, 'x-forwarded-for': freshIp() },
        payload: { username: 'nobody', password: 'x' },
      });
    }
    // Rotating X-Forwarded-For from an untrusted peer must not dodge the per-IP limit.
    assert.equal((await login(h.app, csLogin, spoof)).statusCode, 429);

    const viaNginx = await h.app.inject({
      method: 'POST', url: '/api/admin/auth/login', remoteAddress: '127.0.0.1',
      headers: { origin: config.ALLOWED_ORIGIN, 'x-forwarded-for': '203.0.113.9' },
      payload: csLogin,
    });
    assert.equal(viaNginx.statusCode, 200);
    const [[row]] = await h.pool.query<RowDataPacket[]>('SELECT ip FROM sessions ORDER BY created_at DESC LIMIT 1');
    assert.equal(row!.ip, '203.0.113.9');
  });
});

describe('sessions', () => {
  it('logout revokes the session server-side', async () => {
    const cookie = await sessionCookie(h.app, csLogin);
    const out = await h.app.inject({ method: 'POST', url: '/api/admin/auth/logout', headers: { cookie, origin: config.ALLOWED_ORIGIN } });
    assert.equal(out.statusCode, 200);
    assert.equal((await get('/api/admin/me', cookie)).statusCode, 401, 'old cookie is dead even if the browser keeps it');
  });

  it('expires after idle timeout and after absolute lifetime', async () => {
    const idle = await sessionCookie(h.app, csLogin);
    await h.pool.query('UPDATE sessions SET last_seen_at = UTC_TIMESTAMP(3) - INTERVAL ? MINUTE', [config.SESSION_IDLE_MINUTES + 1]);
    assert.equal((await get('/api/admin/me', idle)).statusCode, 401);

    const old = await sessionCookie(h.app, csLogin);
    await h.pool.query('UPDATE sessions SET expires_at = UTC_TIMESTAMP(3) - INTERVAL 1 SECOND WHERE last_seen_at > UTC_TIMESTAMP(3) - INTERVAL 1 MINUTE');
    assert.equal((await get('/api/admin/me', old)).statusCode, 401);
  });

  it('activity refreshes the idle timer', async () => {
    const cookie = await sessionCookie(h.app, csLogin);
    await h.pool.query('UPDATE sessions SET last_seen_at = UTC_TIMESTAMP(3) - INTERVAL ? MINUTE', [config.SESSION_IDLE_MINUTES - 1]);
    assert.equal((await get('/api/admin/me', cookie)).statusCode, 200);
    await h.pool.query('UPDATE sessions SET last_seen_at = last_seen_at - INTERVAL 2 MINUTE WHERE last_seen_at > UTC_TIMESTAMP(3) - INTERVAL 1 MINUTE');
    assert.equal((await get('/api/admin/me', cookie)).statusCode, 200, 'the previous request reset last_seen_at');
  });

  it('deactivating the account kills its sessions', async () => {
    const cookie = await sessionCookie(h.app, csLogin);
    await h.pool.query("UPDATE users SET is_active = 0 WHERE username = 'cs1'");
    try {
      assert.equal((await get('/api/admin/me', cookie)).statusCode, 401);
      assert.equal((await login(h.app, csLogin)).statusCode, 401);
    } finally {
      await h.pool.query("UPDATE users SET is_active = 1 WHERE username = 'cs1'");
    }
  });

  it('garbage or forged cookies are rejected', async () => {
    assert.equal((await get('/api/admin/me', 'insafi_sid=abc')).statusCode, 401);
    assert.equal((await get('/api/admin/me', `insafi_sid=${'A'.repeat(43)}`)).statusCode, 401);
  });
});

describe('roles (default deny)', () => {
  it('no session: 401 on admin routes', async () => {
    assert.equal((await get('/api/admin/me')).statusCode, 401);
    assert.equal((await get('/api/admin/audit-log')).statusCode, 401);
  });

  it('CS gets 403 on a super-admin route; super admin gets 200', async () => {
    const cs = await sessionCookie(h.app, csLogin);
    const denied = await get('/api/admin/audit-log', cs);
    assert.deepEqual([denied.statusCode, denied.json()], [403, { error: 'forbidden' }]);

    const boss = await sessionCookie(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() });
    const allowed = await get('/api/admin/audit-log', boss);
    assert.equal(allowed.statusCode, 200);
    assert.ok(allowed.json().entries.some((e: { action: string }) => e.action === 'login_success'));
  });

  it('a route without an access declaration makes the app fail to start', async () => {
    const app = Fastify();
    installAccessControl(app, config, 'insafi_sid', async () => null);
    await assert.rejects(async () => {
      app.get('/forgot-to-declare', async () => 'oops');
      await app.ready();
    }, /no access declaration/);
  });

  it('an empty role list is rejected too', async () => {
    const app = Fastify();
    installAccessControl(app, config, 'insafi_sid', async () => null);
    await assert.rejects(async () => {
      app.get('/nobody', { config: { access: [] } }, async () => 'oops');
      await app.ready();
    }, /no access declaration/);
  });

  it('unknown paths are plain 404s', async () => {
    assert.equal((await get('/api/admin/nope')).statusCode, 404);
  });
});

describe('CSRF', () => {
  it('rejects non-GET requests without or with a foreign Origin', async () => {
    const base = { method: 'POST' as const, url: '/api/admin/auth/login', payload: csLogin };
    assert.equal((await h.app.inject(base)).statusCode, 403);
    assert.equal((await h.app.inject({ ...base, headers: { origin: 'https://evil.example' } })).statusCode, 403);
  });

  it('rejects text/plain and form bodies (415)', async () => {
    for (const type of ['text/plain', 'application/x-www-form-urlencoded']) {
      const res = await h.app.inject({
        method: 'POST', url: '/api/admin/auth/login',
        headers: { origin: config.ALLOWED_ORIGIN, 'content-type': type },
        payload: 'username=cs1&password=x',
      });
      assert.equal(res.statusCode, 415, type);
    }
  });
});

describe('secure cookie mode (production)', () => {
  it('uses the __Host- cookie with Secure and sends HSTS', async () => {
    const app = await buildApp({ ...config, COOKIE_SECURE: true }, h.pool);
    try {
      const res = await login(app, csLogin);
      const cookie = res.cookies[0]!;
      assert.equal(cookie.name, '__Host-insafi_sid');
      assert.equal(cookie.secure, true);
      assert.equal(cookie.path, '/');
      assert.equal(cookie.domain, undefined);
      assert.match(String(res.headers['strict-transport-security']), /max-age=31536000/);
    } finally {
      await app.close();
    }
  });
});
