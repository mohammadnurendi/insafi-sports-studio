import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import type { Role, SessionUser } from './access.ts';
import { writeAudit } from './audit.ts';
import { totpKey, type Config } from './config.ts';
import type { Pool } from './db.ts';
import {
  burnPasswordCheck,
  checkTotp,
  decryptSecret,
  hashRecoveryCode,
  newSessionToken,
  SESSION_TOKEN_PATTERN,
  sha256,
  verifyPassword,
} from './security.ts';
import { registerLoginFailure } from './users.ts';

export const cookieNameFor = (config: Config): string =>
  // __Host- requires Secure, so plain http://localhost dev uses an unprefixed name.
  config.COOKIE_SECURE ? '__Host-insafi_sid' : 'insafi_sid';

export const createSessionStore = (pool: Pool, config: Config) => ({
  create: async (userId: number, ip: string, userAgent: string): Promise<string> => {
    const token = newSessionToken();
    await pool.query(
      `INSERT INTO sessions (token_hash, user_id, created_at, last_seen_at, expires_at, ip, user_agent)
       VALUES (?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3), UTC_TIMESTAMP(3) + INTERVAL ? HOUR, ?, ?)`,
      [sha256(token), userId, config.SESSION_ABSOLUTE_HOURS, ip, userAgent.slice(0, 255)],
    );
    return token;
  },

  /** Valid = not revoked, not past absolute expiry, not idle too long, and the account is still active. */
  authenticate: async (token: string): Promise<SessionUser | null> => {
    if (!SESSION_TOKEN_PATTERN.test(token)) return null;
    const tokenHash = sha256(token);
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT u.id, u.username, u.display_name, u.role, u.must_change_password
       FROM sessions s JOIN users u ON u.id = s.user_id
       WHERE s.token_hash = ? AND s.revoked_at IS NULL AND u.is_active = 1
         AND s.expires_at > UTC_TIMESTAMP(3)
         AND s.last_seen_at > UTC_TIMESTAMP(3) - INTERVAL ? MINUTE`,
      [tokenHash, config.SESSION_IDLE_MINUTES],
    );
    const row = rows[0];
    if (!row) return null;
    await pool.query('UPDATE sessions SET last_seen_at = UTC_TIMESTAMP(3) WHERE token_hash = ?', [tokenHash]);
    return { id: row.id, username: row.username, displayName: row.display_name, role: row.role as Role, mustChangePassword: row.must_change_password === 1 };
  },

  revoke: async (token: string): Promise<void> => {
    await pool.query('UPDATE sessions SET revoked_at = UTC_TIMESTAMP(3) WHERE token_hash = ? AND revoked_at IS NULL', [
      sha256(token),
    ]);
  },
});

export type SessionStore = ReturnType<typeof createSessionStore>;

export const LOGIN_RATE_LIMIT = { max: 10, timeWindow: '1 minute' } as const;

const loginBody = z.object({
  username: z.string().trim().toLowerCase().min(1).max(64),
  password: z.string().min(1).max(256),
  otp: z.string().trim().max(10).optional(),
  recoveryCode: z.string().trim().max(40).optional(),
});

type LoginRow = RowDataPacket & {
  id: number;
  username: string;
  display_name: string;
  role: Role;
  must_change_password: number;
  password_hash: string;
  totp_secret_enc: Buffer | null;
  totp_last_step: number | null;
  locked: number;
};

export const registerAuthRoutes = (app: FastifyInstance, pool: Pool, config: Config, sessions: SessionStore): void => {
  const cookieName = cookieNameFor(config);
  const key = totpKey(config);

  const registerFailure = (userId: number) => registerLoginFailure(pool, userId);

  const useTotp = async (user: LoginRow, otp: string): Promise<boolean> => {
    if (!user.totp_secret_enc) return false;
    const step = checkTotp(decryptSecret(key, user.totp_secret_enc), otp, user.totp_last_step);
    if (step === null) return false;
    // Conditional update makes "one code, one login" hold even for two concurrent requests.
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE users SET totp_last_step = ? WHERE id = ? AND (totp_last_step IS NULL OR totp_last_step < ?)',
      [step, user.id, step],
    );
    return result.affectedRows === 1;
  };

  const useRecoveryCode = async (userId: number, code: string): Promise<boolean> => {
    const [result] = await pool.query<ResultSetHeader>(
      'UPDATE recovery_codes SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND code_hash = ? AND used_at IS NULL',
      [userId, hashRecoveryCode(code)],
    );
    return result.affectedRows === 1;
  };

  app.post(
    '/api/admin/auth/login',
    { config: { access: 'public', rateLimit: LOGIN_RATE_LIMIT } },
    async (request: FastifyRequest, reply: FastifyReply) => {
      const parsed = loginBody.safeParse(request.body);
      if (!parsed.success) return reply.code(400).send({ error: 'invalid_body' });
      const { username, password, otp, recoveryCode } = parsed.data;

      const [rows] = await pool.query<LoginRow[]>(
        `SELECT id, username, display_name, role, must_change_password, password_hash, totp_secret_enc, totp_last_step,
                (locked_until IS NOT NULL AND locked_until > UTC_TIMESTAMP(3)) AS locked
         FROM users WHERE username = ? AND is_active = 1`,
        [username],
      );
      const user = rows[0];

      // One response for every failure, so callers cannot tell unknown, locked and wrong apart.
      const fail = async (reason: string) => {
        await writeAudit(pool, {
          actorUserId: user?.id ?? null,
          action: 'login_failed',
          ip: request.ip,
          details: { username, reason },
        });
        return reply.code(401).send({ error: 'invalid_credentials' });
      };

      if (!user) {
        await burnPasswordCheck(password);
        return fail('unknown_user');
      }
      if (user.locked) {
        await burnPasswordCheck(password);
        return fail('locked');
      }
      if (!(await verifyPassword(user.password_hash, password))) {
        await registerFailure(user.id);
        return fail('bad_password');
      }

      let usedRecoveryCode = false;
      if (user.role === 'super_admin' || user.totp_secret_enc) {
        if (!user.totp_secret_enc) return fail('totp_not_configured');
        if (!otp && !recoveryCode) return reply.code(401).send({ error: 'otp_required' });
        const ok = otp ? await useTotp(user, otp) : await useRecoveryCode(user.id, recoveryCode!);
        if (!ok) {
          await registerFailure(user.id);
          return fail(otp ? 'bad_otp' : 'bad_recovery_code');
        }
        usedRecoveryCode = !otp;
      }

      await pool.query('UPDATE users SET failed_login_count = 0, locked_until = NULL WHERE id = ?', [user.id]);
      const token = await sessions.create(user.id, request.ip, request.headers['user-agent'] ?? '');
      await writeAudit(pool, {
        actorUserId: user.id,
        action: 'login_success',
        ip: request.ip,
        details: usedRecoveryCode ? { recoveryCodeUsed: true } : undefined,
      });

      reply.setCookie(cookieName, token, {
        httpOnly: true,
        secure: config.COOKIE_SECURE,
        sameSite: 'lax',
        path: '/',
        maxAge: config.SESSION_ABSOLUTE_HOURS * 3600,
      });
      return {
        user: { id: user.id, username: user.username, displayName: user.display_name, role: user.role, mustChangePassword: user.must_change_password === 1 },
      };
    },
  );

  app.post('/api/admin/auth/logout', { config: { access: ['super_admin', 'cs'], allowTempPassword: true } }, async (request, reply) => {
    await sessions.revoke(request.sessionToken!);
    await writeAudit(pool, { actorUserId: request.user!.id, action: 'logout', ip: request.ip });
    reply.clearCookie(cookieName, { path: '/', secure: config.COOKIE_SECURE, httpOnly: true, sameSite: 'lax' });
    return { ok: true };
  });

  app.get('/api/admin/me', { config: { access: ['super_admin', 'cs'], allowTempPassword: true } }, async (request) => ({ user: request.user }));
};
