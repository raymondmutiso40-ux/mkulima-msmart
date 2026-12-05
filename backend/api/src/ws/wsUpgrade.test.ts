import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { AddressInfo } from 'node:net';
import type { FastifyInstance } from 'fastify';
import { WebSocket } from 'ws';
import type { User } from '@droneverse/shared';
import { buildApp } from '../app.js';

const operator: User = {
  id: '00000000-0000-4000-8000-000000000001',
  email: 'operator@example.com',
  name: 'Test Operator',
  role: 'operator',
};

let app: FastifyInstance;
let base: string;
const savedToken = process.env.BRIDGE_TOKEN;

/** Resolves with the HTTP status if the upgrade is refused, or 'open' if accepted. */
function connect(path: string, init?: { protocols?: string[]; headers?: Record<string, string> }) {
  return new Promise<{ result: number | 'open'; protocol?: string; first?: unknown }>((resolve) => {
    const ws = new WebSocket(`${base}${path}`, init?.protocols ?? [], { headers: init?.headers });
    ws.once('unexpected-response', (_req, res) => {
      resolve({ result: res.statusCode ?? 0 });
      ws.terminate();
    });
    ws.once('open', () => {
      const protocol = ws.protocol;
      ws.once('message', (data) => {
        resolve({ result: 'open', protocol, first: JSON.parse(data.toString()) });
        ws.close();
      });
      // The bridge endpoint sends nothing on connect.
      if (path === '/ws/bridge') {
        resolve({ result: 'open', protocol });
        ws.close();
      }
    });
    ws.once('error', () => undefined);
  });
}

beforeEach(async () => {
  app = buildApp({
    findSessionUser: async (token) => (token === 'good-session-token' ? operator : undefined),
  });
  await app.listen({ host: '127.0.0.1', port: 0 });
  base = `ws://127.0.0.1:${(app.server.address() as AddressInfo).port}`;
});

afterEach(async () => {
  await app.close();
  if (savedToken === undefined) delete process.env.BRIDGE_TOKEN;
  else process.env.BRIDGE_TOKEN = savedToken;
});

describe('telemetry websocket auth', () => {
  it('refuses browsers that are not signed in', async () => {
    expect((await connect('/ws/telemetry')).result).toBe(401);
  });

  it('refuses unknown or expired session tokens', async () => {
    expect((await connect('/ws/telemetry', { protocols: ['bearer', 'stolen-or-expired'] })).result).toBe(401);
  });

  it('accepts a signed-in browser and sends the bridge status', async () => {
    const res = await connect('/ws/telemetry', { protocols: ['bearer', 'good-session-token'] });
    expect(res.result).toBe('open');
    expect(res.protocol).toBe('bearer');
    expect(res.first).toMatchObject({ type: 'bridge', online: false });
  });
});

describe('bridge websocket auth', () => {
  it('refuses a bridge without the configured BRIDGE_TOKEN', async () => {
    process.env.BRIDGE_TOKEN = 'bridge-secret';
    expect((await connect('/ws/bridge')).result).toBe(401);
    expect(
      (await connect('/ws/bridge', { headers: { Authorization: 'Bearer wrong' } })).result,
    ).toBe(401);
  });

  it('accepts a bridge with the configured BRIDGE_TOKEN', async () => {
    process.env.BRIDGE_TOKEN = 'bridge-secret';
    const res = await connect('/ws/bridge', { headers: { Authorization: 'Bearer bridge-secret' } });
    expect(res.result).toBe('open');
  });

  it('allows a local development bridge when no BRIDGE_TOKEN is set', async () => {
    delete process.env.BRIDGE_TOKEN;
    expect((await connect('/ws/bridge')).result).toBe('open');
  });
});
