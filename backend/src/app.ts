import fastifyCookie from '@fastify/cookie';
import fastifyMultipart from '@fastify/multipart';
import fastifyRateLimit from '@fastify/rate-limit';
import Fastify, { type FastifyInstance } from 'fastify';
import { registerAccountRoutes } from './accounts.ts';
import { installAccessControl } from './access.ts';
import { registerAuditRoutes } from './audit.ts';
import { cookieNameFor, createSessionStore, registerAuthRoutes } from './auth.ts';
import type { Config } from './config.ts';
import type { Pool } from './db.ts';
import { registerContentRoutes } from './content/routes.ts';
import { createContentService } from './content/service.ts';
import { registerMediaRoutes } from './media/routes.ts';
import { registerOrderRoutes } from './orders/routes.ts';

/** mysql2 errors carry the full SQL with bound values inlined (`sql`): log only fields that cannot hold data. */
export const loggableError = (error: unknown) => {
  if (!(error instanceof Error)) return { message: String(error) };
  const { code, errno, sqlState } = error as { code?: string; errno?: number; sqlState?: string };
  return { type: error.name, message: error.message, code, errno, sqlState, stack: error.stack };
};

export const buildApp = async (config: Config, pool: Pool): Promise<FastifyInstance> => {
  const app = Fastify({
    // Only nginx on the same host may set X-Forwarded-For; anything else is the client itself.
    trustProxy: '127.0.0.1',
    logger: config.NODE_ENV === 'test' ? false : { level: 'info' },
    bodyLimit: 64 * 1024,
  });

  // text/plain is a CSRF vector (a plain <form> can send it without preflight); accept JSON only.
  app.removeContentTypeParser('text/plain');

  app.setErrorHandler((error: { statusCode?: number; code?: string }, request, reply) => {
    const status = error.statusCode ?? 500;
    if (status >= 500) {
      request.log.error({ err: loggableError(error) }, 'request failed');
      return reply.code(500).send({ error: 'internal' }); // never leak SQL or stack details
    }
    return reply.code(status).send({ error: status === 429 ? 'rate_limited' : (error.code ?? 'bad_request') });
  });

  app.addHook('onSend', async (_request, reply) => {
    // Locked-down defaults. A route may set its own value first (private downloads use a `sandbox` CSP, public
    // images use long-lived caching and are indexable); only headers the route left unset get the default.
    const defaults: Record<string, string> = {
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'no-referrer',
      'x-frame-options': 'DENY',
      'cross-origin-resource-policy': 'same-origin',
      'x-robots-tag': 'noindex, nofollow',
      'cache-control': 'no-store',
      'content-security-policy': "default-src 'none'; frame-ancestors 'none'",
    };
    for (const [name, value] of Object.entries(defaults)) if (!reply.hasHeader(name)) reply.header(name, value);
    if (config.COOKIE_SECURE) reply.header('strict-transport-security', 'max-age=31536000');
  });

  // Clients send Content-Type: json even on body-less DELETE/POST; Fastify would reject that as an empty JSON body.
  app.addHook('onRequest', async (request) => {
    const length = request.headers['content-length'];
    if (request.headers['transfer-encoding'] === undefined && (length === undefined || length === '0')) delete request.headers['content-type'];
  });
  await app.register(fastifyCookie);
  await app.register(fastifyMultipart, { limits: { fileSize: 25 * 1024 * 1024, files: 1, fields: 5, fieldSize: 1024 } });
  // shortcut: in-memory counters, fine for one process; move to a shared store if the API runs as several processes.
  await app.register(fastifyRateLimit, { global: false });

  const sessions = createSessionStore(pool, config);
  installAccessControl(app, config, cookieNameFor(config), sessions.authenticate);

  app.get('/health', { config: { access: 'public' } }, async (_request, reply) => {
    try {
      await pool.query('SELECT 1');
      return { status: 'ok' };
    } catch {
      return reply.code(503).send({ status: 'db_unavailable' });
    }
  });
  registerAuthRoutes(app, pool, config, sessions);
  registerAuditRoutes(app, pool);
  registerAccountRoutes(app, pool, config);
  registerOrderRoutes(app, pool, config);
  const content = createContentService(pool, config.CONTENT_MAX_PUBLIC_BYTES);
  registerMediaRoutes(app, pool, config, content.itemsUsingMedia);
  registerContentRoutes(app, pool, content, config);

  return app;
};
