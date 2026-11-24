import { createReadStream } from 'node:fs';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { randomUUID } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import type { Role } from '../access.ts';
import { writeAudit } from '../audit.ts';
import type { Config } from '../config.ts';
import type { Pool } from '../db.ts';
import { contentHash, inspectImage, MediaError, variantWidths, writeVariants } from './process.ts';

const SUPER: readonly Role[] = ['super_admin'];
const MB = 1024 * 1024;
const HASH = /^[a-f0-9]{16}$/;
const VARIANT_FILE = /^(\d{2,4})\.(webp|avif)$/;
const TYPES: Record<string, string> = { webp: 'image/webp', avif: 'image/avif' };

const toDto = (row: RowDataPacket) => {
  const widths = String(row.widths).split(',').map(Number);
  return {
    id: row.id as string,
    alt: row.alt as string,
    width: row.width as number,
    height: row.height as number,
    originalName: row.original_name as string,
    createdAt: row.created_at as Date,
    /** Largest WebP, a safe default for `<img src>`; use `variants` to build `srcset`. */
    src: `/media/${row.hash}/${widths[widths.length - 1]}.webp`,
    variants: widths.map((width) => ({ width, webp: `/media/${row.hash}/${width}.webp`, avif: `/media/${row.hash}/${width}.avif` })),
  };
};

const cleanAlt = (value: unknown): string => {
  const alt = typeof value === 'string' ? value.trim() : '';
  if (alt.length < 3 || alt.length > 300) throw new MediaError('Teks alternatif (alt) wajib diisi, 3 sampai 300 karakter.');
  return alt;
};

export const registerMediaRoutes = (app: FastifyInstance, pool: Pool, config: Config): void => {
  const root = join(resolve(config.DATA_DIR), 'media');
  const originals = join(root, 'originals'); // private: never served by any route
  const publicDir = join(root, 'public'); // only generated variants, addressed by content hash

  const guarded =
    (handler: (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        return await handler(request, reply);
      } catch (error) {
        if (error instanceof MediaError) return reply.code(error.status).send({ error: error.message });
        throw error;
      }
    };
  const admin = (method: 'GET' | 'POST' | 'PATCH' | 'DELETE', path: string, handler: (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>, bodyLimit?: number) =>
    app.route({ method, url: `/api/admin/media${path}`, config: { access: SUPER }, ...(bodyLimit ? { bodyLimit } : {}), handler: guarded(handler) });
  const audit = (request: FastifyRequest, action: string, id: string, details?: Record<string, unknown>) =>
    writeAudit(pool, { actorUserId: request.user?.id ?? null, action, entity: 'media', entityId: id, ip: request.ip, details });
  const find = async (id: string): Promise<RowDataPacket | undefined> => {
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM media WHERE id = ? AND deleted_at IS NULL', [id]);
    return rows[0];
  };

  admin('POST', '', async (request, reply) => {
    const part = await request.file();
    if (!part) throw new MediaError('Pilih gambar untuk diunggah.');
    const bytes = await part.toBuffer(); // 413 past the multipart fileSize limit
    const alt = cleanAlt((part.fields.alt as { value?: unknown } | undefined)?.value);
    const info = await inspectImage(bytes, config.MEDIA_MAX_PIXELS);

    const id = randomUUID();
    const hash = contentHash(bytes);
    const widths = variantWidths(info.width);
    await mkdir(originals, { recursive: true });
    await writeFile(join(originals, id), bytes, { flag: 'wx', mode: 0o600 });
    try {
      await writeVariants(bytes, hash, widths, publicDir, config.MEDIA_MAX_PIXELS);
      await pool.query(
        `INSERT INTO media (id, hash, original_name, original_mime, original_bytes, width, height, widths, alt, created_by, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
        [id, hash, part.filename.slice(0, 200), info.mime, bytes.length, info.width, info.height, widths.join(','), alt, request.user?.id ?? null],
      );
    } catch (error) {
      await rm(join(originals, id), { force: true });
      throw error;
    }
    await audit(request, 'media_uploaded', id, { bytes: bytes.length, width: info.width, height: info.height });
    return reply.code(201).send({ media: toDto((await find(id))!) });
  }, 26 * MB);

  admin('GET', '', async (request) => {
    const query = request.query as { page?: string };
    const limit = 50;
    const page = Math.max(1, parseInt(query.page ?? '1', 10) || 1);
    const [[count]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM media WHERE deleted_at IS NULL');
    const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM media WHERE deleted_at IS NULL ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?', [limit, (page - 1) * limit]);
    return { items: rows.map(toDto), total: count?.n ?? 0, page, limit };
  });

  admin('PATCH', '/:id', async (request) => {
    const { id } = request.params as { id: string };
    const alt = cleanAlt((request.body as { alt?: unknown } | null)?.alt);
    const [result] = await pool.query<ResultSetHeader>('UPDATE media SET alt = ? WHERE id = ? AND deleted_at IS NULL', [alt, id]);
    if (!result.affectedRows) throw new MediaError('Gambar tidak ditemukan.', 404);
    await audit(request, 'media_alt_changed', id);
    return { media: toDto((await find(id))!) };
  });

  // Soft delete: the row and the private original stay (recoverable); the public variants go away so the URLs stop working.
  admin('DELETE', '/:id', async (request) => {
    const { id } = request.params as { id: string };
    const row = await find(id);
    if (!row) throw new MediaError('Gambar tidak ditemukan.', 404);
    await pool.query('UPDATE media SET deleted_at = UTC_TIMESTAMP(3) WHERE id = ? AND deleted_at IS NULL', [id]);
    const [[others]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM media WHERE hash = ? AND deleted_at IS NULL', [row.hash]);
    if (!others?.n) await rm(join(publicDir, String(row.hash)), { recursive: true, force: true });
    await audit(request, 'media_deleted', id);
    return { ok: true };
  });

  // Public, read-only. Content-addressed, so it can be cached for a year. nginx serves this folder directly in production;
  // this route is the same thing for development and as a fallback. Both names are validated by pattern: no path traversal.
  app.get('/media/:hash/:file', { config: { access: 'public' } }, async (request, reply) => {
    const { hash, file } = request.params as { hash: string; file: string };
    const match = VARIANT_FILE.exec(file);
    if (!HASH.test(hash) || !match) return reply.code(404).send({ error: 'not_found' });
    const stream = createReadStream(join(publicDir, hash, file));
    const opened = await new Promise<boolean>((done) => { stream.once('open', () => done(true)); stream.once('error', () => done(false)); });
    if (!opened) return reply.code(404).send({ error: 'not_found' });
    return reply
      .header('content-type', TYPES[match[2]!])
      .header('cache-control', 'public, max-age=31536000, immutable')
      .header('x-robots-tag', 'all')
      .header('content-security-policy', "default-src 'none'")
      .send(stream);
  });
};
