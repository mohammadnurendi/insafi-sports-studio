import assert from 'node:assert/strict';
import { config, PASSWORD, sessionCookie, setup, totpNow, type Harness } from '../helpers.ts';

export type Who = 'boss' | 'cs' | 'none';
export type Call = (path: string, method?: string, data?: unknown, expected?: number, opts?: { as?: Who }) => Promise<any>; // eslint-disable-line @typescript-eslint/no-explicit-any

/**
 * Gives the ported dashboard suites their old `call(path, method, body, expectedStatus)` helper on top of the real
 * Fastify app and MariaDB. Calls run as the super admin ("boss") unless `{ as: 'cs' | 'none' }` is passed.
 */
export type Raw = (path: string, method: string, data: unknown, as?: Who) => Promise<{ status: number; json: any; headers: Record<string, unknown> }>; // eslint-disable-line @typescript-eslint/no-explicit-any

export const makeHarness = async (): Promise<Harness & { call: Call; raw: Raw; count: () => number }> => {
  const h = await setup();
  const cookies: Record<Who, string> = {
    boss: await sessionCookie(h.app, { username: 'boss', password: PASSWORD, otp: totpNow() }),
    cs: await sessionCookie(h.app, { username: 'cs1', password: PASSWORD }),
    none: '',
  };
  let checks = 0;
  /** One request, no status assertion: for tests that need to see the raw outcome (races, forbidden calls). */
  const raw: Raw = async (path, method, data, as = 'boss') => {
    const headers: Record<string, string> = { origin: config.ALLOWED_ORIGIN };
    const cookie = cookies[as];
    if (cookie) headers.cookie = cookie;
    let payload: string | Buffer | undefined;
    if (data instanceof FormData) {
      const encoded = new Response(data);
      headers['content-type'] = encoded.headers.get('content-type') ?? '';
      payload = Buffer.from(await encoded.arrayBuffer());
    } else if (data !== undefined) {
      headers['content-type'] = 'application/json';
      payload = JSON.stringify(data);
    }
    const res = await h.app.inject({ method: method as 'GET', url: `/api/admin/${path}`, headers, payload });
    let json: unknown = res.body;
    try { json = JSON.parse(res.body); } catch { /* binary or empty body: keep the raw text */ }
    return { status: res.statusCode, json, headers: res.headers };
  };
  const call: Call = async (path, method = 'GET', data, expected = 200, opts = {}) => {
    const { status, json } = await raw(path, method, data, opts.as);
    assert.equal(status, expected, `${method} ${path} => ${status} ${JSON.stringify(json).slice(0, 400)}`);
    checks++;
    return json;
  };
  return { ...h, call, raw, count: () => checks };
};
