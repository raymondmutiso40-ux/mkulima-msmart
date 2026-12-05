
import type { FastifyReply, FastifyRequest } from 'fastify';
import type { Role, User } from '@droneverse/shared';
import { getPool } from '../db/pool.js';
import { hashToken } from '../domain/sessions.js';

declare module 'fastify' {
  interface FastifyRequest {
    user?: User;
    sessionToken?: string;
  }
}

/** Looks up the user for a live (unexpired) session token. */
export async function findSessionUser(token: string): Promise<User | undefined> {
  const { rows } = await getPool().query<User>(
    `select u.id, u.email, u.name, u.role
       from sessions s
       join users u on u.id = s.user_id
      where s.token_hash = $1
        and s.expires_at > now()`,
    [hashToken(token)],
  );
  return rows[0];
}

/**
 * Requires a valid Authorization: Bearer <token> header.
 */
export async function requireAuth(
  req: FastifyRequest,
  reply: FastifyReply,
): Promise<void> {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ')
    ? header.slice(7)
    : undefined;

  if (!token) {
    reply.code(401).send({ error: 'Not signed in' });
    return;
  }

  const user = await findSessionUser(token);

  if (!user) {
    reply.code(401).send({ error: 'Session expired' });
    return;
  }

  req.user = user;
  req.sessionToken = token;
}

/**
 * Requires the authenticated user to have one of the specified roles.
 *
 * Example:
 * preHandler: [requireAuth, requireRole('owner')]
 */
export function requireRole(...allowedRoles: Role[]) {
  return async (
    req: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> => {
    if (!req.user) {
      reply.code(401).send({ error: 'Authentication required' });
      return;
    }

    if (!allowedRoles.includes(req.user.role)) {
      reply.code(403).send({
        error: 'Access denied',
        message: 'Your account does not have permission to perform this action.',
      });
      return;
    }
  };
}
