// The admin UI keeps copies of the order rules for instant form feedback (admin/app/lib). The backend copy is the
// authority; this test fails as soon as the two drift, so a rule changed on one side cannot silently differ.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { describe, it } from 'node:test';

const backendLib = new URL('../src/orders/lib/', import.meta.url);
const adminLib = new URL('../../admin/app/lib/', import.meta.url);
const SHARED = ['catalog.js', 'default-config.js', 'domain.js', 'invoice-number.js', 'order-edit.js', 'payment-rules.js'];

// Line endings depend on the git checkout, not on the rules.
const text = async (url: URL) => (await readFile(url, 'utf8')).replace(/\r\n/g, '\n');

describe('order rules shared with the admin UI', () => {
  for (const file of SHARED) {
    it(`admin/app/lib/${file} is identical to backend/src/orders/lib/${file}`, async () => {
      const [backend, admin] = await Promise.all([text(new URL(file, backendLib)), text(new URL(file, adminLib))]);
      assert.ok(backend === admin, `${file} differs: copy backend/src/orders/lib/${file} over admin/app/lib/${file}`);
    });
  }

  it('admin/app/lib/default-config.json holds the same defaults as default-config.js', async () => {
    const json = JSON.parse(await text(new URL('default-config.json', adminLib)));
    const { default: js } = await import('../src/orders/lib/default-config.js');
    assert.deepEqual(json, js);
  });
});
