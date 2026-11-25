import { createHash } from 'node:crypto';
import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { RowDataPacket } from 'mysql2/promise';
import type { Role } from '../access.ts';
import { writeAudit } from '../audit.ts';
import type { Config } from '../config.ts';
import type { Pool } from '../db.ts';
import { issuePreviewToken, verifyPreviewToken } from './preview-token.ts';
import { OrderDb } from '../orders/db.ts';
import * as orders from '../orders/service.js';
import { cachedPublicContent, storePublicContent } from './cache.ts';
import { configTextProblem, priceFields, type PriceConfig } from './pricing.ts';
import { ContentError, type ContentService } from './service.ts';
import { recordSettingsSave } from './settings-history.ts';

const SUPER: readonly Role[] = ['super_admin'];
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- request bodies are validated inside the service
type Body = Record<string, any>;

const bodyOf = (request: FastifyRequest): Body => {
  const b = request.body;
  if (!b || typeof b !== 'object' || Array.isArray(b)) throw new ContentError('Format data tidak valid.');
  return b as Body;
};

export const registerContentRoutes = (app: FastifyInstance, pool: Pool, content: ContentService, config: Config): void => {
  const orderDb = new OrderDb(pool);
  const guarded =
    (handler: (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        return await handler(request, reply);
      } catch (error) {
        const e = error as Error & { status?: number };
        if (error instanceof ContentError || (e.status && e.status < 500)) return reply.code(e.status ?? 400).send({ error: e.message });
        throw error;
      }
    };
  const admin = (method: 'GET' | 'POST' | 'PUT' | 'PATCH', url: string, handler: (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
    app.route({ method, url: `/api/admin${url}`, config: { access: SUPER }, handler: guarded(handler) });
  const audit = (request: FastifyRequest, action: string, entityId: string, details?: Record<string, unknown>) =>
    writeAudit(pool, { actorUserId: request.user!.id, action, entity: 'content', entityId, ip: request.ip, details });
  const idOf = (request: FastifyRequest) => (request.params as { id: string }).id;

  // ----- content (super admin) -----
  admin('GET', '/content', async (request) => ({ items: await content.listItems((request.query as { type?: string }).type) }));
  admin('GET', '/content/preview', async () => content.buildPayload({ drafts: true }));
  admin('GET', '/content/:id', async (request) => content.getItem(idOf(request)));

  admin('POST', '/content', async (request, reply) => {
    const result = await content.create(request.user!.id, bodyOf(request));
    await audit(request, 'content_created', result.item.id, { type: result.item.type, slug: result.item.slug });
    return reply.code(201).send(result);
  });
  admin('PUT', '/content/:id/draft', async (request) => {
    const result = await content.saveDraft(request.user!.id, idOf(request), bodyOf(request));
    await audit(request, 'content_draft_saved', result.item.id, { slug: result.item.slug, revision: result.item.latestRevision });
    return result;
  });
  admin('POST', '/content/:id/publish', async (request) => {
    const result = await content.publish(request.user!.id, idOf(request), bodyOf(request));
    await audit(request, 'content_published', result.item.id, { slug: result.item.slug, revision: result.item.publishedRevision });
    return result;
  });
  admin('POST', '/content/:id/unpublish', async (request) => {
    const result = await content.unpublish(idOf(request));
    await audit(request, 'content_unpublished', result.item.id, { slug: result.item.slug });
    return result;
  });
  admin('POST', '/content/:id/restore', async (request) => {
    const body = bodyOf(request);
    const result = await content.restore(request.user!.id, idOf(request), body);
    await audit(request, 'content_restored', result.item.id, { slug: result.item.slug, fromRevision: body.revision, revision: result.item.latestRevision });
    return result;
  });
  admin('PATCH', '/content/:id', async (request) => {
    const body = bodyOf(request);
    const result = await content.patch(idOf(request), body);
    await audit(request, body.archived === true ? 'content_archived' : body.archived === false ? 'content_unarchived' : 'content_reordered', result.item.id, {
      slug: result.item.slug, sortOrder: result.item.sortOrder,
    });
    return result;
  });
  admin('POST', '/content/publish-drafts', async (request) => {
    const result = await content.publishDrafts(request.user!.id);
    if (result.published) await audit(request, 'content_published_all', 'all', { items: result.items });
    return { published: result.published };
  });

  // ----- price configuration history (super admin); prices themselves are edited in Pengaturan -----
  admin('GET', '/settings/revisions', async () => {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT s.id, s.created_at AS createdAt, s.note, JSON_VALUE(s.config, '$.priceLabel') AS priceLabel, u.username AS createdBy
       FROM settings_revisions s LEFT JOIN users u ON u.id = s.created_by ORDER BY s.id DESC LIMIT 100`,
    );
    return { revisions: rows };
  });
  admin('POST', '/settings/revisions/:id/restore', async (request) => {
    const id = Number(idOf(request));
    if (!Number.isSafeInteger(id) || id < 1) throw new ContentError('Versi tidak valid.');
    const [rows] = await pool.query<RowDataPacket[]>('SELECT config FROM settings_revisions WHERE id = ?', [id]);
    if (!rows[0]) throw new ContentError('Versi harga tidak ditemukan.', 404);
    const old = (typeof rows[0].config === 'string' ? JSON.parse(rows[0].config) : rows[0].config) as PriceConfig;
    const updatedAt = bodyOf(request).updatedAt;
    // Only the prices come back: the business profile, bank account, team and invoice numbering stay as they are now.
    // updatedAt from the client = the version it looked at; saveSettings refuses (409) if someone saved since.
    return orderDb.transaction(async (tx) => {
      const before = (await orders.getConfig(tx)) as PriceConfig;
      const result = await orders.saveSettings(tx, { ...before, ...priceFields(old), updatedAt });
      const problem = configTextProblem(result.config);
      if (problem) throw new ContentError(problem);
      await recordSettingsSave(tx, {
        actorUserId: request.user!.id, ip: request.ip, before, after: result.config, note: `Dipulihkan dari #${id}`, action: 'settings_restored', details: { fromRevision: id },
      });
      return result;
    });
  });

  // ----- draft preview on the real website (Tahap 6) -----
  admin('POST', '/content/preview-token', async (request) => {
    const issued = issuePreviewToken(config);
    await audit(request, 'content_preview_token', 'preview', { expiresAt: issued.expiresAt }); // never the token itself
    return issued;
  });
  // Called only by the website's server. Token in a header, never the URL; drafts are never cached anywhere.
  app.get('/api/public/content/preview', { config: { access: 'public', rateLimit: { max: 60, timeWindow: '1 minute' } } }, async (request, reply) => {
    reply.header('cache-control', 'no-store').header('referrer-policy', 'no-referrer').header('x-robots-tag', 'noindex, nofollow, noarchive');
    if (!verifyPreviewToken(config, request.headers['x-preview-token'])) return reply.code(401).send({ error: 'invalid_preview_token' });
    return content.buildPayload({ drafts: true });
  });

  // ----- public, read-only: published content + public prices. No login, no cookie read or set. -----
  app.get('/api/public/content', { config: { access: 'public', rateLimit: { max: 120, timeWindow: '1 minute' } } }, async (request, reply) => {
    // Served from memory (refreshed on every change); a client that already has this version gets 304 without any DB work.
    const current = cachedPublicContent() ?? (await (async () => {
      const body = JSON.stringify(await content.buildPayload({ drafts: false }));
      return storePublicContent(body, `"${createHash('sha256').update(body).digest('hex').slice(0, 32)}"`);
    })());
    reply
      .header('cache-control', 'public, max-age=60, stale-while-revalidate=30')
      .header('etag', current.etag)
      .header('content-type', 'application/json; charset=utf-8');
    const sent = String(request.headers['if-none-match'] ?? '').split(',').map((t) => t.trim().replace(/^W\//, ''));
    if (sent.includes(current.etag)) return reply.code(304).send();
    return reply.send(current.body);
  });
};
