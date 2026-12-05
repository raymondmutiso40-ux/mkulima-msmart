
import { randomBytes } from 'node:crypto';
import type { FastifyInstance } from 'fastify';
import {
  DEMO_USER_EMAIL,
  loginInputSchema,
  registerInputSchema,
  type AuthResponse,
  type User,
} from '@droneverse/shared';
import { getPool } from '../db/pool.js';
import { hashPassword, verifyPassword } from '../domain/password.js';
import { hashToken, newSessionToken, SESSION_DAYS } from '../domain/sessions.js';
import { requireAuth } from './authGuard.js';

// Used when the email is unknown to reduce login timing differences.
const DUMMY_HASH_PROMISE = hashPassword('not-a-real-password');

async function startSession(userId: string, days: number = SESSION_DAYS): Promise<string> {
  const token = newSessionToken();

  await getPool().query(
    `insert into sessions (user_id, token_hash, expires_at)
     values ($1, $2, now() + make_interval(days => $3))`,
    [userId, hashToken(token), days],
  );

  return token;
}

/** Demo sessions are short-lived; the browser simply gets a new one later. */
const DEMO_SESSION_DAYS = 1;

/** DEMO_MODE=1 lets visitors use the app as a shared demo account without signing in. */
export function demoModeEnabled(env: NodeJS.ProcessEnv = process.env): boolean {
  return /^(1|true|yes)$/i.test(env.DEMO_MODE ?? '');
}

export async function authRoutes(app: FastifyInstance) {
  // PUBLIC REGISTRATION
  // Every new public account receives the farmer role.
  // Users cannot select their own privileged role.
  app.post('/auth/register', async (req, reply) => {
    const input = registerInputSchema.parse(req.body);
    const passwordHash = await hashPassword(input.password);

    try {
      const { rows } = await getPool().query<User>(
        `insert into users (email, password_hash, name, role)
         values ($1, $2, $3, 'farmer')
         returning id, email, name, role`,
        [input.email, passwordHash, input.name],
      );

      const user = rows[0]!;

      const body: AuthResponse = {
        token: await startSession(user.id),
        user,
      };

      return reply.code(201).send(body);
    } catch (err) {
      if ((err as { code?: string }).code === '23505') {
        return reply.code(409).send({
          error: 'An account with that email already exists',
        });
      }

      throw err;
    }
  });

  // DEMO SIGN-IN (only when DEMO_MODE=1)
  // Everyone shares one 'farmer' account that has no usable password. Drone commands
  // from it are limited to the simulated drone (see TelemetryRelay).
  app.post('/auth/demo', async (_req, reply) => {
    if (!demoModeEnabled()) return reply.code(404).send({ error: 'Not found' });

    const unusablePassword = await hashPassword(randomBytes(32).toString('base64url'));
    const { rows } = await getPool().query<User>(
      `insert into users (email, password_hash, name, role)
       values ($1, $2, 'Demo farmer', 'farmer')
       on conflict (email) do update set email = excluded.email
       returning id, email, name, role`,
      [DEMO_USER_EMAIL, unusablePassword],
    );
    const user = rows[0]!;

    const body: AuthResponse = {
      token: await startSession(user.id, DEMO_SESSION_DAYS),
      user,
    };
    return body;
  });

  // LOGIN
  app.post('/auth/login', async (req, reply) => {
    const input = loginInputSchema.parse(req.body);

    const { rows } = await getPool().query<
      User & { password_hash: string }
    >(
      `select id, email, name, role, password_hash
       from users
       where email = $1`,
      [input.email],
    );

    const row = rows[0];

    const ok = await verifyPassword(
      input.password,
      row?.password_hash ?? (await DUMMY_HASH_PROMISE),
    );

    if (!row || !ok) {
      return reply.code(401).send({
        error: 'Wrong email or password',
      });
    }

    const { password_hash: _omit, ...user } = row;

    const body: AuthResponse = {
      token: await startSession(user.id),
      user,
    };

    return body;
  });

  // LOGOUT
  app.post(
    '/auth/logout',
    { preHandler: requireAuth },
    async (req, reply) => {
      await getPool().query(
        'delete from sessions where token_hash = $1',
        [hashToken(req.sessionToken!)],
      );

      return reply.code(204).send();
    },
  );

  // CURRENT AUTHENTICATED USER
  app.get(
    '/auth/me',
    { preHandler: requireAuth },
    async (req) => ({
      user: req.user,
    }),
  );
}
