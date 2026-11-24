// Server-only recovery commands: unlock an account, replace a super admin's lost 2FA. Run as real processes.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { after, before, describe, it } from 'node:test';
import { promisify } from 'node:util';
import type { RowDataPacket } from 'mysql2/promise';
import { generateSync } from 'otplib';
import { login, PASSWORD, recoveryCodes, setup, totpNow, type Harness } from './helpers.ts';

const run = async (script: string, ...args: string[]) => {
  try {
    const { stdout } = await promisify(execFile)(process.execPath, ['--env-file=.env.test', `src/cli/${script}.ts`, ...args], {
      cwd: new URL('..', import.meta.url),
    });
    return { code: 0, out: stdout };
  } catch (error) {
    const e = error as { code: number; stdout: string; stderr: string };
    return { code: e.code, out: e.stdout + e.stderr };
  }
};

let h: Harness;
before(async () => { h = await setup(); });
after(() => h.close());

type AuditRow = { actor_user_id: number | null; details: { via?: string } };
const lastAudit = async (action: string): Promise<AuditRow | undefined> => {
  const [rows] = await h.pool.query<RowDataPacket[]>('SELECT actor_user_id, entity_id, details FROM audit_log WHERE action = ? ORDER BY id DESC LIMIT 1', [action]);
  const row = rows[0] as (RowDataPacket & { actor_user_id: number | null }) | undefined;
  // mysql2 may hand the JSON column back already parsed
  return row && { ...row, details: typeof row.details === 'string' ? JSON.parse(row.details) : row.details };
};

describe('unlock-user', () => {
  it('clears a lock so the right password works again, and audits it', async () => {
    for (let i = 0; i < 5; i++) await login(h.app, { username: 'cs1', password: 'salah-salah-salah' });
    assert.equal((await login(h.app, { username: 'cs1', password: PASSWORD })).statusCode, 401, 'locked');
    const res = await run('unlock-user', 'cs1');
    assert.equal(res.code, 0, res.out);
    assert.equal((await login(h.app, { username: 'cs1', password: PASSWORD })).statusCode, 200);
    const entry = await lastAudit('user_unlocked');
    assert.equal(entry?.actor_user_id, null);
    assert.equal(entry!.details.via, 'cli');
  });

  it('fails clearly for an unknown user', async () => {
    const res = await run('unlock-user', 'tidak-ada');
    assert.notEqual(res.code, 0);
    assert.match(res.out, /tidak ditemukan|not found/i);
  });
});

describe('reset-super-admin-2fa', () => {
  it('replaces the secret and recovery codes, ends sessions, and the old factors stop working', async () => {
    const before = await login(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() });
    const cookie = `${before.cookies[0]!.name}=${before.cookies[0]!.value}`;
    const res = await run('reset-super-admin-2fa', 'boss');
    assert.equal(res.code, 0, res.out);
    const secret = /Secret \(manual\):\s+([A-Z2-7]+)/.exec(res.out)?.[1];
    const codes = res.out.match(/^\s+[0-9a-f]{5}(-[0-9a-f]{5}){3}$/gm)?.map((c) => c.trim()) ?? [];
    assert.ok(secret, res.out);
    assert.equal(codes.length, 10);
    assert.ok(!res.out.includes(PASSWORD), 'never prints the password');

    assert.equal((await h.app.inject({ method: 'GET', url: '/api/admin/me', headers: { cookie } })).statusCode, 401, 'sessions ended');
    await h.pool.query("UPDATE users SET totp_last_step = NULL WHERE username = 'boss'");
    assert.equal((await login(h.app, { username: 'boss', password: PASSWORD, recoveryCode: recoveryCodes[9]! })).statusCode, 401, 'old recovery code dead');
    assert.equal((await login(h.app, { username: 'boss', password: PASSWORD, otp: generateSync({ secret: secret! }) })).statusCode, 200, 'new secret works');
    assert.equal((await login(h.app, { username: 'boss', password: PASSWORD, recoveryCode: codes[0]! })).statusCode, 200, 'new code works');
    assert.equal((await lastAudit('totp_reset'))!.details.via, 'cli');
  });

  it('refuses a CS account (their 2FA is reset from the admin UI)', async () => {
    const res = await run('reset-super-admin-2fa', 'cs1');
    assert.notEqual(res.code, 0);
    assert.match(res.out, /super admin/i);
  });
});
