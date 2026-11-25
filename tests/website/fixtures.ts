// A small payload in the exact shape of GET /api/public/content (copied from the seeded dev backend).
import { readFileSync } from 'node:fs';
import type { PublicContent } from '../../src/lib/site-content.ts';

const raw = readFileSync(new URL('./sample-content.json', import.meta.url), 'utf8');

/** A fresh deep copy each call, so tests can mutate it freely. */
export const sampleContent = (): PublicContent => JSON.parse(raw);
