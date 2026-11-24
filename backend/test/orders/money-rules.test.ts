// Boundary tests for the money rules: each one checks the database state, not only the HTTP status.
import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import type { RowDataPacket } from 'mysql2/promise';
import { newOrder, today } from '../../src/orders/lib/domain.js';
import { makeHarness } from './legacy-harness.ts';

let h: Awaited<ReturnType<typeof makeHarness>>;
before(async () => { h = await makeHarness(); });
after(async () => { await h.close(); });

type Who = 'boss' | 'cs';
const draft = (name: string, qty = 12) => {
  const d = newOrder();
  d.customer.name = name;
  d.items[0]!.qty = qty;
  return d;
};
const create = async (name: string, extra: Record<string, unknown> = {}) =>
  (await h.call('orders', 'POST', { data: { ...draft(name), ...extra } }, 201)).order;
const pay = (orderId: string, amount: unknown, as: Who = 'boss') =>
  h.raw('payments', 'POST', { id: crypto.randomUUID(), orderId, amount, date: today(), method: 'Transfer' }, as);
const row = async (id: string) => {
  const [[r]] = await h.pool.query<RowDataPacket[]>(
    'SELECT stage, total, version, COALESCE((SELECT SUM(amount) FROM payments WHERE order_id = o.id AND voided_at IS NULL), 0) AS paid FROM orders o WHERE id = ?',
    [id],
  );
  return r as { stage: string; total: number; version: number; paid: number };
};
const count = async (sql: string, args: unknown[] = []) => Number((await h.pool.query<RowDataPacket[]>(sql, args))[0][0]!.n);

describe('no overpay, exact to the rupiah', () => {
  it('outstanding + 1 is refused; exactly the outstanding is accepted and clears the balance', async () => {
    const o = await create('Overpay boundary');
    assert.equal((await pay(o.id, o.total - 1000)).status, 201);
    const over = await pay(o.id, 1001);
    assert.equal(over.status, 400, JSON.stringify(over.json));
    assert.equal((await row(o.id)).paid, o.total - 1000, 'refused payment left nothing behind');
    assert.equal((await pay(o.id, 1000)).status, 201);
    assert.equal((await row(o.id)).paid, o.total);
  });

  it('refuses amounts that are not positive whole rupiah, and records none of them', async () => {
    const o = await create('Bad amounts');
    for (const amount of [0, -1, 1000.5, '1000', null, 1e12 + 1, Number.NaN]) {
      assert.equal((await pay(o.id, amount)).status, 400, `amount ${String(amount)}`);
    }
    assert.equal(await count('SELECT COUNT(*) AS n FROM payments WHERE order_id = ?', [o.id]), 0);
  });

  it('an edit that would bring the total below what is already paid is refused and changes nothing', async () => {
    const o = await create('Edit below paid');
    const part = Math.ceil(o.total * 0.6);
    assert.equal((await pay(o.id, part)).status, 201);
    const before = await row(o.id);
    const res = await h.raw(`orders/${o.id}`, 'PUT', { data: { ...o.data, discountType: 'percent', discount: 50 }, version: o.version }, 'boss');
    assert.equal(res.status, 400, JSON.stringify(res.json));
    assert.deepEqual(await row(o.id), before);
  });

  it('a payment racing an edit that lowers the total never leaves paid > total', async () => {
    for (let round = 0; round < 5; round++) {
      const o = await create(`Race pay vs edit ${round}`);
      const lowered = { ...o.data, discountType: 'percent', discount: 50 };
      await Promise.all([pay(o.id, Math.ceil(o.total * 0.6)), h.raw(`orders/${o.id}`, 'PUT', { data: lowered, version: o.version }, 'boss')]);
      const r = await row(o.id);
      assert.ok(r.paid <= r.total, `round ${round}: paid ${r.paid} > total ${r.total}`);
    }
  });
});

describe('full payment before shipping', () => {
  it('one rupiah short blocks dikirim; paying it allows dikirim', async () => {
    let o = await create('Ship boundary');
    o = (await h.call(`orders/${o.id}`, 'PUT', { data: { ...o.data, shippingInfo: { ...o.data.shippingInfo, courier: 'JNE' } }, version: o.version })).order;
    assert.equal((await pay(o.id, o.total - 1)).status, 201);
    const short = await h.raw(`orders/${o.id}/stage`, 'PATCH', { stage: 'dikirim', version: o.version }, 'boss');
    assert.equal(short.status, 400, JSON.stringify(short.json));
    assert.match(short.json.error, /lunas/i, 'refused for the payment, not for something else');
    assert.equal((await row(o.id)).stage, 'baru');
    // The PUT path has its own gate (payment-rules.js + the guarded UPDATE), separate from PATCH /stage.
    const viaPut = await h.raw(`orders/${o.id}`, 'PUT', { data: { ...o.data, stage: 'dikirim' }, version: o.version }, 'boss');
    assert.equal(viaPut.status, 400, JSON.stringify(viaPut.json));
    assert.equal((await row(o.id)).stage, 'baru');
    assert.equal((await pay(o.id, 1)).status, 201);
    const shipped = await h.raw(`orders/${o.id}/stage`, 'PATCH', { stage: 'dikirim', version: o.version }, 'boss');
    assert.equal(shipped.status, 200, JSON.stringify(shipped.json));
    assert.equal((await row(o.id)).stage, 'dikirim');
  });
});

describe('DP before production', () => {
  it('an order cannot be created directly in a production stage without DP, and nothing is saved', async () => {
    const before = await count('SELECT COUNT(*) AS n FROM orders');
    for (const stage of ['antrean', 'printing', 'jahit', 'qc', 'dikirim', 'selesai']) {
      const res = await h.raw('orders', 'POST', { data: { ...draft(`Born in ${stage}`), stage } }, 'cs');
      assert.equal(res.status, 400, `${stage}: ${JSON.stringify(res.json)}`);
    }
    assert.equal(await count('SELECT COUNT(*) AS n FROM orders'), before);
  });
});

describe('invoice numbers', () => {
  it('follow the default format with today\'s date, and consecutive orders get consecutive numbers', async () => {
    const a = await create('Invoice seq A');
    const b = await create('Invoice seq B');
    const date = today().replaceAll('-', '');
    const pattern = new RegExp(`^INV/${date}-(\\d{3,})$`);
    const [na, nb] = [a.invoiceRef, b.invoiceRef].map((ref: string) => Number(pattern.exec(ref)?.[1]));
    assert.ok(Number.isInteger(na) && Number.isInteger(nb), `${a.invoiceRef} / ${b.invoiceRef}`);
    assert.equal(nb, na! + 1);
  });

  it('are never reused: not after a delete, not by a duplicate', async () => {
    const a = await create('Invoice delete A');
    assert.equal((await h.raw(`orders/${a.id}`, 'DELETE', {}, 'boss')).status, 200);
    const b = await create('Invoice delete B');
    assert.notEqual(b.invoiceRef, a.invoiceRef);
    const copy = (await h.call(`orders/${b.id}/duplicate`, 'POST', {}, 201)).order;
    assert.notEqual(copy.invoiceRef, b.invoiceRef);
    assert.equal(await count('SELECT COUNT(*) AS n FROM orders WHERE invoice_ref = ?', [a.invoiceRef]), 1, 'only the deleted row holds it');
  });

  it('a new order cannot pick its own invoice number', async () => {
    const res = await h.raw('orders', 'POST', { data: { ...draft('Chosen invoice'), invoiceRef: 'INV/20000101-999' } }, 'cs');
    assert.equal(res.status, 400, JSON.stringify(res.json));
  });
});

describe('roles and versions on every path', () => {
  it('CS cannot cancel an order by editing its data (PUT), and the stage stays', async () => {
    const o = await create('CS cancel via PUT');
    const res = await h.raw(`orders/${o.id}`, 'PUT', { data: { ...o.data, stage: 'batal' }, version: o.version }, 'cs');
    assert.equal(res.status, 403);
    assert.equal((await row(o.id)).stage, 'baru');
  });

  it('a stage change with a stale version is refused (409)', async () => {
    const o = await create('Stale stage');
    await h.call(`orders/${o.id}`, 'PUT', { data: { ...o.data, pic: 'x' }, version: o.version });
    const res = await h.raw(`orders/${o.id}/stage`, 'PATCH', { stage: 'brief', version: o.version }, 'boss');
    assert.equal(res.status, 409, JSON.stringify(res.json));
    assert.equal((await row(o.id)).stage, 'baru');
  });
});

describe('a Rp0 total is a super-admin decision, and total changes are audited', () => {
  const free = (d: Record<string, unknown>) => ({ ...d, discountType: 'percent', discount: 100 });

  it('CS cannot create, edit or duplicate an order into a Rp0 total; nothing is saved', async () => {
    const before = await count('SELECT COUNT(*) AS n FROM orders');
    const created = await h.raw('orders', 'POST', { data: free(draft('Free by CS')) }, 'cs');
    assert.equal(created.status, 403, JSON.stringify(created.json));
    assert.equal(await count('SELECT COUNT(*) AS n FROM orders'), before);

    const o = await create('Made free later');
    const edited = await h.raw(`orders/${o.id}`, 'PUT', { data: free(o.data), version: o.version }, 'cs');
    assert.equal(edited.status, 403, JSON.stringify(edited.json));
    assert.equal((await row(o.id)).total, o.total);

    const approved = (await h.call(`orders/${o.id}`, 'PUT', { data: free(o.data), version: o.version })).order; // boss may
    assert.equal(approved.total, 0);
    assert.equal((await h.raw(`orders/${o.id}/duplicate`, 'POST', {}, 'cs')).status, 403, 'no Rp0 copy for CS either');
    // A super admin's Rp0 order stays workable for CS: editing other fields keeps the approved total.
    assert.equal((await h.raw(`orders/${o.id}`, 'PUT', { data: { ...approved.data, pic: 'CS' }, version: approved.version }, 'cs')).status, 200);
  });

  it('the audit log records the total before and after an edit, and the discount', async () => {
    const o = await create('Audited total');
    const edited = (await h.call(`orders/${o.id}`, 'PUT', { data: { ...o.data, discountType: 'rupiah', discount: 5000 }, version: o.version }, 200, { as: 'cs' })).order;
    const [[entry]] = await h.pool.query<RowDataPacket[]>(
      "SELECT details FROM audit_log WHERE action = 'order_updated' AND entity_id = ? ORDER BY id DESC LIMIT 1", [o.id]);
    const details = typeof entry!.details === 'string' ? JSON.parse(entry!.details) : entry!.details;
    assert.equal(details.totalBefore, o.total);
    assert.equal(details.totalAfter, edited.total);
    assert.equal(details.totalAfter, o.total - 5000);
    assert.deepEqual([details.discountType, details.discount], ['rupiah', 5000]);
  });
});

describe('ids are exact (case-sensitive, binary)', () => {
  it('an order id in other letter case does not match, and payment ids differing only in case are distinct', async () => {
    const o = await create('Case QA');
    const upper = await h.raw('payments', 'POST', { id: crypto.randomUUID(), orderId: o.id.toUpperCase(), amount: 1000, date: today(), method: 'T' }, 'boss');
    assert.equal(upper.status, 404, JSON.stringify(upper.json));
    const id = `pay-${crypto.randomUUID()}`;
    assert.equal((await h.raw('payments', 'POST', { id, orderId: o.id, amount: 1000, date: today(), method: 'T' }, 'boss')).status, 201);
    assert.equal((await h.raw('payments', 'POST', { id: id.toUpperCase(), orderId: o.id, amount: 1000, date: today(), method: 'T' }, 'boss')).status, 201);
    assert.equal((await row(o.id)).paid, 2000);
  });

  it('every id and foreign-key column uses ascii_bin', async () => {
    const [cols] = await h.pool.query<RowDataPacket[]>(
      `SELECT CONCAT(table_name, '.', column_name) AS c, collation_name AS k FROM information_schema.columns
       WHERE table_schema = DATABASE() AND (column_name = 'id' OR column_name IN ('customer_id', 'order_id', 'proof_id'))
         AND table_name IN ('customers', 'orders', 'payments', 'attachments', 'activity')`);
    assert.ok(cols.length >= 10, JSON.stringify(cols));
    for (const { c, k } of cols) assert.equal(k, 'ascii_bin', c);
  });
});

describe('voiding a payment twice at once', () => {
  it('voids once and writes one audit entry', async () => {
    const o = await create('Double void');
    const p = { id: crypto.randomUUID(), orderId: o.id, amount: 1000, date: today(), method: 'T' };
    assert.equal((await h.raw('payments', 'POST', p, 'boss')).status, 201);
    const results = await Promise.all([h.raw(`payments/${p.id}`, 'DELETE', {}, 'boss'), h.raw(`payments/${p.id}`, 'DELETE', {}, 'boss')]);
    assert.deepEqual(results.map((r) => r.status), [200, 200]);
    assert.equal((await row(o.id)).paid, 0);
    assert.equal(await count("SELECT COUNT(*) AS n FROM audit_log WHERE action = 'payment_voided' AND entity_id = ?", [p.id]), 1);
  });
});
