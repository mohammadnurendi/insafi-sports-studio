// The internal calculator (public/kalkulator/pricing.js) and the order system (backend/src/orders/lib/domain.js) must
// compute the same money for the same order, so the two can never drift apart silently.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { sampleContent } from './fixtures.ts';
// @ts-expect-error plain JS module of the backend
import { calculate as backendCalculate, SIZES } from '../../backend/src/orders/lib/domain.js';

await import('../../public/kalkulator/pricing.js');
const P = (globalThis as unknown as { InsafiPricing: any }).InsafiPricing;
const pricing = sampleContent().pricing;

// The order configuration the public price list is projected from (backend/src/content/pricing.ts), rebuilt.
const config = {
  version: 1,
  catalogVersion: 2,
  pricingMode: 'flat',
  priceLabel: pricing.priceLabel,
  minOrder: pricing.minOrder,
  materials: pricing.materials,
  extras: Object.fromEntries(pricing.extras.map((x) => [x.id, x.price])),
  sizeFees: Object.fromEntries(SIZES.map((s: string) => [s, pricing.sizeFees.find((f) => f.size === s)?.price ?? 0])),
  collars: pricing.collars,
  team: [{ id: 'owner', name: 'Owner', role: '' }],
  merchant: { name: 'Insafi', contact: '', email: '', address: '', bank: '', footer: '', logo: '' },
};

type Order = ReturnType<typeof P.initial>;
const order = (over: Partial<Order>): Order => ({ ...P.initial(pricing), ...over });

const backend = (s: Order) =>
  backendCalculate(
    {
      items: [
        {
          id: 'a', kind: s.product, label: '', design: 'Utama', materialId: s.materialId, fabricName: s.fabricName,
          pantsMaterialId: s.pantsMaterialId, qty: s.qty, collarId: s.collarId, sizeTarget: s.sizeTarget, customPrice: 0,
          extras: { long: 0, raglan: 0, tatami: 0, logo3d: 0, printing: 0, ...s.extras },
          // The calculator counts sizes per pcs; the order system splits them by sleeve. Price is the same either way.
          sizes: SIZES.map((size: string) => ({ size, short: s.sizes[size] ?? 0, long: 0, qty: s.sizes[size] ?? 0 })),
          players: [],
        },
      ],
      discountType: s.discountType, discount: s.discount, taxRate: s.taxRate, shipping: s.shipping, dp: s.dp, flags: {},
    },
    config,
  );

const money = (r: any) => ({
  rows: r.rows.map((x: any) => [x.qty, x.price, x.total]),
  subtotal: r.subtotal, discount: r.discount, tax: r.tax, total: r.total, deposit: r.deposit,
});

const cases: [string, Partial<Order>][] = [
  ['12 jersey Reguler', { qty: 12 }],
  ['24 jersey Reguler', { qty: 24 }],
  ['jersey Pro, long sleeves, extras, collar with a fee, big sizes', {
    qty: 30, materialId: 'pro', fabricName: 'Microcool', collarId: 'polo',
    extras: { long: 5, raglan: 30, tatami: 2, logo3d: 1, printing: 0 }, sizes: { XXL: 3, '3XL': 2, '4XL': 0, '5XL': 1 },
  }],
  ['set, size fee on jersey and pants, discount %, tax, shipping', {
    product: 'set', qty: 15, materialId: 'premium', fabricName: 'Rabbit', pantsMaterialId: 'premium', collarId: 'custom',
    extras: { long: 0, raglan: 0, tatami: 0, logo3d: 0, printing: 15 }, sizes: { XXL: 4, '3XL': 1, '4XL': 0, '5XL': 0 },
    sizeTarget: 'both', discountType: 'percent', discount: 7.5, taxRate: 11, shipping: 25000, dp: 33,
  }],
  ['pants only (Lotto), rupiah discount', {
    product: 'pants', qty: 20, pantsMaterialId: 'lotto', extras: { long: 0, raglan: 0, tatami: 0, logo3d: 0, printing: 20 },
    sizes: { XXL: 2, '3XL': 0, '4XL': 0, '5XL': 0 }, discount: 50000,
  }],
];

for (const [name, over] of cases) {
  test(`calculator = order system: ${name}`, () => {
    const s = order(over);
    const mine = P.calculate(s, pricing);
    assert.deepEqual(mine.errors, []);
    assert.deepEqual(money(mine), money(backend(s)));
  });
}

test('12 x price and 24 x price, flat per class (no quantity tiers)', () => {
  const reguler = pricing.materials.find((m) => m.id === 'reguler')!.jersey!;
  assert.equal(P.calculate(order({ qty: 12 }), pricing).total, 12 * reguler);
  assert.equal(P.calculate(order({ qty: 24 }), pricing).total, 24 * reguler);
  assert.equal(P.calculate(order({ qty: 600 }), pricing).total, 600 * reguler);
});

test('below the minimum order both refuse', () => {
  const s = order({ qty: pricing.minOrder - 1 });
  assert.match(P.calculate(s, pricing).errors.join(' '), /minimal/);
  assert.throws(() => backend(s), /Minimum/);
});

test('a price list from the server that is not usable is refused', () => {
  assert.notDeepEqual(P.validatePricing({ ...pricing, materials: [{ id: 'x', name: 'X', fabrics: [], jersey: [87000, 79000, 72000, 66000, 59000], pants: null }] }), []);
  assert.notDeepEqual(P.validatePricing({ ...pricing, collars: [] }), []);
  assert.notDeepEqual(P.validatePricing(null), []);
  assert.deepEqual(P.validatePricing(pricing), []);
});
