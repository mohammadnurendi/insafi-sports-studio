import { randomBytes } from 'node:crypto';
import type { FastifyInstance, FastifyReply } from 'fastify';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import { writeAudit } from './audit.ts';
import { totpKey, type Config } from './config.ts';
import type { Pool } from './db.ts';
import {
  checkTotp,
  decryptSecret,
  encryptSecret,
  hashPassword,
  hashRecoveryCode,
  newRecoveryCodes,
  newTotpSecret,
  passwordProblem,
  sha256,
  totpUri,
  verifyPassword,
} from './security.ts';
import { createUser, registerLoginFailure, revokeSessions as revokeUserSessions, USERNAME_PATTERN } from './users.ts';

const BOTH = ['super_admin', 'cs'] as const;
const SUPER = ['super_admin'] as const;
const SENSITIVE_LIMIT = { max: 10, timeWindow: '1 minute' } as const;

/** Generated passwords are never shown twice; retried until they pass the same rules as typed ones. */
const generatePassword = (username: string): string => {
  for (;;) {
    const candidate = randomBytes(15).toString('base64url');
    if (!passwordProblem(candidate, username)) return candidate;
  }
};

const createBody = z.object({
  username: z.string().trim().toLowerCase().regex(USERNAME_PATTERN),
  displayName: z.string().trim().min(1).max(120),
});
const patchBody = z.object({ displayName: z.string().trim().min(1).max(120).optional(), isActive: z.boolean().optional() });
const changePasswordBody = z.object({ currentPassword: z.string().min(1).max(256), newPassword: z.string().min(1).max(256) });
const enableTotpBody = z.object({
  password: z.string().min(1).max(256),
  secret: z.string().regex(/^[A-Z2-7]{16,64}$/),
  otp: z.string().regex(/^\d{6}$/),
});
const recoveryBody = z.object({ password: z.string().min(1).max(256), otp: z.string().regex(/^\d{6}$/) });
const idParams = z.object({ id: z.coerce.number().int().positive() });

type UserRow = RowDataPacket & {
  id: number;
  username: string;
  display_name: string;
  role: 'super_admin' | 'cs';
  is_active: number;
  must_change_password: number;
  password_hash: string;
  totp_secret_enc: Buffer | null;
  totp_last_step: number | null;
  locked: number;
  created_at: string;
};

export const registerAccountRoutes = (app: FastifyInstance, pool: Pool, config: Config): void => {
  const key = totpKey(config);

  const revokeSessions = (userId: number, exceptTokenHash?: string) => revokeUserSessions(pool, userId, exceptTokenHash);

  /** A wrong password or code inside a session counts like a failed login; if that locks the account, the session ends. */
  const recheckFailed = async (reply: FastifyReply, userId: number, error: string) => {
    if (await registerLoginFailure(pool, userId)) {
      await revokeSessions(userId);
      return reply.code(401).send({ error: 'unauthenticated' });
    }
    return reply.code(400).send({ error });
  };

  const loadUser = async (id: number): Promise<UserRow | undefined> => {
    const [rows] = await pool.query<UserRow[]>(
      `SELECT id, username, display_name, role, is_active, must_change_password, password_hash, totp_secret_enc, totp_last_step,
              (locked_until IS NOT NULL AND locked_until > UTC_TIMESTAMP(3)) AS locked, created_at
       FROM users WHERE id = ?`,
      [id],
    );
    return rows[0];
  };

  const publicUser = (u: UserRow) => ({
    id: u.id,
    username: u.username,
    displayName: u.display_name,
    role: u.role,
    isActive: u.is_active === 1,
    mustChangePassword: u.must_change_password === 1,
    has2fa: u.totp_secret_enc !== null,
    locked: u.locked === 1,
    createdAt: u.created_at,
  });

  /** One TOTP code, one use: the conditional update stops two concurrent requests from sharing a code. */
  const consumeTotp = async (user: UserRow, otp: string): Promise<boolean> => {
    if (!user.totp_secret_enc) return false;
    const step = checkTotp(decryptSecret(key, user.totp_secret_enc), otp, user.totp_last_step);
    if (step === null) return false;
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE users SET totp_last_step = ? WHERE id = ? AND (totp_last_step IS NULL OR totp_last_step < ?)',
      [step, user.id, step],
    );
    return result.affectedRows === 1;
  };

  const badBody = (reply: FastifyReply) => reply.code(400).send({ error: 'invalid_body' });

  // ---- super admin: manage accounts -------------------------------------------------------------------------

  app.get('/api/admin/users', { config: { access: SUPER } }, async () => {
    const [rows] = await pool.query<UserRow[]>(
      `SELECT id, username, display_name, role, is_active, must_change_password, totp_secret_enc,
              (locked_until IS NOT NULL AND locked_until > UTC_TIMESTAMP(3)) AS locked, created_at
       FROM users ORDER BY role, username`,
    );
    return { users: rows.map(publicUser) };
  });

  // Only CS accounts are created here. A super admin is created once with the CLI (it needs 2FA from the first second).
  app.post('/api/admin/users', { config: { access: SUPER } }, async (request, reply) => {
    const body = createBody.safeParse(request.body);
    if (!body.success) return badBody(reply);
    const password = generatePassword(body.data.username);
    try {
      const id = await createUser(pool, key, { ...body.data, role: 'cs', password, mustChangePassword: true });
      await writeAudit(pool, { actorUserId: request.user!.id, action: 'user_created', entity: 'user', entityId: id, ip: request.ip, details: { role: 'cs' } });
      return reply.code(201).send({ user: publicUser((await loadUser(id))!), temporaryPassword: password });
    } catch (error) {
      if ((error as { code?: string }).code === 'ER_DUP_ENTRY') return reply.code(409).send({ error: 'username_taken' });
      throw error;
    }
  });

  app.patch('/api/admin/users/:id', { config: { access: SUPER } }, async (request, reply) => {
    const params = idParams.safeParse(request.params);
    const body = patchBody.safeParse(request.body);
    if (!params.success || !body.success) return badBody(reply);
    const target = await loadUser(params.data.id);
    if (!target) return reply.code(404).send({ error: 'not_found' });
    const { displayName, isActive } = body.data;
    // Locking yourself out would leave nobody able to manage accounts.
    if (isActive === false && target.id === request.user!.id) return reply.code(409).send({ error: 'cannot_deactivate_self' });
    // One super admin must not be able to shut out another; that is done on the server with the CLI.
    if (isActive === false && target.role === 'super_admin') return reply.code(409).send({ error: 'use_cli_for_super_admin' });
    await pool.query(
      'UPDATE users SET display_name = COALESCE(?, display_name), is_active = COALESCE(?, is_active), updated_at = UTC_TIMESTAMP(3) WHERE id = ?',
      [displayName ?? null, isActive === undefined ? null : isActive ? 1 : 0, target.id],
    );
    if (isActive === false) await revokeSessions(target.id);
    await writeAudit(pool, {
      actorUserId: request.user!.id,
      action: isActive === undefined ? 'user_updated' : isActive ? 'user_activated' : 'user_deactivated',
      entity: 'user',
      entityId: target.id,
      ip: request.ip,
    });
    return { user: publicUser((await loadUser(target.id))!) };
  });

  app.post('/api/admin/users/:id/reset-password', { config: { access: SUPER, rateLimit: SENSITIVE_LIMIT } }, async (request, reply) => {
    const params = idParams.safeParse(request.params);
    if (!params.success) return badBody(reply);
    const target = await loadUser(params.data.id);
    if (!target) return reply.code(404).send({ error: 'not_found' });
    if (target.id === request.user!.id) return reply.code(409).send({ error: 'use_change_password' });
    if (target.role === 'super_admin') return reply.code(409).send({ error: 'use_cli_for_super_admin' });
    const password = generatePassword(target.username);
    await pool.query(
      `UPDATE users SET password_hash = ?, must_change_password = 1, failed_login_count = 0, locked_until = NULL,
              updated_at = UTC_TIMESTAMP(3) WHERE id = ?`,
      [await hashPassword(password), target.id],
    );
    await revokeSessions(target.id);
    await writeAudit(pool, { actorUserId: request.user!.id, action: 'password_reset', entity: 'user', entityId: target.id, ip: request.ip });
    return { temporaryPassword: password };
  });

  // For a CS who lost the phone. A super admin keeps 2FA mandatory, so it can only be replaced through the CLI.
  app.post('/api/admin/users/:id/reset-2fa', { config: { access: SUPER, rateLimit: SENSITIVE_LIMIT } }, async (request, reply) => {
    const params = idParams.safeParse(request.params);
    if (!params.success) return badBody(reply);
    const target = await loadUser(params.data.id);
    if (!target) return reply.code(404).send({ error: 'not_found' });
    if (target.role !== 'cs') return reply.code(409).send({ error: 'super_admin_2fa_is_mandatory' });
    await pool.query('UPDATE users SET totp_secret_enc = NULL, totp_last_step = NULL, updated_at = UTC_TIMESTAMP(3) WHERE id = ?', [target.id]);
    await pool.query('UPDATE recovery_codes SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND used_at IS NULL', [target.id]);
    await revokeSessions(target.id);
    await writeAudit(pool, { actorUserId: request.user!.id, action: 'totp_reset', entity: 'user', entityId: target.id, ip: request.ip });
    return { ok: true };
  });

  // ---- every signed-in user: own password and 2FA --------------------------------------------------------------

  app.post(
    '/api/admin/me/password',
    { config: { access: BOTH, allowTempPassword: true, rateLimit: SENSITIVE_LIMIT } },
    async (request, reply) => {
      const body = changePasswordBody.safeParse(request.body);
      if (!body.success) return badBody(reply);
      const me = request.user!;
      const user = (await loadUser(me.id))!;
      if (!(await verifyPassword(user.password_hash, body.data.currentPassword))) {
        await writeAudit(pool, { actorUserId: me.id, action: 'password_change_failed', ip: request.ip });
        return recheckFailed(reply, me.id, 'wrong_current_password');
      }
      const problem = passwordProblem(body.data.newPassword, me.username);
      if (problem) return reply.code(400).send({ error: 'weak_password', message: problem });
      if (body.data.newPassword === body.data.currentPassword) {
        return reply.code(400).send({ error: 'weak_password', message: 'Password baru harus berbeda dari yang lama.' });
      }
      await pool.query('UPDATE users SET password_hash = ?, must_change_password = 0, updated_at = UTC_TIMESTAMP(3) WHERE id = ?', [
        await hashPassword(body.data.newPassword),
        me.id,
      ]);
      // Other devices are signed out; this one stays. A stolen session must not survive a password change.
      await revokeSessions(me.id, sha256(request.sessionToken!));
      await writeAudit(pool, { actorUserId: me.id, action: 'password_changed', entity: 'user', entityId: me.id, ip: request.ip });
      return { ok: true };
    },
  );

  app.get('/api/admin/me/security', { config: { access: BOTH } }, async (request) => {
    const user = (await loadUser(request.user!.id))!;
    const [codes] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM recovery_codes WHERE user_id = ? AND used_at IS NULL', [user.id]);
    return { has2fa: user.totp_secret_enc !== null, recoveryCodesLeft: Number(codes[0]!.n), twoFactorRequired: user.role === 'super_admin' };
  });

  app.post('/api/admin/me/2fa/new', { config: { access: BOTH, rateLimit: SENSITIVE_LIMIT } }, async (request, reply) => {
    const user = (await loadUser(request.user!.id))!;
    if (user.totp_secret_enc) return reply.code(409).send({ error: 'already_enabled' });
    const secret = newTotpSecret();
    return { secret, uri: totpUri(secret, user.username) };
  });

  app.post('/api/admin/me/2fa/enable', { config: { access: BOTH, rateLimit: SENSITIVE_LIMIT } }, async (request, reply) => {
    const body = enableTotpBody.safeParse(request.body);
    if (!body.success) return badBody(reply);
    const user = (await loadUser(request.user!.id))!;
    if (user.totp_secret_enc) return reply.code(409).send({ error: 'already_enabled' });
    if (!(await verifyPassword(user.password_hash, body.data.password))) return recheckFailed(reply, user.id, 'wrong_current_password');
    // Proof that the authenticator app really holds this secret, before it becomes a login requirement.
    // A typo here is about the new secret, not the account's credentials, so it is not counted toward the lock.
    const step = checkTotp(body.data.secret, body.data.otp, null);
    if (step === null) return reply.code(400).send({ error: 'bad_otp' });
    const codes = newRecoveryCodes();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      // Conditional: of two simultaneous enables only one may store its secret and codes.
      const [set] = await conn.query<ResultSetHeader>(
        'UPDATE users SET totp_secret_enc = ?, totp_last_step = ?, updated_at = UTC_TIMESTAMP(3) WHERE id = ? AND totp_secret_enc IS NULL',
        [encryptSecret(key, body.data.secret), step, user.id],
      );
      if (set.affectedRows !== 1) {
        await conn.rollback();
        return reply.code(409).send({ error: 'already_enabled' });
      }
      for (const code of codes) await conn.query('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)', [user.id, hashRecoveryCode(code)]);
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
    await writeAudit(pool, { actorUserId: user.id, action: 'totp_enabled', entity: 'user', entityId: user.id, ip: request.ip });
    return { recoveryCodes: codes };
  });

  app.post('/api/admin/me/2fa/recovery-codes', { config: { access: BOTH, rateLimit: SENSITIVE_LIMIT } }, async (request, reply) => {
    const body = recoveryBody.safeParse(request.body);
    if (!body.success) return badBody(reply);
    const user = (await loadUser(request.user!.id))!;
    if (!user.totp_secret_enc) return reply.code(409).send({ error: '2fa_not_enabled' });
    if (!(await verifyPassword(user.password_hash, body.data.password))) return recheckFailed(reply, user.id, 'wrong_current_password');
    if (!(await consumeTotp(user, body.data.otp))) return recheckFailed(reply, user.id, 'bad_otp');
    const codes = newRecoveryCodes();
    const conn = await pool.getConnection();
    try {
      await conn.beginTransaction();
      await conn.query('UPDATE recovery_codes SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND used_at IS NULL', [user.id]);
      for (const code of codes) await conn.query('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)', [user.id, hashRecoveryCode(code)]);
      await conn.commit();
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      conn.release();
    }
    await writeAudit(pool, { actorUserId: user.id, action: 'recovery_codes_regenerated', entity: 'user', entityId: user.id, ip: request.ip });
    return { recoveryCodes: codes };
  });
};
