import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import type { Role } from './access.ts';
import type { Pool } from './db.ts';
import { encryptSecret, hashPassword, hashRecoveryCode, passwordProblem } from './security.ts';

export const USERNAME_PATTERN = /^[a-z0-9._-]{3,64}$/;

export type NewUser = {
  username: string;
  displayName: string;
  role: Role;
  password: string;
  /** Base32 TOTP secret; required for super_admin (2FA is mandatory there). */
  totpSecret?: string;
  recoveryCodes?: string[];
  /** The password is temporary (generated for someone else): the user must replace it at first login. */
  mustChangePassword?: boolean;
};

/** Creates a user (with 2FA material if given) in one transaction. Throws on invalid input. */
export const createUser = async (pool: Pool, totpKey: Buffer, user: NewUser): Promise<number> => {
  if (!USERNAME_PATTERN.test(user.username)) throw new Error('Username: 3-64 chars, a-z 0-9 . _ -');
  const problem = passwordProblem(user.password, user.username);
  if (problem) throw new Error(problem);
  if (user.role === 'super_admin' && (!user.totpSecret || !user.recoveryCodes?.length)) {
    throw new Error('super_admin requires a TOTP secret and recovery codes');
  }

  const passwordHash = await hashPassword(user.password);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO users (username, display_name, role, password_hash, totp_secret_enc, must_change_password, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))`,
      [user.username, user.displayName, user.role, passwordHash, user.totpSecret ? encryptSecret(totpKey, user.totpSecret) : null, user.mustChangePassword ? 1 : 0],
    );
    for (const code of user.recoveryCodes ?? []) {
      await conn.query('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)', [result.insertId, hashRecoveryCode(code)]);
    }
    await conn.commit();
    return result.insertId;
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
};

const LOCK_AFTER_FAILURES = 5;

/**
 * Counts one failed proof of identity (login, or a password/code re-check inside a session). Timed, progressive
 * lock: 1, 2, 4 ... capped at 60 minutes. Returns true when the account is now locked.
 * Lock-time assignment comes first because MariaDB evaluates SET left to right with already-updated values.
 */
export const registerLoginFailure = async (pool: Pool, userId: number): Promise<boolean> => {
  await pool.query(
    `UPDATE users SET
       locked_until = IF(failed_login_count + 1 >= ?,
         UTC_TIMESTAMP(3) + INTERVAL LEAST(1 << LEAST(failed_login_count + 1 - ?, 6), 60) MINUTE,
         locked_until),
       failed_login_count = failed_login_count + 1
     WHERE id = ?`,
    [LOCK_AFTER_FAILURES, LOCK_AFTER_FAILURES, userId],
  );
  const [rows] = await pool.query<RowDataPacket[]>('SELECT locked_until > UTC_TIMESTAMP(3) AS locked FROM users WHERE id = ?', [userId]);
  return rows[0]?.locked === 1;
};

export const revokeSessions = (pool: Pool, userId: number, exceptTokenHash?: string) =>
  pool.query('UPDATE sessions SET revoked_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND revoked_at IS NULL AND token_hash <> ?', [
    userId,
    exceptTokenHash ?? '',
  ]);

type Target = RowDataPacket & { id: number; role: Role };
const findUser = async (pool: Pool, username: string): Promise<Target> => {
  const [rows] = await pool.query<Target[]>('SELECT id, role FROM users WHERE username = ?', [username]);
  if (!rows[0]) throw new Error(`User "${username}" tidak ditemukan.`);
  return rows[0];
};

/** Server-side recovery (CLI): clears the login lock of any account. */
export const unlockUser = async (pool: Pool, username: string): Promise<number> => {
  const user = await findUser(pool, username);
  await pool.query('UPDATE users SET failed_login_count = 0, locked_until = NULL, updated_at = UTC_TIMESTAMP(3) WHERE id = ?', [user.id]);
  return user.id;
};

/**
 * Server-side recovery (CLI) for a super admin who lost the authenticator: new secret and recovery codes, old ones
 * dead, every session ended, lock cleared. CS accounts are reset from the admin UI instead.
 */
export const resetSuperAdmin2fa = async (pool: Pool, totpKey: Buffer, username: string, secret: string, codes: string[]): Promise<number> => {
  const user = await findUser(pool, username);
  if (user.role !== 'super_admin') throw new Error(`"${username}" bukan super admin. 2FA CS direset dari halaman Pengguna.`);
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    await conn.query(
      `UPDATE users SET totp_secret_enc = ?, totp_last_step = NULL, failed_login_count = 0, locked_until = NULL,
              updated_at = UTC_TIMESTAMP(3) WHERE id = ?`,
      [encryptSecret(totpKey, secret), user.id],
    );
    await conn.query('UPDATE recovery_codes SET used_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND used_at IS NULL', [user.id]);
    for (const code of codes) await conn.query('INSERT INTO recovery_codes (user_id, code_hash) VALUES (?, ?)', [user.id, hashRecoveryCode(code)]);
    await conn.query('UPDATE sessions SET revoked_at = UTC_TIMESTAMP(3) WHERE user_id = ? AND revoked_at IS NULL', [user.id]);
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
  return user.id;
};
