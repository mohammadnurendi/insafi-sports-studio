import type { FastifyInstance } from 'fastify';
import type { Config } from './config.ts';

export type Role = 'super_admin' | 'cs';
export type Access = 'public' | readonly Role[];
export type SessionUser = { id: number; username: string; displayName: string; role: Role; mustChangePassword: boolean };

declare module 'fastify' {
  interface FastifyContextConfig {
    access?: Access;
    /** Routes usable while the account still has a temporary password (who am I, logout, change password). */
    allowTempPassword?: boolean;
  }
  interface FastifyRequest {
    user: SessionUser | null;
    sessionToken: string | null;
  }
}

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Default deny: every route must declare `config.access`, or registration fails at boot.
 * Must be installed after @fastify/cookie and before any route.
 */
export const installAccessControl = (
  app: FastifyInstance,
  config: Config,
  cookieName: string,
  authenticate: (token: string) => Promise<SessionUser | null>,
): void => {
  app.decorateRequest('user', null);
  app.decorateRequest('sessionToken', null);

  app.addHook('onRoute', (route) => {
    const access = route.config?.access;
    if (access === undefined || (access !== 'public' && access.length === 0)) {
      throw new Error(`Route ${String(route.method)} ${route.url} has no access declaration`);
    }
  });

  app.addHook('onRequest', async (request, reply) => {
    // CSRF: SameSite=Lax plus an exact Origin match on every state-changing request.
    if (!SAFE_METHODS.has(request.method) && request.headers.origin !== config.ALLOWED_ORIGIN) {
      return reply.code(403).send({ error: 'bad_origin' });
    }
    if (request.is404) return;

    const access = request.routeOptions.config.access;
    if (access === 'public') return;
    if (access === undefined) return reply.code(403).send({ error: 'forbidden' });

    const token = request.cookies[cookieName];
    const user = token ? await authenticate(token) : null;
    if (!user) return reply.code(401).send({ error: 'unauthenticated' });
    if (!access.includes(user.role)) return reply.code(403).send({ error: 'forbidden' });
    if (user.mustChangePassword && !request.routeOptions.config.allowTempPassword) {
      return reply.code(403).send({ error: 'password_change_required' });
    }
    request.user = user;
    request.sessionToken = token ?? null;
  });
};
