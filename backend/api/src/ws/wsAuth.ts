import { timingSafeEqual } from 'node:crypto';
import type { IncomingMessage } from 'node:http';
import type { Role } from '@droneverse/shared';

/**
 * Browsers can't set headers on a WebSocket, so the session token travels as a
 * subprotocol: `new WebSocket(url, ['bearer', token])`. Using the subprotocol
 * (not the URL query) keeps the token out of proxy access logs.
 */
export const BEARER_PROTOCOL = 'bearer';

export function tokenFromProtocols(header: string | string[] | undefined): string | undefined {
  const value = Array.isArray(header) ? header.join(',') : header;
  if (!value) return undefined;
  const parts = value.split(',').map((p) => p.trim()).filter(Boolean);
  const i = parts.indexOf(BEARER_PROTOCOL);
  return i >= 0 ? parts[i + 1] : undefined;
}

function bearerHeader(req: Pick<IncomingMessage, 'headers'>): string | undefined {
  const header = req.headers.authorization;
  return header?.startsWith('Bearer ') ? header.slice(7) : undefined;
}

function safeEqual(a: string, b: string): boolean {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

function isLoopback(address: string | undefined): boolean {
  return address === '127.0.0.1' || address === '::1' || address === '::ffff:127.0.0.1';
}

export interface BridgeAuthEnv {
  BRIDGE_TOKEN?: string;
  NODE_ENV?: string;
}

/**
 * Decides whether a connection may act as the drone bridge.
 * - BRIDGE_TOKEN set: the bridge must send `Authorization: Bearer <BRIDGE_TOKEN>`.
 * - BRIDGE_TOKEN unset: only local development is allowed (loopback, not production),
 *   so a public deployment without a token never accepts a bridge.
 */
export function bridgeAuthorized(
  req: Pick<IncomingMessage, 'headers'> & { socket: { remoteAddress?: string } },
  env: BridgeAuthEnv = process.env,
): boolean {
  const expected = env.BRIDGE_TOKEN;
  if (expected) {
    const given = bearerHeader(req);
    return given !== undefined && safeEqual(given, expected);
  }
  return env.NODE_ENV !== 'production' && isLoopback(req.socket.remoteAddress);
}

/** Roles that may only watch telemetry, never send drone commands. */
const WATCH_ONLY_ROLES: ReadonlySet<Role> = new Set<Role>(['viewer']);

export function canCommand(role: Role): boolean {
  return !WATCH_ONLY_ROLES.has(role);
}
