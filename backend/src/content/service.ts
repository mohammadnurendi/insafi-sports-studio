import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { randomUUID } from 'node:crypto';
import type { Pool } from '../db.ts';
import { publicImage } from '../media/routes.ts';
import { OrderDb } from '../orders/db.ts';
import * as orders from '../orders/service.js';
import { invalidatePublicContent } from './cache.ts';
import { publicPricing, type PriceConfig } from './pricing.ts';
import { CONTENT_TYPES, MAX_ITEMS, mediaIdsOf, schemas, SLUG, type ContentType } from './schemas.ts';

export class ContentError extends Error {
  readonly status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

type Runner = Pick<Pool | PoolConnection, 'query'>;
type ItemRow = RowDataPacket & {
  id: string; type: ContentType; slug: string; sort_order: number; latest_revision: number; published_revision: number | null;
  published_at: Date | null; unpublished_at: Date | null; archived_at: Date | null; updated_at: Date;
};
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- content documents are validated by the zod schemas
type Doc = Record<string, any>;

const isType = (t: unknown): t is ContentType => typeof t === 'string' && (CONTENT_TYPES as readonly string[]).includes(t);
const json = (v: unknown): Doc => (typeof v === 'string' ? JSON.parse(v) : (v as Doc));

const statusOf = (r: ItemRow) =>
  r.archived_at ? 'archived'
    : r.published_revision === null ? (r.unpublished_at ? 'unpublished' : 'draft')
    : r.published_revision === r.latest_revision ? 'published' : 'changed';

const itemDto = (r: ItemRow) => ({
  id: r.id, type: r.type, slug: r.slug, sortOrder: r.sort_order, latestRevision: r.latest_revision, publishedRevision: r.published_revision,
  publishedAt: r.published_at, archived: r.archived_at !== null, updatedAt: r.updated_at, status: statusOf(r),
});

export const createContentService = (pool: Pool, maxPublicBytes: number) => {
  const orderDb = new OrderDb(pool);
  const priceConfig = async (): Promise<PriceConfig> => (await orders.getConfig(orderDb)) as PriceConfig;

  const parse = (type: ContentType, raw: unknown): Doc => {
    const result = schemas[type].safeParse(raw);
    if (!result.success) {
      throw new ContentError(result.error.issues.slice(0, 5).map((i) => `${i.path.join('.') || 'data'}: ${i.message}`).join('; '));
    }
    return result.data as Doc;
  };

  /** Referenced images must be live in the media library; a material must exist in the price configuration. */
  const checkReferences = async (runner: Runner, data: Doc) => {
    const ids = mediaIdsOf(data);
    if (ids.length) {
      const [rows] = await runner.query<RowDataPacket[]>('SELECT id FROM media WHERE id IN (?) AND deleted_at IS NULL', [ids]);
      if (rows.length !== ids.length) throw new ContentError('Ada gambar yang sudah dihapus dari pustaka media. Pilih gambar lain.');
    }
    if (data.materialId && !(await priceConfig()).materials.some((m) => m.id === data.materialId)) {
      throw new ContentError(`Bahan "${data.materialId}" tidak ada di Pengaturan harga.`);
    }
  };

  const findItem = async (runner: Runner, id: string, lock = false): Promise<ItemRow> => {
    const [rows] = await runner.query<ItemRow[]>(`SELECT * FROM content_items WHERE id = ?${lock ? ' FOR UPDATE' : ''}`, [id]);
    if (!rows[0]) throw new ContentError('Konten tidak ditemukan.', 404);
    return rows[0];
  };

  const revisionData = async (runner: Runner, id: string, revision: number): Promise<Doc> => {
    const [rows] = await runner.query<RowDataPacket[]>('SELECT data FROM content_revisions WHERE item_id = ? AND revision = ?', [id, revision]);
    if (!rows[0]) throw new ContentError('Versi tidak ditemukan.', 404);
    return json(rows[0].data);
  };

  /** Live items of a type may not exceed MAX_ITEMS; FOR UPDATE serialises concurrent creates of that type. */
  const assertBelowCap = async (conn: PoolConnection, type: ContentType) => {
    const [rows] = await conn.query<RowDataPacket[]>('SELECT id FROM content_items WHERE type = ? AND archived_at IS NULL FOR UPDATE', [type]);
    if (rows.length >= MAX_ITEMS[type]) throw new ContentError(`Maksimal ${MAX_ITEMS[type]} entri untuk jenis ini.`);
  };

  const inTransaction = async <T>(work: (conn: PoolConnection) => Promise<T>, { publishing = false } = {}): Promise<T> => {
    const conn = await pool.getConnection();
    try {
      // Publishing: one at a time and READ COMMITTED, so the payload-size check sees what other publishes committed.
      if (publishing) {
        const [[lock]] = await conn.query<RowDataPacket[]>("SELECT GET_LOCK('insafi_content_publish', 10) AS ok");
        if (lock?.ok !== 1) throw new ContentError('Penerbitan lain sedang berjalan. Coba lagi.', 409);
        await conn.query('SET TRANSACTION ISOLATION LEVEL READ COMMITTED');
      }
      await conn.beginTransaction();
      const result = await work(conn);
      await conn.commit();
      return result;
    } catch (error) {
      await conn.rollback();
      throw error;
    } finally {
      if (publishing) await conn.query("SELECT RELEASE_LOCK('insafi_content_publish')").catch(() => {});
      conn.release();
    }
  };

  /**
   * The website's whole view of the content: published revisions (or the newest drafts for the admin preview), images
   * resolved to public URLs, prices projected from the order configuration. No ids, revisions, authors or drafts.
   */
  const buildPayload = async (runner: Runner, { drafts }: { drafts: boolean }) => {
    const [rows] = await runner.query<RowDataPacket[]>(
      `SELECT i.type, i.slug, r.data FROM content_items i
       JOIN content_revisions r ON r.item_id = i.id AND r.revision = ${drafts ? 'i.latest_revision' : 'i.published_revision'}
       WHERE i.archived_at IS NULL ORDER BY i.type, i.sort_order, i.slug`,
    );
    const entries = rows.map((r) => ({ type: r.type as ContentType, slug: r.slug as string, data: json(r.data) }));
    const ids = [...new Set(entries.flatMap((e) => mediaIdsOf(e.data)))];
    const media = new Map<string, ReturnType<typeof publicImage>>();
    if (ids.length) {
      const [m] = await runner.query<RowDataPacket[]>('SELECT * FROM media WHERE id IN (?) AND deleted_at IS NULL', [ids]);
      for (const row of m) media.set(row.id, publicImage(row));
    }
    const images = (list: Doc[]) => list.filter((x) => media.has(x.mediaId)).map(({ mediaId, ...rest }) => ({ ...rest, ...media.get(mediaId)! }));
    const of = (type: ContentType) => entries.filter((e) => e.type === type);

    const productSlugs = new Set(of('product').map((e) => e.slug));
    const pricing = publicPricing(await priceConfig());
    const materialIds = new Set(pricing.materials.map((m) => m.id));
    const materialContent = new Map(of('material').map((e) => [e.data.materialId, e.data]));
    const page = (d: Doc) => ({ ...d, hero: d.hero && media.has(d.hero.mediaId) ? images([d.hero])[0] : null, gallery: images(d.gallery) });

    return {
      contact: of('contact')[0]?.data ?? null,
      pages: Object.fromEntries(of('page').map((e) => [e.slug, page(e.data)])),
      products: of('product').map((e) => ({ slug: e.slug, ...e.data, pairedSlug: productSlugs.has(e.data.pairedSlug) ? e.data.pairedSlug : '', materialId: materialIds.has(e.data.materialId) ? e.data.materialId : '', images: images(e.data.images) })),
      materials: pricing.materials.map((m) => {
        const c = materialContent.get(m.id);
        return { ...m, description: c?.description ?? '', highlights: c?.highlights ?? [], images: images(c?.images ?? []) };
      }),
      sizeCharts: of('size_chart').map((e) => ({ slug: e.slug, ...e.data })),
      portfolio: of('portfolio').map((e) => ({ slug: e.slug, ...e.data, images: images(e.data.images) })),
      pricing,
    };
  };

  /** Inside a publishing transaction: refuse (and roll back) if the public payload would exceed its size bound. */
  const assertPayloadSize = async (conn: PoolConnection) => {
    const bytes = Buffer.byteLength(JSON.stringify(await buildPayload(conn, { drafts: false })));
    if (bytes > maxPublicBytes) throw new ContentError(`Konten publik akan terlalu besar (${bytes} byte, batas ${maxPublicBytes}).`, 413);
  };

  const listItems = async (type?: string) => {
    if (type !== undefined && !isType(type)) throw new ContentError('Jenis konten tidak dikenal.');
    const [rows] = await pool.query<(ItemRow & { data: string })[]>(
      `SELECT i.*, r.data FROM content_items i JOIN content_revisions r ON r.item_id = i.id AND r.revision = i.latest_revision
       ${type ? 'WHERE i.type = ?' : ''} ORDER BY i.type, i.sort_order, i.slug`,
      type ? [type] : [],
    );
    return rows.map((r) => ({ ...itemDto(r), draft: json(r.data) }));
  };

  const getItem = async (id: string) => {
    const item = await findItem(pool, id);
    const [revisions] = await pool.query<RowDataPacket[]>(
      `SELECT r.revision, r.created_at AS createdAt, r.note, u.username AS createdBy
       FROM content_revisions r LEFT JOIN users u ON u.id = r.created_by WHERE r.item_id = ? ORDER BY r.revision DESC`,
      [id],
    );
    return {
      item: itemDto(item),
      draft: await revisionData(pool, id, item.latest_revision),
      published: item.published_revision ? await revisionData(pool, id, item.published_revision) : null,
      revisions,
    };
  };

  const create = async (actorId: number | null, body: Doc) => {
    const { type, slug } = body;
    if (!isType(type)) throw new ContentError('Jenis konten tidak dikenal.');
    if (typeof slug !== 'string' || slug.length > 80 || !SLUG.test(slug)) throw new ContentError('Slug: huruf kecil, angka, dan tanda hubung.');
    if (type === 'contact' && slug !== 'utama') throw new ContentError('Kontak hanya satu, dengan slug "utama".');
    const sortOrder = Number.isSafeInteger(body.sortOrder) && Math.abs(body.sortOrder) <= 1_000_000 ? body.sortOrder : 0;
    const data = parse(type, body.data);
    await checkReferences(pool, data);
    const id = randomUUID();
    try {
      await inTransaction(async (conn) => {
        await assertBelowCap(conn, type);
        await conn.query(
          `INSERT INTO content_items (id, type, slug, sort_order, latest_revision, created_at, updated_at)
           VALUES (?, ?, ?, ?, 1, UTC_TIMESTAMP(3), UTC_TIMESTAMP(3))`,
          [id, type, slug, sortOrder],
        );
        await conn.query('INSERT INTO content_revisions (item_id, revision, data, created_by, created_at, note) VALUES (?, 1, ?, ?, UTC_TIMESTAMP(3), ?)', [
          id, JSON.stringify(data), actorId, String(body.note ?? '').slice(0, 200),
        ]);
      });
    } catch (error) {
      if ((error as { code?: string }).code === 'ER_DUP_ENTRY') throw new ContentError('Slug sudah dipakai untuk jenis ini.', 409);
      throw error;
    }
    return { item: itemDto(await findItem(pool, id)) };
  };

  /** Appends a revision on top of `baseRevision`; a stale base (someone saved meanwhile) is 409. */
  const appendRevision = async (actorId: number | null, id: string, baseRevision: unknown, data: Doc, note: string) => {
    if (!Number.isSafeInteger(baseRevision)) throw new ContentError('baseRevision wajib diisi.');
    await inTransaction(async (conn) => {
      const [moved] = await conn.query<ResultSetHeader>(
        'UPDATE content_items SET latest_revision = latest_revision + 1, updated_at = UTC_TIMESTAMP(3) WHERE id = ? AND latest_revision = ? AND archived_at IS NULL',
        [id, baseRevision],
      );
      if (!moved.affectedRows) throw new ContentError('Konten sudah diubah di tempat lain atau diarsipkan. Muat ulang.', 409);
      await conn.query('INSERT INTO content_revisions (item_id, revision, data, created_by, created_at, note) VALUES (?, ?, ?, ?, UTC_TIMESTAMP(3), ?)', [
        id, (baseRevision as number) + 1, JSON.stringify(data), actorId, note.slice(0, 200),
      ]);
    });
    return { item: itemDto(await findItem(pool, id)) };
  };

  const saveDraft = async (actorId: number | null, id: string, body: Doc) => {
    const item = await findItem(pool, id);
    const data = parse(item.type, body.data);
    await checkReferences(pool, data);
    return appendRevision(actorId, id, body.baseRevision, data, String(body.note ?? ''));
  };

  const restore = async (actorId: number | null, id: string, body: Doc) => {
    const item = await findItem(pool, id);
    if (!Number.isSafeInteger(body.revision)) throw new ContentError('Versi wajib diisi.');
    const data = parse(item.type, await revisionData(pool, id, body.revision)); // still valid under today's rules
    await checkReferences(pool, data);
    return appendRevision(actorId, id, body.baseRevision, data, `Dipulihkan dari versi ${body.revision}`);
  };

  const publishLocked = async (conn: PoolConnection, actorId: number | null, item: ItemRow) => {
    const data = parse(item.type, await revisionData(conn, item.id, item.latest_revision));
    await checkReferences(conn, data);
    await conn.query(
      'UPDATE content_items SET published_revision = latest_revision, published_at = UTC_TIMESTAMP(3), published_by = ?, unpublished_at = NULL, updated_at = UTC_TIMESTAMP(3) WHERE id = ?',
      [actorId, item.id],
    );
  };

  /** Publishes the newest revision only; asking to publish an older one means the editor is out of date (409). */
  const publish = async (actorId: number | null, id: string, body: Doc) =>
    inTransaction(async (conn) => {
      const item = await findItem(conn, id, true);
      if (item.archived_at) throw new ContentError('Konten diarsipkan. Pulihkan dari arsip dulu.', 409);
      if (body.revision !== item.latest_revision) throw new ContentError('Ada versi yang lebih baru. Muat ulang sebelum menerbitkan.', 409);
      await publishLocked(conn, actorId, item);
      await assertPayloadSize(conn);
      return { item: itemDto(await findItem(conn, id)) };
    }, { publishing: true }).finally(invalidatePublicContent);

  const publishDrafts = async (actorId: number | null) =>
    inTransaction(async (conn) => {
      const [pending] = await conn.query<ItemRow[]>(
        'SELECT * FROM content_items WHERE archived_at IS NULL AND unpublished_at IS NULL AND (published_revision IS NULL OR published_revision <> latest_revision) FOR UPDATE',
      );
      for (const item of pending) {
        try {
          await publishLocked(conn, actorId, item);
        } catch (error) {
          if (error instanceof ContentError) throw new ContentError(`${item.type}/${item.slug}: ${error.message} Tidak ada yang diterbitkan.`, error.status);
          throw error;
        }
      }
      await assertPayloadSize(conn);
      return { published: pending.length, items: pending.map((i) => ({ id: i.id, type: i.type, slug: i.slug, revision: i.latest_revision })) };
    }, { publishing: true }).finally(invalidatePublicContent);

  const unpublish = async (id: string) => {
    await findItem(pool, id);
    await pool.query(
      'UPDATE content_items SET published_revision = NULL, published_at = NULL, published_by = NULL, unpublished_at = UTC_TIMESTAMP(3), updated_at = UTC_TIMESTAMP(3) WHERE id = ?',
      [id],
    );
    invalidatePublicContent();
    return { item: itemDto(await findItem(pool, id)) };
  };

  /** Order on the site and archiving. Archiving also unpublishes, so restoring from the archive never republishes silently. */
  const patch = async (id: string, body: Doc) => {
    await findItem(pool, id);
    if (body.sortOrder !== undefined) {
      if (!Number.isSafeInteger(body.sortOrder) || Math.abs(body.sortOrder) > 1_000_000) throw new ContentError('Urutan tidak valid.');
      await pool.query('UPDATE content_items SET sort_order = ?, updated_at = UTC_TIMESTAMP(3) WHERE id = ?', [body.sortOrder, id]);
    }
    if (body.archived !== undefined) {
      if (typeof body.archived !== 'boolean') throw new ContentError('archived harus true/false.');
      if (body.archived === false) await inTransaction(async (conn) => assertBelowCap(conn, (await findItem(conn, id)).type));
      await pool.query(
        body.archived
          ? 'UPDATE content_items SET archived_at = UTC_TIMESTAMP(3), published_revision = NULL, published_at = NULL, published_by = NULL, unpublished_at = UTC_TIMESTAMP(3), updated_at = UTC_TIMESTAMP(3) WHERE id = ?'
          : 'UPDATE content_items SET archived_at = NULL, updated_at = UTC_TIMESTAMP(3) WHERE id = ?',
        [id],
      );
    }
    invalidatePublicContent();
    return { item: itemDto(await findItem(pool, id)) };
  };

  /** Non-archived items whose newest draft or published revision still points at this image. */
  const itemsUsingMedia = async (mediaId: string) => {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT DISTINCT i.type, i.slug FROM content_items i
       JOIN content_revisions r ON r.item_id = i.id AND (r.revision = i.latest_revision OR r.revision = i.published_revision)
       WHERE i.archived_at IS NULL AND JSON_SEARCH(r.data, 'one', ?) IS NOT NULL LIMIT 10`,
      [mediaId],
    );
    return rows.map((r) => `${r.type}/${r.slug}`);
  };

  return { listItems, getItem, create, saveDraft, restore, publish, publishDrafts, unpublish, patch, buildPayload: (opts: { drafts: boolean }) => buildPayload(pool, opts), itemsUsingMedia };
};

export type ContentService = ReturnType<typeof createContentService>;
