import assert from 'node:assert/strict';
import { after, before, beforeEach, describe, it } from 'node:test';
import { generateSync } from 'otplib';
import { totpKey } from '../src/config.ts';
import { newRecoveryCodes, newTotpSecret } from '../src/security.ts';
import { createUser } from '../src/users.ts';
import { config, freshIp, login, PASSWORD, recoveryCodes, sessionCookie, setup, totpNow, type Harness } from './helpers.ts';

let h: Harness;
let boss: string;
before(async () => {
  h = await setup();
  boss = await sessionCookie(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() });
});
after(() => h.close());
beforeEach(() => h.pool.query("UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE username <> 'boss'"));

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;
const call = async (method: 'GET' | 'POST' | 'PATCH', url: string, cookie: string, payload?: unknown) => {
  const res = await h.app.inject({
    method,
    url,
    remoteAddress: freshIp(), // the per-IP limit on sensitive routes is not what these tests are about
    headers: { origin: config.ALLOWED_ORIGIN, cookie, ...(payload ? { 'content-type': 'application/json' } : {}) },
    payload: payload ? JSON.stringify(payload) : undefined,
  });
  return { status: res.statusCode, json: res.json() as Json };
};
const newCs = async (username: string) => {
  const res = await call('POST', '/api/admin/users', boss, { username, displayName: `CS ${username}` });
  assert.equal(res.status, 201, JSON.stringify(res.json));
  return { id: res.json.user.id as number, password: res.json.temporaryPassword as string };
};

describe('creating CS accounts', () => {
  it('generates a strong temporary password, shown once, that must be replaced before anything else works', async () => {
    const { password } = await newCs('dewi');
    assert.ok(password.length >= 20);
    const res = await login(h.app, { username: 'dewi', password });
    assert.equal(res.statusCode, 200);
    assert.equal(res.json().user.mustChangePassword, true);
    const cookie = `${res.cookies[0]!.name}=${res.cookies[0]!.value}`;
    assert.equal((await call('GET', '/api/admin/me', cookie)).status, 200);
    const blocked = await call('GET', '/api/admin/orders', cookie);
    assert.equal(blocked.status, 403);
    assert.equal(blocked.json.error, 'password_change_required');
  });

  it('only super admin may list or create accounts; username must be unique; role is always cs', async () => {
    const cs = await sessionCookie(h.app, { username: 'cs1', password: PASSWORD });
    assert.equal((await call('GET', '/api/admin/users', cs)).status, 403);
    assert.equal((await call('POST', '/api/admin/users', cs, { username: 'x-cs', displayName: 'X' })).status, 403);
    assert.equal((await call('POST', '/api/admin/users', boss, { username: 'cs1', displayName: 'dobel' })).status, 409);
    assert.equal((await call('POST', '/api/admin/users', boss, { username: 'AB', displayName: 'pendek' })).status, 400);
    const made = await call('POST', '/api/admin/users', boss, { username: 'sasa', displayName: 'Sasa', role: 'super_admin' });
    assert.equal(made.json.user.role, 'cs', 'a role in the body is ignored');
    const list = (await call('GET', '/api/admin/users', boss)).json.users as Json[];
    assert.ok(list.some((u) => u.username === 'sasa'));
    assert.ok(list.every((u) => !('passwordHash' in u) && !('password_hash' in u) && !('totp_secret_enc' in u)));
  });
});

describe('temporary password gate and CS limits', () => {
  it('a temporary password cannot change data either (orders, payments, customers)', async () => {
    const { password } = await newCs('sementara');
    const res = await login(h.app, { username: 'sementara', password });
    const cookie = `${res.cookies[0]!.name}=${res.cookies[0]!.value}`;
    for (const url of ['/api/admin/orders', '/api/admin/payments', '/api/admin/customers']) {
      const r = await call('POST', url, cookie, { anything: true });
      assert.deepEqual([r.status, r.json.error], [403, 'password_change_required'], url);
    }
  });

  it('CS cannot reset anyone\'s 2FA', async () => {
    const { id } = await newCs('korban');
    const cs = await sessionCookie(h.app, { username: 'cs1', password: PASSWORD });
    assert.equal((await call('POST', `/api/admin/users/${id}/reset-2fa`, cs)).status, 403);
  });
});

describe('super admins are managed only from the server (CLI)', () => {
  it('the API refuses to reset or deactivate another super admin, and changes nothing', async () => {
    const otherId = await createUser(h.pool, totpKey(config), {
      username: 'boss2', displayName: 'Boss Dua', role: 'super_admin', password: 'kata-sandi-boss-dua-77',
      totpSecret: newTotpSecret(), recoveryCodes: newRecoveryCodes(),
    });
    const reset = await call('POST', `/api/admin/users/${otherId}/reset-password`, boss);
    assert.deepEqual([reset.status, reset.json.error], [409, 'use_cli_for_super_admin']);
    const off = await call('PATCH', `/api/admin/users/${otherId}`, boss, { isActive: false });
    assert.deepEqual([off.status, off.json.error], [409, 'use_cli_for_super_admin']);
    assert.equal((await login(h.app, { username: 'boss2', password: 'kata-sandi-boss-dua-77' })).json().error, 'otp_required', 'password and account untouched');
  });
});

describe('password re-checks inside a session count toward the lock', () => {
  it('five wrong current passwords lock the account and end the session', async () => {
    const { password } = await newCs('tebak');
    const first = await login(h.app, { username: 'tebak', password });
    const cookie = `${first.cookies[0]!.name}=${first.cookies[0]!.value}`;
    const strong = 'kata-sandi-tetap-aman-31';
    assert.equal((await call('POST', '/api/admin/me/password', cookie, { currentPassword: password, newPassword: strong })).status, 200);
    for (let i = 0; i < 4; i++) {
      assert.equal((await call('POST', '/api/admin/me/password', cookie, { currentPassword: `salah-tebakan-${i}-xx`, newPassword: 'apa-saja-yang-panjang-1' })).status, 400);
    }
    const fifth = await call('POST', '/api/admin/me/password', cookie, { currentPassword: 'salah-tebakan-4-xx', newPassword: 'apa-saja-yang-panjang-1' });
    assert.equal(fifth.status, 401, JSON.stringify(fifth.json));
    assert.equal((await call('GET', '/api/admin/me', cookie)).status, 401, 'the session is gone');
    assert.equal((await login(h.app, { username: 'tebak', password: strong })).statusCode, 401, 'locked even with the right password');
  });

  it('a wrong password on 2FA routes counts too; a typo in the code for a NEW secret does not', async () => {
    const { id, password } = await newCs('hitung');
    const first = await login(h.app, { username: 'hitung', password });
    const cookie = `${first.cookies[0]!.name}=${first.cookies[0]!.value}`;
    const strong = 'sandi-baru-yang-panjang-5';
    assert.equal((await call('POST', '/api/admin/me/password', cookie, { currentPassword: password, newPassword: strong })).status, 200);
    const secret = (await call('POST', '/api/admin/me/2fa/new', cookie)).json.secret as string;
    await call('POST', '/api/admin/me/2fa/enable', cookie, { password: 'bukan-password-nya-1', secret, otp: generateSync({ secret }) });
    await call('POST', '/api/admin/me/2fa/enable', cookie, { password: strong, secret, otp: '000000' });
    const [rows] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT failed_login_count AS n FROM users WHERE id = ?', [id]);
    assert.equal(rows[0]!.n, 1);
  });
});

describe('changing your own password', () => {
  it('clears the temporary flag, ends other sessions, keeps the current one, and the old password stops working', async () => {
    const { password } = await newCs('rina');
    const first = await login(h.app, { username: 'rina', password });
    const second = await login(h.app, { username: 'rina', password });
    const c1 = `${first.cookies[0]!.name}=${first.cookies[0]!.value}`;
    const c2 = `${second.cookies[0]!.name}=${second.cookies[0]!.value}`;

    const wrong = await call('POST', '/api/admin/me/password', c1, { currentPassword: 'salah-salah-salah', newPassword: 'sandi-baru-yang-kuat-1' });
    assert.equal(wrong.json.error, 'wrong_current_password');
    for (const weak of ['pendek', password, 'rina-rina-rina-123']) {
      const res = await call('POST', '/api/admin/me/password', c1, { currentPassword: password, newPassword: weak });
      assert.equal(res.status, 400, weak);
      assert.equal(res.json.error, 'weak_password');
    }
    const ok = await call('POST', '/api/admin/me/password', c1, { currentPassword: password, newPassword: 'sandi-baru-yang-kuat-1' });
    assert.equal(ok.status, 200);
    assert.equal((await call('GET', '/api/admin/orders', c1)).status, 200, 'this session can work now');
    assert.equal((await call('GET', '/api/admin/me', c2)).status, 401, 'the other device is signed out');
    assert.equal((await login(h.app, { username: 'rina', password })).statusCode, 401);
    assert.equal((await login(h.app, { username: 'rina', password: 'sandi-baru-yang-kuat-1' })).statusCode, 200);
  });
});

describe('reset password and deactivate', () => {
  it('reset gives a new temporary password, unlocks the account and signs it out everywhere', async () => {
    const { id, password } = await newCs('tono');
    const session = await login(h.app, { username: 'tono', password });
    const cookie = `${session.cookies[0]!.name}=${session.cookies[0]!.value}`;
    for (let i = 0; i < 5; i++) await login(h.app, { username: 'tono', password: 'salah-salah-salah' });
    assert.equal((await login(h.app, { username: 'tono', password })).statusCode, 401, 'locked after five failures');

    const reset = await call('POST', `/api/admin/users/${id}/reset-password`, boss);
    assert.equal(reset.status, 200);
    assert.notEqual(reset.json.temporaryPassword, password);
    assert.equal((await call('GET', '/api/admin/me', cookie)).status, 401);
    const again = await login(h.app, { username: 'tono', password: reset.json.temporaryPassword });
    assert.equal(again.statusCode, 200);
    assert.equal(again.json().user.mustChangePassword, true);
    assert.equal((await login(h.app, { username: 'tono', password })).statusCode, 401, 'old password is dead');
  });

  it('deactivating blocks login and live sessions; you cannot deactivate or reset yourself; CS cannot do any of it', async () => {
    const { id, password } = await newCs('budi');
    const session = await login(h.app, { username: 'budi', password });
    const cookie = `${session.cookies[0]!.name}=${session.cookies[0]!.value}`;
    assert.equal((await call('PATCH', `/api/admin/users/${id}`, boss, { isActive: false })).status, 200);
    assert.equal((await call('GET', '/api/admin/me', cookie)).status, 401);
    assert.equal((await login(h.app, { username: 'budi', password })).statusCode, 401);
    assert.equal((await call('PATCH', `/api/admin/users/${id}`, boss, { isActive: true })).status, 200);
    assert.equal((await login(h.app, { username: 'budi', password })).statusCode, 200);

    const me = ((await call('GET', '/api/admin/me', boss)).json.user as Json).id;
    assert.equal((await call('PATCH', `/api/admin/users/${me}`, boss, { isActive: false })).json.error, 'cannot_deactivate_self');
    assert.equal((await call('POST', `/api/admin/users/${me}/reset-password`, boss)).status, 409);
    const cs = await sessionCookie(h.app, { username: 'cs1', password: PASSWORD });
    assert.equal((await call('PATCH', `/api/admin/users/${id}`, cs, { isActive: false })).status, 403);
    assert.equal((await call('POST', `/api/admin/users/${id}/reset-password`, cs)).status, 403);
    assert.equal((await call('PATCH', '/api/admin/users/999999', boss, { isActive: false })).status, 404);
  });
});

describe('2FA for CS', () => {
  it('enable needs password and a real code, then login demands it; recovery codes work once; super admin can reset it', async () => {
    const { id, password } = await newCs('lina');
    const first = await login(h.app, { username: 'lina', password });
    const cookie = `${first.cookies[0]!.name}=${first.cookies[0]!.value}`;
    const strong = 'kata-sandi-baru-yang-aman-9';
    assert.equal((await call('POST', '/api/admin/me/password', cookie, { currentPassword: password, newPassword: strong })).status, 200);

    const start = await call('POST', '/api/admin/me/2fa/new', cookie);
    assert.match(start.json.secret, /^[A-Z2-7]{16,}$/);
    assert.match(start.json.uri, /^otpauth:\/\/totp\//);
    const secret = start.json.secret as string;
    assert.equal((await call('POST', '/api/admin/me/2fa/enable', cookie, { password: strong, secret, otp: '000000' })).json.error, 'bad_otp');
    assert.equal((await call('POST', '/api/admin/me/2fa/enable', cookie, { password: 'salah-salah-salah', secret, otp: generateSync({ secret }) })).json.error, 'wrong_current_password');
    const enabled = await call('POST', '/api/admin/me/2fa/enable', cookie, { password: strong, secret, otp: generateSync({ secret }) });
    assert.equal(enabled.status, 200);
    const codes = enabled.json.recoveryCodes as string[];
    assert.equal(codes.length, 10);
    assert.equal((await call('POST', '/api/admin/me/2fa/enable', cookie, { password: strong, secret, otp: generateSync({ secret }) })).status, 409);

    assert.equal((await login(h.app, { username: 'lina', password: strong })).json().error, 'otp_required');
    await h.pool.query('UPDATE users SET totp_last_step = NULL WHERE id = ?', [id]);
    assert.equal((await login(h.app, { username: 'lina', password: strong, otp: generateSync({ secret }) })).statusCode, 200);
    assert.equal((await login(h.app, { username: 'lina', password: strong, recoveryCode: codes[0]! })).statusCode, 200);
    assert.equal((await login(h.app, { username: 'lina', password: strong, recoveryCode: codes[0]! })).statusCode, 401, 'a recovery code works once');

    const reset = await call('POST', `/api/admin/users/${id}/reset-2fa`, boss);
    assert.equal(reset.status, 200);
    assert.equal((await login(h.app, { username: 'lina', password: strong, recoveryCode: codes[1]! })).statusCode, 200, 'with 2FA gone, login needs only the password (code ignored)');
    const [rows] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = ? AND used_at IS NULL', [id]);
    assert.equal(rows[0]!.n, 0, 'old recovery codes are dead');
  });

  it('a double-submitted 2FA enable stores one secret and exactly 10 live recovery codes', async () => {
    const { id, password } = await newCs('ganda');
    const first = await login(h.app, { username: 'ganda', password });
    const cookie = `${first.cookies[0]!.name}=${first.cookies[0]!.value}`;
    const strong = 'kata-sandi-dobel-yang-aman-7';
    assert.equal((await call('POST', '/api/admin/me/password', cookie, { currentPassword: password, newPassword: strong })).status, 200);
    const secret = (await call('POST', '/api/admin/me/2fa/new', cookie)).json.secret as string;
    const body = { password: strong, secret, otp: generateSync({ secret }) };
    const results = await Promise.all([call('POST', '/api/admin/me/2fa/enable', cookie, body), call('POST', '/api/admin/me/2fa/enable', cookie, body)]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    const [rows] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = ? AND used_at IS NULL', [id]);
    assert.equal(rows[0]!.n, 10);
  });

  it('super admin 2FA cannot be reset through the API, and regenerating recovery codes needs password and a fresh code', async () => {
    const me = ((await call('GET', '/api/admin/me', boss)).json.user as Json).id;
    assert.equal((await call('POST', `/api/admin/users/${me}/reset-2fa`, boss)).json.error, 'super_admin_2fa_is_mandatory');
    await h.pool.query("UPDATE users SET totp_last_step = NULL WHERE username = 'boss'");
    assert.equal((await call('POST', '/api/admin/me/2fa/recovery-codes', boss, { password: 'salah-salah-salah', otp: totpNow() })).status, 400);
    // One code for both calls: a fresh totpNow() could fall in the next 30 s window and be legitimately valid.
    const otp = totpNow();
    const ok = await call('POST', '/api/admin/me/2fa/recovery-codes', boss, { password: PASSWORD, otp });
    assert.equal(ok.status, 200);
    assert.equal((ok.json.recoveryCodes as string[]).length, 10);
    const replay = await call('POST', '/api/admin/me/2fa/recovery-codes', boss, { password: PASSWORD, otp });
    assert.equal(replay.json.error, 'bad_otp', 'the same code cannot be used twice');
    await h.pool.query("UPDATE users SET totp_last_step = NULL WHERE username = 'boss'");
    const old = await login(h.app, { username: 'boss', password: PASSWORD, recoveryCode: recoveryCodes[5]! });
    assert.equal(old.statusCode, 401, 'codes from before the regeneration are dead');
    const fresh = await login(h.app, { username: 'boss', password: PASSWORD, recoveryCode: (ok.json.recoveryCodes as string[])[0]! });
    assert.equal(fresh.statusCode, 200);
  });
});

describe('audit trail', () => {
  it('records account changes with the actor and never the password', async () => {
    const { id } = await newCs('yani');
    await call('POST', `/api/admin/users/${id}/reset-password`, boss);
    const [rows] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>(
      "SELECT action, details FROM audit_log WHERE entity = 'user' AND entity_id = ? ORDER BY id",
      [String(id)],
    );
    assert.deepEqual(rows.map((r) => r.action), ['user_created', 'password_reset']);
    assert.ok(!JSON.stringify(rows).match(/password"?\s*:/i));
  });
});
