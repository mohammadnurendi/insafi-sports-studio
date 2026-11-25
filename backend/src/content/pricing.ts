// The order configuration (settings.config) is the single price source. The website gets a read-only projection of it,
// never a copy: changing a price in Pengaturan changes orders and the public site at the same moment.
import { plainTextProblem } from './schemas.ts';

type Material = { id: string; name: string; fabrics?: string[]; jersey: number | null; pants: number | null; active?: boolean };
type Collar = { id: string; name: string; fee: number; active?: boolean };
export type PriceConfig = {
  priceLabel: string;
  minOrder: number;
  materials: Material[];
  extras: Record<string, number>;
  sizeFees: Record<string, number>;
  collars: Collar[];
  merchant?: Record<string, string>;
  invoiceNumbering?: unknown;
};

const EXTRA_LABELS: Record<string, string> = {
  long: 'Tangan panjang',
  raglan: 'Pola raglan',
  tatami: 'Logo tatami',
  logo3d: 'Logo 3D',
  printing: 'Celana printing',
};
const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '3XL', '4XL', '5XL'];

/** Public fields only (no merchant profile, bank account, team, invoice numbering) and only keys the site knows. */
export const publicPricing = (c: PriceConfig) => ({
  priceLabel: String(c.priceLabel ?? ''),
  minOrder: c.minOrder,
  materials: c.materials
    .filter((m) => m.active !== false)
    .map((m) => ({ id: m.id, name: String(m.name), fabrics: (m.fabrics ?? []).map(String), jersey: m.jersey, pants: m.pants })),
  extras: Object.keys(EXTRA_LABELS).filter((id) => Number.isFinite(c.extras[id])).map((id) => ({ id, label: EXTRA_LABELS[id]!, price: c.extras[id]! })),
  sizeFees: SIZES.filter((size) => Number.isFinite(c.sizeFees[size])).map((size) => ({ size, price: c.sizeFees[size]! })),
  collars: c.collars.filter((k) => k.active !== false).map((k) => ({ id: k.id, name: String(k.name), fee: k.fee })),
});

/** Strings of the configuration that the public site shows must be plain text, like CMS content. Null = fine. */
export const configTextProblem = (c: PriceConfig): string | null => {
  for (const m of c.materials) {
    if (m.fabrics && m.fabrics.length > 30) return `Kain bahan ${m.id}: maksimal 30 pilihan.`;
  }
  const shown: [string, unknown][] = [
    ['Nama pricelist', c.priceLabel],
    ...c.materials.flatMap((m): [string, unknown][] => [[`Nama bahan ${m.id}`, m.name], ...(m.fabrics ?? []).map((f): [string, unknown] => [`Kain bahan ${m.id}`, f])]),
    ...c.collars.map((k): [string, unknown] => [`Nama kerah ${k.id}`, k.name]),
  ];
  for (const [label, value] of shown) {
    if (typeof value !== 'string') return `${label}: harus teks.`;
    const problem = plainTextProblem(value);
    if (problem) return `${label}: ${problem}`;
  }
  return null;
};

/** The price part of a configuration: what "restore a price revision" brings back (never the profile or bank account). */
export const priceFields = (c: PriceConfig) => ({
  priceLabel: c.priceLabel, minOrder: c.minOrder, materials: c.materials, extras: c.extras, sizeFees: c.sizeFees, collars: c.collars,
});

export type ConfigChange = { field: string; from: unknown; to: unknown };

/**
 * Every difference between two configurations that matters for money or for documents customers receive, with old and
 * new value, for the audit log: prices, names, fabrics, business profile incl. bank account, invoice numbering.
 */
export const configChanges = (before: PriceConfig, after: PriceConfig): ConfigChange[] => {
  const changes: ConfigChange[] = [];
  const add = (field: string, from: unknown, to: unknown) => {
    if (JSON.stringify(from) !== JSON.stringify(to)) changes.push({ field, from: from ?? null, to: to ?? null });
  };
  add('priceLabel', before.priceLabel, after.priceLabel);
  add('minOrder', before.minOrder, after.minOrder);
  const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));
  const [m0, m1] = [byId(before.materials), byId(after.materials)];
  for (const id of new Set([...m0.keys(), ...m1.keys()])) {
    const a = m0.get(id), b = m1.get(id);
    add(`materials.${id}.jersey`, a?.jersey, b?.jersey);
    add(`materials.${id}.pants`, a?.pants, b?.pants);
    add(`materials.${id}.active`, a ? a.active !== false : undefined, b ? b.active !== false : undefined);
    add(`materials.${id}.name`, a?.name, b?.name);
    add(`materials.${id}.fabrics`, a?.fabrics, b?.fabrics);
  }
  for (const k of new Set([...Object.keys(before.extras), ...Object.keys(after.extras)])) add(`extras.${k}`, before.extras[k], after.extras[k]);
  for (const k of new Set([...Object.keys(before.sizeFees), ...Object.keys(after.sizeFees)])) add(`sizeFees.${k}`, before.sizeFees[k], after.sizeFees[k]);
  const [c0, c1] = [byId(before.collars), byId(after.collars)];
  for (const id of new Set([...c0.keys(), ...c1.keys()])) {
    add(`collars.${id}.fee`, c0.get(id)?.fee, c1.get(id)?.fee);
    add(`collars.${id}.active`, c0.has(id) ? c0.get(id)!.active !== false : undefined, c1.has(id) ? c1.get(id)!.active !== false : undefined);
    add(`collars.${id}.name`, c0.get(id)?.name, c1.get(id)?.name);
  }
  const [p0, p1] = [before.merchant ?? {}, after.merchant ?? {}];
  for (const k of ['name', 'contact', 'email', 'address', 'bank', 'footer']) add(`merchant.${k}`, p0[k], p1[k]);
  if (p0.logo !== p1.logo) changes.push({ field: 'merchant.logo', from: p0.logo ? '(logo lama)' : null, to: p1.logo ? '(logo baru)' : null });
  add('invoiceNumbering', before.invoiceNumbering, after.invoiceNumbering);
  return changes;
};
