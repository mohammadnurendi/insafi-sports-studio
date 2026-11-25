import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import type { Role } from '../access.ts';
import { writeAudit } from '../audit.ts';
import { configTextProblem } from '../content/pricing.ts';
import { recordSettingsSave } from '../content/settings-history.ts';
import type { Config } from '../config.ts';
import type { Pool } from '../db.ts';
import { OrderDb } from './db.ts';
import { createFileStore } from './files.ts';
import * as svc from './service.js';

type AppError = Error & { status?: number; code?: string; sqlMessage?: string };

const BOTH: readonly Role[] = ['super_admin', 'cs'];
const SUPER: readonly Role[] = ['super_admin'];
const MB = 1024 * 1024;

const asObject = (body: unknown): Record<string, unknown> => {
  if (!body || typeof body !== 'object' || Array.isArray(body)) throw Object.assign(new Error('Format data tidak valid.'), { status: 400 });
  return body as Record<string, unknown>;
};
const urlOf = (request: FastifyRequest): URL => new URL(request.url, 'http://x');
/** Money-relevant fields for the audit trail, so a price cut is visible afterwards. */
const discountOf = (data: { discountType?: unknown; discount?: unknown }) => ({ discountType: data.discountType, discount: data.discount });

/** Business errors carry a user-facing message and status (400/404/409/413); anything else is a real fault and propagates. */
const guarded =
  (handler: (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>) =>
  async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      return await handler(request, reply);
    } catch (raw) {
      const error = raw as AppError;
      if (error.status) return reply.code(error.status).send({ error: error.message });
      if (error.code === 'ER_DUP_ENTRY' && /invoice_ref/.test(error.sqlMessage ?? error.message)) {
        return reply.code(409).send({ error: 'Nomor invoice sudah dipakai. Gunakan nomor lain.' });
      }
      throw raw;
    }
  };

export const registerOrderRoutes = (app: FastifyInstance, pool: Pool, config: Config): void => {
  const db = new OrderDb(pool);
  const store = createFileStore(config.DATA_DIR);

  const audit = (request: FastifyRequest, action: string, entity: string, entityId: string, details?: Record<string, unknown>) =>
    writeAudit(pool, { actorUserId: request.user?.id ?? null, action, entity, entityId, ip: request.ip, details });

  /** CS may not cancel an order, nor touch one that was cancelled (that is a super-admin decision). */
  const csCancelGuard = async (request: FastifyRequest, reply: FastifyReply, orderId: string | null, newStage: unknown) => {
    if (request.user?.role !== 'cs') return false;
    const wantsCancel = newStage === 'batal';
    let wasCancelled = false;
    if (orderId) {
      const [rows] = await pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT stage FROM orders WHERE id = ? AND deleted_at IS NULL', [orderId]);
      wasCancelled = rows[0]?.stage === 'batal';
    }
    if (!wantsCancel && !wasCancelled) return false;
    await reply.code(403).send({ error: 'forbidden' });
    return true;
  };

  const route = (
    method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE',
    path: string,
    access: readonly Role[],
    handler: (request: FastifyRequest, reply: FastifyReply) => Promise<unknown>,
    bodyLimit?: number,
  ) => app.route({ method, url: `/api/admin${path}`, config: { access }, ...(bodyLimit ? { bodyLimit } : {}), handler: guarded(handler) });

  // ----- read-only -----
  route('GET', '/bootstrap', BOTH, async () => ({ config: await svc.getConfig(db), stages: svc.STAGES }));
  route('GET', '/dashboard', BOTH, async () => svc.dashboard(db));
  route('GET', '/search', BOTH, async (request) => svc.search(db, urlOf(request).searchParams.get('q')));
  route('GET', '/orders', BOTH, async (request) => svc.listOrders(db, urlOf(request)));
  route('GET', '/orders/:id', BOTH, async (request) => ({ order: await svc.orderDetail(db, (request.params as { id: string }).id) }));
  route('GET', '/customers', BOTH, async (request) => svc.listCustomers(db, urlOf(request)));
  route('GET', '/customers/:id', BOTH, async (request) => svc.customerDetail(db, (request.params as { id: string }).id));
  route('GET', '/payments', BOTH, async (request) => svc.listPayments(db, urlOf(request)));

  // ----- settings (pricing, catalogue, team): super admin only -----
  route('PUT', '/settings', SUPER, async (request) =>
    // Prices are the single source for orders and the website: the save, its history copy and the audit entry (old -> new
    // for every change) commit together; text the site shows must be plain text.
    db.transaction(async (tx) => {
      const before = await svc.getConfig(tx);
      const result = await svc.saveSettings(tx, request.body);
      const problem = configTextProblem(result.config);
      if (problem) throw Object.assign(new Error(problem), { status: 400 });
      await recordSettingsSave(tx, { actorUserId: request.user!.id, ip: request.ip, before, after: result.config, note: 'Disimpan', action: 'settings_updated' });
      return result;
    }), 4 * MB);

  // ----- orders -----
  route('POST', '/orders', BOTH, async (request, reply) => {
    const body = asObject(request.body);
    if (await csCancelGuard(request, reply, null, (body.data as { stage?: unknown } | undefined)?.stage)) return reply;
    const { order, ref } = await svc.saveOrder(db, body, null, { actorRole: request.user!.role });
    await audit(request, 'order_created', 'order', order.id, { ref, totalAfter: order.total, ...discountOf(order.data) });
    return reply.code(201).send({ order });
  }, 2 * MB);

  route('PUT', '/orders/:id', BOTH, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = asObject(request.body);
    if (await csCancelGuard(request, reply, id, (body.data as { stage?: unknown } | undefined)?.stage)) return reply;
    const { order, ref, previousStage, previousTotal } = await svc.saveOrder(db, body, id, { actorRole: request.user!.role });
    await audit(request, 'order_updated', 'order', id, {
      ref, from: previousStage, to: order.stage, totalBefore: previousTotal, totalAfter: order.total, ...discountOf(order.data),
    });
    return { order };
  }, 2 * MB);

  route('PATCH', '/orders/:id/stage', BOTH, async (request, reply) => {
    const { id } = request.params as { id: string };
    const body = asObject(request.body);
    if (await csCancelGuard(request, reply, id, body.stage)) return reply;
    const { order, ref, previousStage } = await svc.changeStage(db, id, body);
    await audit(request, 'order_stage_changed', 'order', id, { ref, from: previousStage, to: order.stage });
    return { order };
  });

  route('POST', '/orders/:id/complete', BOTH, async (request) => {
    const { id } = request.params as { id: string };
    const { order, ref } = await svc.completeOrder(db, id, asObject(request.body));
    await audit(request, 'order_completed', 'order', id, { ref });
    return { order };
  });

  route('POST', '/orders/:id/duplicate', BOTH, async (request, reply) => {
    const { id } = request.params as { id: string };
    const { order, ref } = await svc.duplicateOrder(db, id, { actorRole: request.user!.role });
    await audit(request, 'order_duplicated', 'order', order.id, { ref, from: id });
    return reply.code(201).send({ order });
  });

  route('DELETE', '/orders/:id', SUPER, async (request) => {
    const { id } = request.params as { id: string };
    const { ref } = await svc.deleteOrder(db, id);
    await audit(request, 'order_deleted', 'order', id, { ref });
    return { ok: true };
  });

  // ----- customers -----
  route('POST', '/customers', BOTH, async (request, reply) => {
    const result = await svc.createCustomer(db, asObject(request.body));
    await audit(request, 'customer_created', 'customer', result.customer.id);
    return reply.code(201).send(result);
  });
  route('PUT', '/customers/:id', BOTH, async (request) => {
    const { id } = request.params as { id: string };
    const result = await svc.updateCustomer(db, id, asObject(request.body));
    await audit(request, 'customer_updated', 'customer', id);
    return result;
  });
  route('DELETE', '/customers/:id', SUPER, async (request) => {
    const { id } = request.params as { id: string };
    const result = await svc.deleteCustomer(db, id);
    await audit(request, 'customer_deleted', 'customer', id);
    return result;
  });

  // ----- payments -----
  route('POST', '/payments', BOTH, async (request, reply) => {
    const body = asObject(request.body);
    const result = await svc.recordPayment(db, body);
    if (!result.replayed) await audit(request, 'payment_recorded', 'payment', String(body.id), { orderId: body.orderId, amount: body.amount });
    return reply.code(result.replayed ? 200 : 201).send({ order: result.order, ...(result.replayed ? { replayed: true } : {}) });
  });
  route('DELETE', '/payments/:id', SUPER, async (request) => {
    const { id } = request.params as { id: string };
    const result = await svc.voidPayment(db, id);
    if (!result.already) await audit(request, 'payment_voided', 'payment', id, { amount: result.amount, order: result.orderRef });
    return { order: result.order };
  });

  // ----- private files (customer designs, payment proofs) -----
  route('POST', '/files', BOTH, async (request, reply) => {
    const part = await request.file();
    if (!part) return reply.code(400).send({ error: 'Pilih file untuk diunggah.' });
    const bytes = await part.toBuffer(); // throws 413 past the multipart fileSize limit
    const kindField = part.fields.kind as { value?: unknown } | undefined;
    const result = await svc.uploadFile(db, store, {
      name: part.filename,
      declaredType: part.mimetype,
      bytes,
      kind: typeof kindField?.value === 'string' ? kindField.value : 'design',
    });
    await audit(request, 'file_uploaded', 'file', result.file.id, { kind: result.file.kind, bytes: result.file.bytes });
    return reply.code(201).send(result);
  }, 26 * MB);

  route('GET', '/files/:id', BOTH, async (request, reply) => {
    const meta = await svc.fileMeta(db, (request.params as { id: string }).id);
    const stream = await store.open(meta.id);
    if (!stream) return reply.code(404).send({ error: 'File tidak ditemukan.' });
    return reply
      .header('content-type', meta.mime)
      .header('content-length', String(meta.bytes))
      .header('content-disposition', `inline; filename="${String(meta.name).replace(/[^a-zA-Z0-9._-]/g, '_')}"`)
      .header('content-security-policy', "default-src 'none'; sandbox")
      .send(stream);
  });
};
