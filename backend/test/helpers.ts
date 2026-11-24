import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import type { RowDataPacket } from 'mysql2/promise';
import { generateSync } from 'otplib';
import { buildApp } from '../src/app.ts';
import { loadConfig, totpKey, type Config } from '../src/config.ts';
import { createPool, type Pool } from '../src/db.ts';
import { runMigrations } from '../src/migrate.ts';
import { newRecoveryCodes, newTotpSecret } from '../src/security.ts';
import { createUser } from '../src/users.ts';

export const config: Config = loadConfig();

/** Drops every table in the test DB and re-runs all migrations. Refuses to touch a non-test database. */
export const resetDatabase = async (): Promise<void> => {
  if (config.NODE_ENV !== 'test' || !config.DB_NAME.endsWith('_test')) {
    throw new Error(`Refusing to reset ${config.DB_NAME}: tests need NODE_ENV=test and a *_test database`);
  }
  const migrator = createPool(config, 'migrator');
  try {
    const conn = await migrator.getConnection();
    const [tables] = await conn.query<RowDataPacket[]>(
      'SELECT table_name AS t FROM information_schema.tables WHERE table_schema = DATABASE()',
    );
    await conn.query('SET FOREIGN_KEY_CHECKS = 0');
    for (const { t } of tables) await conn.query(`DROP TABLE \`${t}\``);
    await conn.query('SET FOREIGN_KEY_CHECKS = 1');
    conn.release();
    await runMigrations(migrator, config);
  } finally {
    await migrator.end();
  }
};

export const PASSWORD = 'correct-horse-battery-staple';
export const totpSecret = newTotpSecret();
export const recoveryCodes = newRecoveryCodes();

export type Harness = { app: FastifyInstance; pool: Pool; dataDir: string; close: () => Promise<void> };

/** Fresh schema + one super admin ("boss", with 2FA) + one CS ("cs1"), and an app using the runtime account. */
export const setup = async (overrides: Partial<Config> = {}): Promise<Harness> => {
  await resetDatabase();
  const pool = createPool(config, 'app');
  const key = totpKey(config);
  await createUser(pool, key, { username: 'boss', displayName: 'Boss', role: 'super_admin', password: PASSWORD, totpSecret, recoveryCodes });
  await createUser(pool, key, { username: 'cs1', displayName: 'CS Satu', role: 'cs', password: PASSWORD });
  // Uploaded files go to a private temp folder per run, never into the dev data directory.
  const dataDir = await mkdtemp(join(tmpdir(), 'insafi-test-'));
  const app = await buildApp({ ...config, DATA_DIR: dataDir, ...overrides }, pool);
  return { app, pool, dataDir, close: async () => { await app.close(); await pool.end(); await rm(dataDir, { recursive: true, force: true }); } };
};

export const totpNow = (): string => generateSync({ secret: totpSecret });

let ipCounter = 0;
/** A distinct client IP per call site, so the per-IP login limit does not bleed between tests. */
export const freshIp = (): string => `10.0.${Math.floor(++ipCounter / 250)}.${(ipCounter % 250) + 1}`;

export const login = (app: FastifyInstance, body: Record<string, string>, ip = freshIp()) =>
  app.inject({
    method: 'POST',
    url: '/api/admin/auth/login',
    remoteAddress: ip,
    headers: { origin: config.ALLOWED_ORIGIN, 'content-type': 'application/json' },
    payload: body,
  });

/** Logs in and returns the "name=value" cookie header for follow-up requests. */
export const sessionCookie = async (app: FastifyInstance, body: Record<string, string>): Promise<string> => {
  const res = await login(app, body);
  if (res.statusCode !== 200) throw new Error(`login failed: ${res.statusCode} ${res.body}`);
  const cookie = res.cookies[0]!;
  return `${cookie.name}=${cookie.value}`;
};
