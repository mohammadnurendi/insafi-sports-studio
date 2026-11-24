// Pure logic: no database needed.
import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { describe, it } from 'node:test';
import { loggableError } from '../src/app.ts';
import { loadConfig } from '../src/config.ts';
import {
  decryptSecret,
  encryptSecret,
  hashPassword,
  hashRecoveryCode,
  newRecoveryCodes,
  passwordProblem,
  verifyPassword,
} from '../src/security.ts';
import { config } from './helpers.ts';

describe('config', () => {
  it('fails on a missing variable and names it without echoing secret values', () => {
    const env = { ...process.env, DB_APP_PASSWORD: undefined };
    assert.throws(() => loadConfig(env), /DB_APP_PASSWORD/);
    try {
      loadConfig({ ...process.env, DB_MIGRATOR_PASSWORD: 'short' });
    } catch (error) {
      assert.ok(!String(error).includes(process.env.DB_APP_PASSWORD!), 'must not leak other secrets');
    }
  });

  it('refuses production without secure cookies', () => {
    assert.throws(() => loadConfig({ ...process.env, NODE_ENV: 'production', COOKIE_SECURE: 'false' }), /COOKIE_SECURE/);
  });

  it('rejects a TOTP key that is not 32 bytes and an origin with a path', () => {
    assert.throws(() => loadConfig({ ...process.env, TOTP_ENC_KEY: Buffer.alloc(16).toString('base64') }), /TOTP_ENC_KEY/);
    assert.throws(() => loadConfig({ ...process.env, ALLOWED_ORIGIN: 'http://localhost:3100/admin' }), /ALLOWED_ORIGIN/);
  });
});

describe('passwords', () => {
  it('hashes with argon2id at OWASP parameters and verifies', async () => {
    const h = await hashPassword('correct-horse-battery-staple');
    assert.match(h, /^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    assert.equal(await verifyPassword(h, 'correct-horse-battery-staple'), true);
    assert.equal(await verifyPassword(h, 'wrong-horse-battery-staple'), false);
    assert.equal(await verifyPassword('not-a-hash', 'x'), false);
  });

  it('rejects passwords from the bundled breached-password list, in any letter case', () => {
    for (const leaked of ['startfinding', '123qweasdzxc', 'StartFinding']) {
      assert.match(passwordProblem(leaked, 'boss') ?? 'accepted', /umum/, leaked);
    }
    assert.match(passwordProblem('insafisports123', 'boss')!, /umum/, 'brand-specific entries still apply');
  });

  it('bundled list holds only lowercase, unique entries of 12-256 chars, under 1 MB', async () => {
    const file = new URL('../resources/common-passwords.txt', import.meta.url);
    const bytes = (await stat(file)).size;
    const entries = (await readFile(file, 'utf8')).split('\n').filter(Boolean);
    assert.ok(bytes < 1_000_000, `${bytes} bytes`);
    assert.ok(entries.length > 20_000, `${entries.length} entries`);
    assert.equal(new Set(entries).size, entries.length);
    for (const e of entries) assert.ok(e.length >= 12 && e.length <= 256 && e === e.toLowerCase(), e);
  });

  it('enforces the policy', () => {
    assert.match(passwordProblem('short-pass1', 'boss')!, /minimal 12/);
    assert.match(passwordProblem('Password1234', 'boss')!, /umum/);
    assert.match(passwordProblem('my-boss-password', 'boss')!, /username/);
    assert.match(passwordProblem('aaaaaaaabbbbbb', 'boss')!, /mudah/);
    assert.equal(passwordProblem('correct-horse-battery-staple', 'boss'), null);
  });
});

describe('error logging', () => {
  it('never logs the SQL text of a database error (it carries bound values such as hashes)', () => {
    const dbError = Object.assign(new Error("Duplicate entry 'x' for key 'PRIMARY'"), {
      code: 'ER_DUP_ENTRY', errno: 1062, sqlState: '23000',
      sql: "UPDATE users SET password_hash = '$argon2id$v=19$secret' WHERE id = 1",
    });
    const logged = loggableError(dbError);
    assert.equal(logged.code, 'ER_DUP_ENTRY');
    assert.equal(logged.errno, 1062);
    assert.ok(!JSON.stringify(logged).includes('argon2id'), JSON.stringify(logged));
    assert.equal(loggableError('plain').message, 'plain');
  });
});

describe('2FA material', () => {
  it('encrypts TOTP secrets with authenticated encryption', () => {
    const key = Buffer.from(config.TOTP_ENC_KEY, 'base64');
    const blob = encryptSecret(key, 'JBSWY3DPEHPK3PXP');
    assert.ok(!blob.includes(Buffer.from('JBSWY3DPEHPK3PXP')));
    assert.equal(decryptSecret(key, blob), 'JBSWY3DPEHPK3PXP');
    blob[blob.length - 1]! ^= 1;
    assert.throws(() => decryptSecret(key, blob), 'tampered ciphertext must fail');
    assert.throws(() => decryptSecret(Buffer.alloc(32), encryptSecret(key, 'x')), 'wrong key must fail');
  });

  it('makes 10 distinct recovery codes, matched regardless of case and dashes', () => {
    const codes = newRecoveryCodes();
    assert.equal(new Set(codes).size, 10);
    for (const c of codes) assert.match(c, /^[0-9a-f]{5}(-[0-9a-f]{5}){3}$/);
    assert.equal(hashRecoveryCode(codes[0]!.toUpperCase().replaceAll('-', ' ')), hashRecoveryCode(codes[0]!));
  });
});
