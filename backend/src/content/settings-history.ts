import type { ResultSetHeader } from 'mysql2/promise';
import { writeAudit } from '../audit.ts';
import type { Pool } from '../db.ts';
import { invalidatePublicContent } from './cache.ts';
import { configChanges, type PriceConfig } from './pricing.ts';

type Runner = Pick<Pool, 'query'>;

/**
 * After the price/order configuration was saved: keep an append-only copy (settings_revisions) and audit every relevant
 * difference with its old and new value. Pass the transaction's runner so the save, the copy and the audit entry commit
 * (or roll back) together. Used by "Simpan pengaturan", restoring an older revision, and the seed.
 */
export const recordSettingsSave = async (
  runner: Runner,
  entry: { actorUserId: number | null; ip: string | null; before: PriceConfig; after: PriceConfig; note: string; action: 'settings_updated' | 'settings_restored'; details?: Record<string, unknown> },
): Promise<number> => {
  const [result] = await runner.query<ResultSetHeader>(
    'INSERT INTO settings_revisions (config, created_by, created_at, note) VALUES (?, ?, UTC_TIMESTAMP(3), ?)',
    [JSON.stringify(entry.after), entry.actorUserId, entry.note.slice(0, 200)],
  );
  await writeAudit(runner, {
    actorUserId: entry.actorUserId,
    action: entry.action,
    entity: 'settings',
    entityId: 'config',
    ip: entry.ip,
    details: { revision: result.insertId, priceLabel: entry.after.priceLabel, changes: configChanges(entry.before, entry.after), ...entry.details },
  });
  invalidatePublicContent();
  return result.insertId;
};
