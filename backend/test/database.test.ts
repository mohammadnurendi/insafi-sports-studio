import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { RowDataPacket } from 'mysql2/promise';
import { createPool, type Pool } from '../src/db.ts';
import { listMigrations, runMigrations } from '../src/migrate.ts';
import { config, resetDatabase } from './helpers.ts';

describe('migrations and DB privileges', () => {
  let app: Pool;

  before(async () => {
    await resetDatabase();
    app = createPool(config, 'app');
  });
  after(() => app.end());

  it('records every migration once; a second run applies nothing', async () => {
    const migrator = createPool(config, 'migrator');
    try {
      assert.deepEqual(await runMigrations(migrator, config), []);
      const [rows] = await migrator.query<RowDataPacket[]>('SELECT name FROM _migrations ORDER BY name');
      assert.deepEqual(rows.map((r) => r.name), await listMigrations());
    } finally {
      await migrator.end();
    }
  });

  it('runtime account can append to audit_log but never change or delete it', async () => {
    await app.query("INSERT INTO audit_log (created_at, action) VALUES (UTC_TIMESTAMP(3), 'test')");
    await assert.rejects(app.query("UPDATE audit_log SET action = 'x'"), { code: 'ER_TABLEACCESS_DENIED_ERROR' });
    await assert.rejects(app.query('DELETE FROM audit_log'), { code: 'ER_TABLEACCESS_DENIED_ERROR' });
  });

  it('runtime account cannot delete users, run DDL, or read the migration table', async () => {
    await assert.rejects(app.query('DELETE FROM users'), { code: 'ER_TABLEACCESS_DENIED_ERROR' });
    await assert.rejects(app.query('DROP TABLE sessions'), { code: 'ER_TABLEACCESS_DENIED_ERROR' });
    await assert.rejects(app.query('CREATE TABLE x (id INT)'), { code: 'ER_TABLEACCESS_DENIED_ERROR' });
    await assert.rejects(app.query('SELECT * FROM _migrations'), { code: 'ER_TABLEACCESS_DENIED_ERROR' });
  });

  it('runtime account cannot run several statements in one query', async () => {
    await assert.rejects(app.query('SELECT 1; SELECT 2'), { code: 'ER_PARSE_ERROR' });
  });
});
