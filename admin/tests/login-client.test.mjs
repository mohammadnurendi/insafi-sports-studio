import assert from 'node:assert/strict';
import { afterEach, describe, it } from 'node:test';
import { api, login } from '../app/lib/client.js';

const realFetch = globalThis.fetch;
const events = [];
globalThis.window = { dispatchEvent: (e) => events.push(e.type) };
const reply = (status, body) => { const calls = []; globalThis.fetch = async (url, init) => { calls.push({ url, init }); return Response.json(body, { status }); }; return calls; };
afterEach(() => { globalThis.fetch = realFetch; events.length = 0; });

describe('admin API client', () => {
  it('logs in against /api/admin on the same origin, sending username, password and the second step', async () => {
    const calls = reply(200, { user: { username: 'cs1', role: 'cs', mustChangePassword: false } });
    const user = await login('cs1', 'rahasia-panjang-123', { otp: '123456' });
    assert.equal(user.username, 'cs1');
    assert.equal(calls[0].url, '/api/admin/auth/login');
    assert.equal(calls[0].init.credentials, 'same-origin');
    assert.deepEqual(JSON.parse(calls[0].init.body), { username: 'cs1', password: 'rahasia-panjang-123', otp: '123456' });
  });

  it('marks the second-step request with code otp_required instead of a generic failure', async () => {
    reply(401, { error: 'otp_required' });
    await assert.rejects(login('boss', 'x'), (e) => e.code === 'otp_required' && /6 digit/.test(e.message));
    assert.deepEqual(events, [], 'a login attempt never ends a session');
  });

  it('turns backend codes into sentences, and never reveals which part of a login was wrong', async () => {
    reply(401, { error: 'invalid_credentials' });
    await assert.rejects(login('cs1', 'salah'), /Username atau password salah/);
  });

  it('signals a lost session on 401 and a temporary password on 403 password_change_required', async () => {
    reply(401, { error: 'unauthenticated' });
    await assert.rejects(api('orders'), (e) => e.status === 401);
    reply(403, { error: 'password_change_required' });
    await assert.rejects(api('orders'), /Ganti password sementara/);
    assert.deepEqual(events, ['insafi-session-ended', 'insafi-password-change']);
  });

  it('passes business-rule messages from the order logic through unchanged', async () => {
    reply(409, { error: 'DP minimal 50% sebelum produksi.' });
    await assert.rejects(api('orders/1/stage', { method: 'PATCH', body: {} }), /DP minimal 50%/);
  });
});
