import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { newOrder, today } from '../../src/orders/lib/domain.js';
import { makeHarness } from './legacy-harness.ts';

let h: Awaited<ReturnType<typeof makeHarness>>;
before(async () => { h = await makeHarness(); });
after(async () => { await h.close(); });

const draft = (name: string, qty = 12) => {
  const d = newOrder();
  d.customer.name = name;
  d.items[0]!.qty = qty;
  return d;
};
const createOrder = async (name: string, as: 'boss' | 'cs' = 'boss') => (await h.call('orders', 'POST', { data: draft(name) }, 201, { as })).order;
const paymentBody = (orderId: string, amount: number, id: string = crypto.randomUUID()) => ({ id, orderId, amount, date: today(), method: 'Transfer' });
const PNG = new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0]);
const upload = (bytes: Uint8Array, name: string, type: string, kind = 'design') => {
  const form = new FormData();
  form.append('file', new File([bytes as Uint8Array<ArrayBuffer>], name, { type }));
  form.append('kind', kind);
  return form;
};

describe('CS: the daily order flow works', () => {
  it('creates, reads, pays, uploads and advances an order', async () => {
    const order = await createOrder('CS flow', 'cs');
    await h.call('orders', 'GET', undefined, 200, { as: 'cs' });
    await h.call(`orders/${order.id}`, 'GET', undefined, 200, { as: 'cs' });
    await h.call('payments', 'POST', paymentBody(order.id, 100000), 201, { as: 'cs' });
    await h.call('files', 'POST', upload(PNG, 'desain.png', 'image/png'), 201, { as: 'cs' });
    const next = await h.call(`orders/${order.id}/stage`, 'PATCH', { stage: 'brief', version: order.version }, 200, { as: 'cs' });
    assert.equal(next.order.stage, 'brief');
  });
});

describe('CS: super-admin actions are refused', () => {
  it('cannot delete orders, void payments, change settings, delete customers or read the audit log', async () => {
    const order = await createOrder('Forbidden QA');
    const pay = paymentBody(order.id, 50000);
    await h.call('payments', 'POST', pay, 201);
    const config = (await h.call('bootstrap')).config;

    for (const [path, method, body] of [
      [`orders/${order.id}`, 'DELETE', {}],
      [`payments/${pay.id}`, 'DELETE', {}],
      ['settings', 'PUT', config],
      [`customers/${order.customerId}`, 'DELETE', {}],
      ['audit-log', 'GET', undefined],
    ] as const) {
      const res = await h.raw(path, method, body, 'cs');
      assert.equal(res.status, 403, `${method} ${path} as cs`);
    }
    // nothing was changed by the refused calls
    const after = (await h.call(`orders/${order.id}`)).order;
    assert.equal(after.paid, 50000);
  });

  it('cannot cancel an order, create a cancelled one, or reopen a cancelled one', async () => {
    const order = await createOrder('Cancel QA');
    assert.equal((await h.raw(`orders/${order.id}/stage`, 'PATCH', { stage: 'batal', version: order.version }, 'cs')).status, 403);
    assert.equal((await h.raw('orders', 'POST', { data: { ...draft('Born cancelled'), stage: 'batal' } }, 'cs')).status, 403);

    const cancelled = (await h.call(`orders/${order.id}/stage`, 'PATCH', { stage: 'batal', version: order.version })).order; // boss may
    assert.equal(cancelled.stage, 'batal');
    assert.equal((await h.raw(`orders/${order.id}/stage`, 'PATCH', { stage: 'brief', version: cancelled.version }, 'cs')).status, 403);
    assert.equal((await h.raw(`orders/${order.id}`, 'PUT', { data: { ...cancelled.data, stage: 'baru' }, version: cancelled.version }, 'cs')).status, 403);
  });
});

describe('no session, no data', () => {
  it('answers 401 on every order route', async () => {
    for (const path of ['orders', 'orders/x', 'dashboard', 'bootstrap', 'customers', 'customers/x', 'payments', 'search?q=ab', 'files/x']) {
      assert.equal((await h.raw(path, 'GET', undefined, 'none')).status, 401, `GET ${path}`);
    }
    for (const [path, method] of [['orders', 'POST'], ['payments', 'POST'], ['files', 'POST'], ['settings', 'PUT'], ['orders/x', 'DELETE']] as const) {
      assert.equal((await h.raw(path, method, {}, 'none')).status, 401, `${method} ${path}`);
    }
  });
});

describe('audit trail', () => {
  it('records which account did what', async () => {
    const order = await createOrder('Audit QA', 'cs');
    await h.call('payments', 'POST', paymentBody(order.id, 10000), 201, { as: 'cs' });
    const [rows] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>(
      `SELECT a.action, a.entity_id AS entityId, u.username FROM audit_log a JOIN users u ON u.id = a.actor_user_id
       WHERE a.action IN ('order_created', 'payment_recorded') ORDER BY a.id DESC LIMIT 2`,
    );
    assert.deepEqual(rows.map((r) => [r.action, r.username]), [['payment_recorded', 'cs1'], ['order_created', 'cs1']]);
  });
});

describe('private files', () => {
  it('trusts the bytes, not the label', async () => {
    const svg = new TextEncoder().encode('<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>');
    assert.equal((await h.raw('files', 'POST', upload(svg, 'x.png', 'image/png'), 'boss')).status, 400, 'SVG disguised as PNG');
    assert.equal((await h.raw('files', 'POST', upload(svg, 'x.svg', 'image/svg+xml'), 'boss')).status, 400, 'SVG declared honestly');
    assert.equal((await h.raw('files', 'POST', upload(PNG, 'x.jpg', 'image/jpeg'), 'boss')).status, 400, 'PNG declared as JPEG');
    assert.equal((await h.raw('files', 'POST', upload(new TextEncoder().encode('#!/bin/sh\nrm -rf /'), 'x.png', 'image/png'), 'boss')).status, 400, 'script');
    const pdf = new TextEncoder().encode('%PDF-1.4\n%%EOF');
    assert.equal((await h.raw('files', 'POST', upload(pdf, 'bukti.pdf', 'application/pdf', 'design'), 'boss')).status, 400, 'a PDF is not a design image');
    assert.equal((await h.raw('files', 'POST', upload(pdf, 'bukti.pdf', 'application/pdf', 'proof'), 'boss')).status, 201, 'a PDF is a valid proof');
  });

  it('serves only to a logged-in user, never inline-executable, and unknown ids are 404', async () => {
    const { file } = await h.call('files', 'POST', upload(PNG, 'a.png', 'image/png'), 201);
    const id = file.url.split('/').pop();
    assert.equal((await h.raw(`files/${id}`, 'GET', undefined, 'none')).status, 401);
    const ok = await h.raw(`files/${id}`, 'GET', undefined, 'cs');
    assert.equal(ok.status, 200);
    assert.equal(ok.headers['content-type'], 'image/png');
    assert.match(String(ok.headers['content-security-policy']), /sandbox/);
    assert.equal(ok.headers['cache-control'], 'no-store');
    assert.equal((await h.raw('files/00000000-0000-0000-0000-000000000000', 'GET', undefined, 'boss')).status, 404);
    assert.equal((await h.raw('files/..%2F..%2F.env', 'GET', undefined, 'boss')).status, 404);
  });
});

describe('payment ids are validated before they reach SQL', () => {
  it('a non-string orderId or proofId is a 400, never matches another order, and records nothing', async () => {
    const order = await createOrder('Typed ids QA');
    const [[before]] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT COUNT(*) AS n FROM payments');
    // MariaDB would compare 0 with VARCHAR ids numerically: every id starting with a-f equals 0.
    for (const bad of [{ orderId: 0 }, { orderId: [order.id] }, { orderId: order.id, proofId: 0 }]) {
      const res = await h.raw('payments', 'POST', { ...paymentBody(order.id, 1000), ...bad }, 'boss');
      assert.equal(res.status, 400, JSON.stringify(bad));
    }
    const [[after]] = await h.pool.query<import('mysql2/promise').RowDataPacket[]>('SELECT COUNT(*) AS n FROM payments');
    assert.equal(after!.n, before!.n);
  });

  it('an order cannot be attached to a customer by a numeric id', async () => {
    const res = await h.raw('orders', 'POST', { data: { ...draft('Numeric customer'), customerId: 23 } }, 'boss');
    assert.equal(res.status, 400);
  });
});

describe('list pagination', () => {
  it('a huge page number is an empty page, not a server error', async () => {
    for (const list of ['orders', 'payments', 'customers']) {
      const res = await h.raw(`${list}?page=99999999999999999999999`, 'GET', undefined, 'cs');
      assert.equal(res.status, 200, `${list}: ${JSON.stringify(res.json)}`);
      assert.deepEqual(res.json.items, []);
    }
  });
});

describe('database privileges', () => {
  it('the runtime account can never hard-delete orders, payments or history', async () => {
    for (const table of ['orders', 'payments', 'activity', 'attachments', 'counters', 'settings']) {
      await assert.rejects(h.pool.query(`DELETE FROM ${table}`), (e: { code?: string }) => e.code === 'ER_TABLEACCESS_DENIED_ERROR', table);
    }
  });
});

describe('concurrent requests', () => {
  it('two simultaneous payments can never overpay an order', async () => {
    for (let round = 0; round < 5; round++) {
      const order = await createOrder(`Race pay ${round}`);
      const part = Math.ceil(order.total * 0.6); // each fits alone, both together do not
      const results = await Promise.all([
        h.raw('payments', 'POST', paymentBody(order.id, part), 'boss'),
        h.raw('payments', 'POST', paymentBody(order.id, part), 'cs'),
      ]);
      assert.deepEqual(results.map((r) => r.status).sort(), [201, 400], JSON.stringify(results.map((r) => r.json)));
      const fresh = (await h.call(`orders/${order.id}`)).order;
      assert.equal(fresh.paid, part);
      assert.ok(fresh.paid <= fresh.total);
    }
  });

  it('the same payment id sent twice at once is recorded once', async () => {
    const order = await createOrder('Race replay');
    const body = paymentBody(order.id, 100000);
    const results = await Promise.all([h.raw('payments', 'POST', body), h.raw('payments', 'POST', body), h.raw('payments', 'POST', body)]);
    assert.ok(results.every((r) => r.status === 201 || r.status === 200), JSON.stringify(results.map((r) => r.json)));
    assert.equal(results.filter((r) => r.status === 201).length, 1);
    assert.equal((await h.call(`orders/${order.id}`)).order.paid, 100000);
  });

  it('the same full payment ("Lunasi" double-click) sent three times at once is recorded once, and all succeed', async () => {
    const order = await createOrder('Race replay full');
    const body = paymentBody(order.id, order.total);
    const results = await Promise.all([h.raw('payments', 'POST', body), h.raw('payments', 'POST', body), h.raw('payments', 'POST', body)]);
    assert.ok(results.every((r) => r.status === 201 || r.status === 200), JSON.stringify(results.map((r) => [r.status, r.json.error])));
    assert.equal(results.filter((r) => r.status === 201).length, 1);
    assert.equal((await h.call(`orders/${order.id}`)).order.paid, order.total);
  });

  it('ten orders created at once get ten distinct order and invoice numbers', async () => {
    const results = await Promise.all(Array.from({ length: 10 }, (_, i) => h.raw('orders', 'POST', { data: draft(`Race create ${i}`) }, i % 2 ? 'cs' : 'boss')));
    assert.ok(results.every((r) => r.status === 201), JSON.stringify(results.map((r) => r.json).filter((j) => j.error)));
    const orders = results.map((r) => r.json.order);
    assert.equal(new Set(orders.map((o) => o.ref)).size, 10);
    assert.equal(new Set(orders.map((o) => o.invoiceRef)).size, 10);
  });

  it('the edit that loses a race (409) leaves no trace: no activity entry, no orphan customer', async () => {
    type Count = import('mysql2/promise').RowDataPacket & { n: number };
    const counts = async (): Promise<[number, number]> => {
      const [[a]] = await h.pool.query<Count[]>('SELECT COUNT(*) AS n FROM activity');
      const [[c]] = await h.pool.query<Count[]>('SELECT COUNT(*) AS n FROM customers');
      return [a!.n, c!.n];
    };
    for (let round = 0; round < 5; round++) {
      const order = await createOrder(`Race trace ${round}`);
      const before = await counts();
      // Both pass the early version check; the loser is refused by the guarded UPDATE inside the transaction.
      // customerId '' makes each edit insert a new customer first, so a leaked commit would show up as an extra row.
      const edit = (pic: string) => h.raw(`orders/${order.id}`, 'PUT', { data: { ...order.data, customerId: '', pic }, version: order.version }, 'boss');
      const results = await Promise.all([edit('A'), edit('B')]);
      assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
      const [activity, customers] = await counts();
      assert.deepEqual([activity - before[0], customers - before[1]], [1, 1], `round ${round}: only the winner may write`);
    }
  });

  it('two edits of the same version: exactly one wins, the other gets 409', async () => {
    const order = await createOrder('Race edit');
    const edit = (name: string) => h.raw(`orders/${order.id}`, 'PUT', { data: { ...order.data, pic: name }, version: order.version });
    const results = await Promise.all([edit('A'), edit('B')]);
    assert.deepEqual(results.map((r) => r.status).sort(), [200, 409]);
    assert.equal((await h.call(`orders/${order.id}`)).order.version, order.version + 1);
  });
});
