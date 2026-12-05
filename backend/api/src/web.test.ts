import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { FastifyInstance } from 'fastify';
import { buildApp } from './app.js';
import { findWebDist, rewriteForWeb } from './web.js';

describe('rewriteForWeb', () => {
  it('strips /api for API routes', () => {
    expect(rewriteForWeb('/api/farms')).toBe('/farms');
    expect(rewriteForWeb('/api/farms?x=1')).toBe('/farms?x=1');
    expect(rewriteForWeb('/api')).toBe('/');
    expect(rewriteForWeb('/api?x=1')).toBe('/?x=1');
  });

  it('keeps /health and /ws as they are', () => {
    expect(rewriteForWeb('/health')).toBe('/health');
    expect(rewriteForWeb('/ws/telemetry')).toBe('/ws/telemetry');
  });

  it('sends everything else, including page routes that share API names, to the website', () => {
    expect(rewriteForWeb('/')).toBe('/__web/');
    expect(rewriteForWeb('/farms')).toBe('/__web/farms');
    expect(rewriteForWeb('/admin')).toBe('/__web/admin');
    expect(rewriteForWeb('/apis')).toBe('/__web/apis');
  });
});

describe('single-app mode (API + website)', () => {
  let dist: string;
  let app: FastifyInstance;

  beforeAll(async () => {
    dist = mkdtempSync(join(tmpdir(), 'web-dist-'));
    writeFileSync(join(dist, 'index.html'), '<!doctype html><title>Mkulima</title>');
    mkdirSync(join(dist, 'assets'));
    writeFileSync(join(dist, 'assets', 'app.js'), 'console.log(1)');
    app = buildApp({ webDist: dist });
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
    rmSync(dist, { recursive: true, force: true });
  });

  it('serves the website at / and on page routes that share names with API routes', async () => {
    for (const url of ['/', '/farms', '/farms/123/plan', '/admin', '/login']) {
      const res = await app.inject({ method: 'GET', url });
      expect(res.statusCode, url).toBe(200);
      expect(res.headers['content-type'], url).toContain('text/html');
      expect(res.body, url).toContain('Mkulima');
    }
  });

  it('serves built assets with long-lived caching, and 404s missing ones', async () => {
    const ok = await app.inject({ method: 'GET', url: '/assets/app.js' });
    expect(ok.statusCode).toBe(200);
    expect(ok.headers['content-type']).toContain('text/javascript');
    expect(ok.headers['cache-control']).toContain('immutable');
    expect((await app.inject({ method: 'GET', url: '/assets/missing.js' })).statusCode).toBe(404);
  });

  it('does not serve files outside the website folder', async () => {
    const res = await app.inject({ method: 'GET', url: '/..%2F..%2Fpackage.json' });
    expect([403, 404]).toContain(res.statusCode);
  });

  it('answers API routes under /api (still protected)', async () => {
    const res = await app.inject({ method: 'GET', url: '/api/farms' });
    expect(res.statusCode).toBe(401);
    expect(res.headers['content-type']).toContain('application/json');
  });

  it('keeps the health check at /health and /api/health', async () => {
    for (const url of ['/health', '/api/health']) {
      const res = await app.inject({ method: 'GET', url });
      expect(res.statusCode, url).toBe(200);
      expect(res.json(), url).toEqual({ status: 'ok', service: 'mkulima-msmart-api' });
    }
  });
});

describe('API-only mode (default, used by pnpm dev)', () => {
  it('keeps API routes at the root and serves no website', async () => {
    const app = buildApp();
    expect((await app.inject({ method: 'GET', url: '/farms' })).statusCode).toBe(401);
    expect((await app.inject({ method: 'GET', url: '/' })).statusCode).toBe(404);
    await app.close();
  });
});

describe('findWebDist', () => {
  it('returns the first folder that contains index.html', () => {
    const dir = mkdtempSync(join(tmpdir(), 'web-find-'));
    writeFileSync(join(dir, 'index.html'), '');
    expect(findWebDist([undefined, join(dir, 'nope'), dir])).toBe(dir);
    expect(findWebDist([join(dir, 'nope')])).toBeUndefined();
    rmSync(dir, { recursive: true, force: true });
  });
});
