import type { FastifyInstance } from 'fastify';
import type { RowDataPacket } from 'mysql2/promise';
import type { Pool } from './db.ts';

export type AuditEntry = {
  actorUserId: number | null;
  action: string;
  entity?: string;
  entityId?: string | number;
  ip: string | null;
  details?: Record<string, unknown>;
};

// Append-only: the runtime DB account has only SELECT + INSERT on audit_log.
// Any runner with query(): the pool, or a transaction connection so the entry commits together with the change.
export const writeAudit = async (pool: Pick<Pool, 'query'>, entry: AuditEntry): Promise<void> => {
  await pool.query(
    `INSERT INTO audit_log (created_at, actor_user_id, action, entity, entity_id, ip, details)
     VALUES (UTC_TIMESTAMP(3), ?, ?, ?, ?, ?, ?)`,
    [
      entry.actorUserId,
      entry.action,
      entry.entity ?? null,
      entry.entityId === undefined ? null : String(entry.entityId),
      entry.ip,
      entry.details ? JSON.stringify(entry.details) : null,
    ],
  );
};

export const registerAuditRoutes = (app: FastifyInstance, pool: Pool): void => {
  app.get('/api/admin/audit-log', { config: { access: ['super_admin'] } }, async () => {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT a.id, a.created_at AS createdAt, a.actor_user_id AS actorUserId, u.username AS actorUsername,
              a.action, a.entity, a.entity_id AS entityId, a.ip, a.details
       FROM audit_log a LEFT JOIN users u ON u.id = a.actor_user_id
       ORDER BY a.id DESC LIMIT 100`,
    );
    return { entries: rows.map((r) => ({ ...r, details: typeof r.details === 'string' ? JSON.parse(r.details) : r.details })) };
  });
};
