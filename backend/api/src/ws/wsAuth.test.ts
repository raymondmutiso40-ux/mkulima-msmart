import { describe, expect, it } from 'vitest';
import { bridgeAuthorized, canCommand, tokenFromProtocols } from './wsAuth.js';

const req = (remoteAddress: string, authorization?: string) => ({
  headers: authorization ? { authorization } : {},
  socket: { remoteAddress },
});

describe('tokenFromProtocols', () => {
  it('reads the token that follows the bearer subprotocol', () => {
    expect(tokenFromProtocols('bearer, abc_DEF-123')).toBe('abc_DEF-123');
    expect(tokenFromProtocols(['bearer', 'tok'])).toBe('tok');
  });

  it('returns undefined without a bearer subprotocol or token', () => {
    expect(tokenFromProtocols(undefined)).toBeUndefined();
    expect(tokenFromProtocols('chat')).toBeUndefined();
    expect(tokenFromProtocols('bearer')).toBeUndefined();
  });
});

describe('bridgeAuthorized', () => {
  it('requires the exact BRIDGE_TOKEN when one is configured', () => {
    const env = { BRIDGE_TOKEN: 'secret-token', NODE_ENV: 'production' };
    expect(bridgeAuthorized(req('203.0.113.5', 'Bearer secret-token'), env)).toBe(true);
    expect(bridgeAuthorized(req('203.0.113.5', 'Bearer wrong-token'), env)).toBe(false);
    expect(bridgeAuthorized(req('203.0.113.5', 'Bearer secret'), env)).toBe(false);
    expect(bridgeAuthorized(req('203.0.113.5'), env)).toBe(false);
  });

  it('still requires the token from loopback when one is configured', () => {
    expect(bridgeAuthorized(req('127.0.0.1'), { BRIDGE_TOKEN: 'secret-token' })).toBe(false);
  });

  it('without a token, allows only local development connections', () => {
    expect(bridgeAuthorized(req('127.0.0.1'), {})).toBe(true);
    expect(bridgeAuthorized(req('::1'), {})).toBe(true);
    expect(bridgeAuthorized(req('203.0.113.5'), {})).toBe(false);
  });

  it('without a token, never allows a bridge in production', () => {
    expect(bridgeAuthorized(req('127.0.0.1'), { NODE_ENV: 'production' })).toBe(false);
  });
});

describe('canCommand', () => {
  it('lets viewers watch but not command', () => {
    expect(canCommand('viewer')).toBe(false);
    for (const role of ['owner', 'manager', 'operator', 'farmer'] as const) {
      expect(canCommand(role)).toBe(true);
    }
  });
});
