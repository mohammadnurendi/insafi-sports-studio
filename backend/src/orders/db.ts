import type { Pool, PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';

export type Row = RowDataPacket;
export type Result = { results: Row[]; meta: { changes: number } };

type Runner = Pick<Pool | PoolConnection, 'query'>;

/** A prepared statement: SQL + bound values, executed on whichever runner (pool or transaction) owns it. */
export class Statement {
  readonly sql: string;
  readonly args: unknown[];
  readonly #runner: Runner;

  constructor(runner: Runner, sql: string, args: unknown[] = []) {
    this.#runner = runner;
    this.sql = sql;
    this.args = args;
  }

  bind(...args: unknown[]): Statement {
    return new Statement(this.#runner, this.sql, args);
  }

  async all(): Promise<Result> {
    const [out] = await this.#runner.query<RowDataPacket[] | ResultSetHeader>(this.sql, this.args);
    return Array.isArray(out) ? { results: out, meta: { changes: 0 } } : { results: [], meta: { changes: out.affectedRows } };
  }

  async first(): Promise<Row | null> {
    return (await this.all()).results[0] ?? null;
  }

  /** Same as all(); named for statements whose rows are not needed. */
  run(): Promise<Result> {
    return this.all();
  }
}

/** Inside a transaction: prepared statements, plus raw `query` for helpers that write history/audit on the same connection. */
export type Tx = { prepare: (sql: string) => Statement; query: Pool['query'] };

/**
 * Thin D1-style wrapper over a MariaDB pool, so the ported order logic reads like the original.
 *
 * Concurrency model (replaces SQLite's single writer): every change that touches money for an order runs in a
 * transaction that first takes `SELECT ... FOR UPDATE` on that order row, so payments, status changes and edits of
 * the same order are serialized; different orders never block each other.
 */
export class OrderDb {
  readonly #pool: Pool;

  constructor(pool: Pool) {
    this.#pool = pool;
  }

  prepare(sql: string): Statement {
    return new Statement(this.#pool, sql);
  }

  /** Runs `work` in one READ COMMITTED transaction; commits on success, rolls back on any throw. */
  async transaction<T>(work: (tx: Tx) => Promise<T>, lockOrderId?: string): Promise<T> {
    const conn = await this.#pool.getConnection();
    try {
      await conn.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
      await conn.beginTransaction();
      try {
        if (lockOrderId) await conn.query('SELECT id FROM orders WHERE id = ? FOR UPDATE', [lockOrderId]);
        const result = await work({ prepare: (sql) => new Statement(conn, sql), query: conn.query.bind(conn) as Pool['query'] });
        await conn.commit();
        return result;
      } catch (error) {
        await conn.rollback();
        throw error;
      }
    } finally {
      conn.release();
    }
  }
}
