import cors from '@fastify/cors';
import Fastify, { type FastifyError, type FastifyInstance } from 'fastify';
import { WebSocketServer } from 'ws';
import { ZodError } from 'zod';
import { authRoutes } from './routes/auth.js';
import { adminRoutes } from './routes/admin.js';
import { droneRoutes } from './routes/drones.js';
import { farmRoutes } from './routes/farms.js';
import { fieldRoutes } from './routes/fields.js';
import { missionRoutes } from './routes/missions.js';
import { findSessionUser } from './routes/authGuard.js';
import { TelemetryRelay } from './ws/TelemetryRelay.js';
import { BEARER_PROTOCOL, bridgeAuthorized, tokenFromProtocols } from './ws/wsAuth.js';
import { isDemoUser, type User } from '@droneverse/shared';
import type { Duplex } from 'node:stream';
import { registerWeb, rewriteForWeb } from './web.js';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export interface BuildAppOptions {
  /** Session lookup for WebSocket auth; tests can replace the database query. */
  findSessionUser?: (token: string) => Promise<User | undefined>;
  /**
   * Built frontend folder. When set, this one app serves the website too and the
   * API answers under /api (see web.ts). Unset: API only, routes at the root.
   */
  webDist?: string;
}

function rejectUpgrade(socket: Duplex, status: 401 | 403 | 503): void {
  const text = { 401: 'Unauthorized', 403: 'Forbidden', 503: 'Service Unavailable' }[status];
  const CRLF = '\r\n';
  socket.end(
    [`HTTP/1.1 ${status} ${text}`, 'Connection: close', 'Content-Length: 0', '', ''].join(CRLF),
  );
}

export function buildApp(options: BuildAppOptions = {}): FastifyInstance {
  const lookupSession = options.findSessionUser ?? findSessionUser;
  const webDist = options.webDist;
  const app = Fastify({
    logger: process.env.NODE_ENV !== 'test',
    rewriteUrl: (req) => (webDist ? rewriteForWeb(req.url ?? '/') : (req.url ?? '/')),
  });
  if (webDist) registerWeb(app, webDist);
  app.register(cors, {
  origin: process.env.FRONTEND_URL
    ? process.env.FRONTEND_URL.split(',').map((url) => url.trim())
    : true,
});
  const relay = new TelemetryRelay();
  const websocketServer = new WebSocketServer({
    noServer: true,
    // Echo the 'bearer' subprotocol the browser offered alongside its token.
    handleProtocols: (protocols) => (protocols.has(BEARER_PROTOCOL) ? BEARER_PROTOCOL : false),
  });

  app.server.on('upgrade', async (request, socket, head) => {
    const path = new URL(request.url ?? '/', 'http://localhost').pathname;
    if (path !== '/ws/bridge' && path !== '/ws/telemetry') {
      socket.destroy();
      return;
    }

    if (path === '/ws/bridge') {
      // Only the real drone bridge (BRIDGE_TOKEN) may feed telemetry and receive commands.
      if (!bridgeAuthorized(request)) return rejectUpgrade(socket, 401);
      websocketServer.handleUpgrade(request, socket, head, (client) => {
        relay.attachBridge(client);
        client.on('message', (data) => relay.receiveBridge(client, data.toString()));
        client.on('close', () => relay.disconnectBridge(client));
      });
      return;
    }

    // Browsers must be signed in to watch telemetry or send commands.
    const token = tokenFromProtocols(request.headers['sec-websocket-protocol']);
    if (!token) return rejectUpgrade(socket, 401);
    let user: User | undefined;
    try {
      user = await lookupSession(token);
    } catch (err) {
      app.log.error({ code: (err as { code?: string }).code }, 'websocket auth failed');
      return rejectUpgrade(socket, 503);
    }
    if (!user) return rejectUpgrade(socket, 401);
    if (socket.destroyed) return;

    const role = user.role;
    const demo = isDemoUser(user);
    websocketServer.handleUpgrade(request, socket, head, (client) => {
      relay.addBrowser(client, role, { demo });
      client.on('message', (data) => relay.receiveBrowser(client, data.toString()));
      client.on('close', () => relay.removeBrowser(client));
    });
  });

  app.addHook('onClose', async () => {
    await new Promise<void>((resolve) => websocketServer.close(() => resolve()));
  });

  app.setErrorHandler((err: FastifyError, req, reply) => {
    if (err instanceof ZodError) {
      return reply.code(400).send({
        error: 'Invalid input',
        issues: err.issues.map((i) => ({ path: i.path.join('.'), message: i.message })),
      });
    }
    if (err.statusCode && err.statusCode < 500) return reply.send(err);
    // Not err.message: database errors can contain the host name.
    req.log.error({ code: (err as { code?: string }).code }, 'request failed');
    return reply.code(500).send({ error: 'Something went wrong' });
  });

  // Reject malformed ids before they reach the database.
  app.addHook('preValidation', async (req, reply) => {
    const params = req.params as Record<string, string> | undefined;
    for (const [key, value] of Object.entries(params ?? {})) {
      if (/(^|[a-z])id$/i.test(key) && !UUID.test(value)) {
        return reply.code(404).send({ error: 'Not found' });
      }
    }
  });

  app.get('/health', async () => ({ status: 'ok', service: 'mkulima-msmart-api' }));
  app.register(authRoutes);
  app.register(adminRoutes);
  app.register(farmRoutes);
  app.register(fieldRoutes);
  app.register(droneRoutes);
  app.register(missionRoutes);

  return app;
}
