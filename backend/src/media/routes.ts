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
import { invalidatePublicContent } from '../content/cache.ts';
import { plainTextProblem } from '../content/schemas.ts';
import { contentHash, inspectImage, MediaError, variantWidths, writeVariants } from './process.ts';

const SUPER: readonly Role[] = ['super_admin'];
const MB = 1024 * 1024;
const HASH = /^[a-f0-9]{16}$/;
const VARIANT_FILE = /^(\d{2,4})\.(webp|avif)$/;
const TYPES: Record<string, string> = { webp: 'image/webp', avif: 'image/avif' };

/** What the public website needs to render an image: URLs, intrinsic size (no layout shift) and alt text. Nothing internal. */
export const publicImage = (row: RowDataPacket) => {
  const widths = String(row.widths).split(',').map(Number);
  return {
    alt: row.alt as string,
    width: row.width as number,
    height: row.height as number,
    /** Largest WebP, a safe default for `<img src>`; use `variants` to build `srcset`. */
    src: `/media/${row.hash}/${widths[widths.length - 1]}.webp`,
    variants: widths.map((width) => ({ width, webp: `/media/${row.hash}/${width}.webp`, avif: `/media/${row.hash}/${width}.avif` })),
  };
};

const toDto = (row: RowDataPacket) => ({
  id: row.id as string,
  ...publicImage(row),
  originalName: row.original_name as string,
  createdAt: row.created_at as Date,
});

const cleanAlt = (value: unknown): string => {
  const alt = typeof value === 'string' ? value.trim() : '';
  if (alt.length < 3 || alt.length > 300) throw new MediaError('Teks alternatif (alt) wajib diisi, 3 sampai 300 karakter.');
  const problem = plainTextProblem(alt); // alt goes to the public site like any other content text
  if (problem) throw new MediaError(`Teks alternatif: ${problem}`);
  return alt;
};

/**
 * The whole public-image pipeline for one file: sniff + pixel limit, private original, re-encoded variants, DB row.
 * Shared by the upload route and the content seed, so both apply exactly the same checks.
 */
export const storeImage = async (
  pool: Pool,
  config: Config,
  image: { bytes: Buffer; name: string; alt: string; actorId: number | null },
): Promise<{ id: string; width: number; height: number }> => {
  const root = join(resolve(config.DATA_DIR), 'media');
  const originals = join(root, 'originals');
  const alt = cleanAlt(image.alt);
  const info = await inspectImage(image.bytes, config.MEDIA_MAX_PIXELS);
  const id = randomUUID();
  const hash = contentHash(image.bytes);
  const widths = variantWidths(info.width);
  await mkdir(originals, { recursive: true });
  await writeFile(join(originals, id), image.bytes, { flag: 'wx', mode: 0o600 });
  try {
    await writeVariants(image.bytes, hash, widths, join(root, 'public'), config.MEDIA_MAX_PIXELS);
    await pool.query(
      `INSERT INTO media (id, hash, original_name, original_mime, original_bytes, width, height, widths, alt, created_by, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, UTC_TIMESTAMP(3))`,
      [id, hash, image.name.slice(0, 200), info.mime, image.bytes.length, info.width, info.height, widths.join(','), alt, image.actorId],
    );
  } catch (error) {
    await rm(join(originals, id), { force: true });
    throw error;
  }
  return { id, width: info.width, height: info.height };
};

export const registerMediaRoutes = (
  app: FastifyInstance,
  pool: Pool,
  config: Config,
  /** Content items still showing this image (draft or published); deleting it would break them. */
  usedBy: (mediaId: string) => Promise<string[]> = async () => [],
): void => {
  const root = join(resolve(config.DATA_DIR), 'media');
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
    const alt = (part.fields.alt as { value?: unknown } | undefined)?.value;
    const { id, width, height } = await storeImage(pool, config, { bytes, name: part.filename, alt: typeof alt === 'string' ? alt : '', actorId: request.user?.id ?? null });
    await audit(request, 'media_uploaded', id, { bytes: bytes.length, width, height });
    return reply.code(201).send({ media: toDto((await find(id))!) });
  }, 26 * MB);

  admin('GET', '', async (request) => {
    const query = request.query as { page?: string; ids?: string };
    // `ids=a,b,c`: exactly these images (the content editor shows the ones an item uses, wherever they are in the list).
    if (query.ids !== undefined) {
      if (typeof query.ids !== 'string') throw new MediaError('Daftar id tidak valid.');
      const ids = query.ids.split(',').filter(Boolean);
      if (ids.length > 60 || ids.some((id) => !/^[0-9a-f-]{36}$/.test(id))) throw new MediaError('Daftar id tidak valid.');
      if (!ids.length) return { items: [] };
      const [rows] = await pool.query<RowDataPacket[]>('SELECT * FROM media WHERE id IN (?) AND deleted_at IS NULL', [ids]);
      return { items: rows.map(toDto) };
    }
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
    invalidatePublicContent();
    await audit(request, 'media_alt_changed', id);
    return { media: toDto((await find(id))!) };
  });

  // Soft delete: the row and the private original stay (recoverable); the public variants go away so the URLs stop working.
  admin('DELETE', '/:id', async (request) => {
    const { id } = request.params as { id: string };
    const row = await find(id);
    if (!row) throw new MediaError('Gambar tidak ditemukan.', 404);
    const users = await usedBy(id);
    if (users.length) throw new MediaError(`Gambar masih dipakai oleh konten: ${users.join(', ')}. Ganti gambarnya atau arsipkan kontennya dulu.`, 409);
    await pool.query('UPDATE media SET deleted_at = UTC_TIMESTAMP(3) WHERE id = ? AND deleted_at IS NULL', [id]);
    const [[others]] = await pool.query<RowDataPacket[]>('SELECT COUNT(*) AS n FROM media WHERE hash = ? AND deleted_at IS NULL', [row.hash]);
    if (!others?.n) await rm(join(publicDir, String(row.hash)), { recursive: true, force: true });
    invalidatePublicContent();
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
