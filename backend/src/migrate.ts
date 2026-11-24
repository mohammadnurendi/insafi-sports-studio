import { readdir, readFile } from 'node:fs/promises';
import type { RowDataPacket } from 'mysql2/promise';
import { loadConfig, type Config } from './config.ts';
import { createPool, type Pool } from './db.ts';

const migrationsDir = new URL('../migrations/', import.meta.url);
const FILE_NAME = /^(\d{3})_[a-z0-9_]+\.sql$/;

export const listMigrations = async (): Promise<string[]> => {
  const files = (await readdir(migrationsDir)).filter((f) => FILE_NAME.test(f)).sort();
  const numbers = files.map((f) => f.slice(0, 3));
  const duplicate = numbers.find((n, i) => numbers.indexOf(n) !== i);
  if (duplicate) throw new Error(`Two migrations share number ${duplicate}`);
  return files;
};

/** Applies pending migrations in order. Must run as the migrator user (needs DDL + GRANT OPTION). */
export const runMigrations = async (pool: Pool, config: Config): Promise<string[]> => {
  // The runner's own bookkeeping table is the one CREATE TABLE allowed outside migration files.
  await pool.query(
    'CREATE TABLE IF NOT EXISTS _migrations (name VARCHAR(255) PRIMARY KEY, applied_at DATETIME(3) NOT NULL) ENGINE=InnoDB',
  );
  const [rows] = await pool.query<RowDataPacket[]>('SELECT name FROM _migrations');
  const done = new Set(rows.map((r) => String(r.name)));
  // Grant host = DB_HOST: the app account must be created for the host it connects from (127.0.0.1).
  const appAccount = `'${config.DB_APP_USER}'@'${config.DB_HOST}'`;

  const applied: string[] = [];
  for (const file of await listMigrations()) {
    if (done.has(file)) continue;
    const sql = (await readFile(new URL(file, migrationsDir), 'utf8')).replaceAll('{{app_account}}', appAccount);
    // MariaDB auto-commits DDL, so a failing file can be half-applied: fix it by hand, then rerun.
    await pool.query(sql);
    await pool.query('INSERT INTO _migrations (name, applied_at) VALUES (?, UTC_TIMESTAMP(3))', [file]);
    applied.push(file);
  }
  return applied;
};

if (import.meta.main) {
  const config = loadConfig();
  const pool = createPool(config, 'migrator');
  try {
    const applied = await runMigrations(pool, config);
    console.log(applied.length ? `Applied: ${applied.join(', ')}` : 'Nothing to apply.');
  } finally {
    await pool.end();
  }
}
