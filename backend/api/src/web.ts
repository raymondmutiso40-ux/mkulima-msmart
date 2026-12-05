import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import type { FastifyInstance } from 'fastify';

/**
 * Single-app mode: the API also serves the built frontend (frontend/dist).
 * URL layout when enabled:
 *   /api/...           -> API routes (the "/api" prefix is stripped, same as the Vite dev proxy)
 *   /health            -> API health check
 *   /ws/...            -> WebSockets (handled on the raw server, never reaches routing)
 *   everything else    -> frontend files, falling back to index.html for client-side routes
 */
export const WEB_ROUTE_PREFIX = '/__web';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.gif': 'image/gif',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.txt': 'text/plain; charset=utf-8',
  '.wasm': 'application/wasm',
};

/** Returns the frontend build folder if it exists (has index.html), else undefined. */
export function findWebDist(candidates: (string | undefined)[]): string | undefined {
  return candidates
    .filter((d): d is string => Boolean(d))
    .map((d) => resolve(d))
    .find((d) => existsSync(join(d, 'index.html')));
}

/** Maps an incoming URL to the internal route space (see module comment). */
export function rewriteForWeb(url: string): string {
  if (url === '/api' || url.startsWith('/api/') || url.startsWith('/api?')) {
    const rest = url.slice(4);
    return rest === '' || rest.startsWith('?') ? `/${rest}` : rest;
  }
  if (url === '/health' || url.startsWith('/health?') || url.startsWith('/ws/')) return url;
  return WEB_ROUTE_PREFIX + url;
}

async function fileSize(path: string): Promise<number | undefined> {
  try {
    const s = await stat(path);
    return s.isFile() ? s.size : undefined;
  } catch {
    return undefined;
  }
}

export function registerWeb(app: FastifyInstance, distDir: string): void {
  const root = resolve(distDir);
  const index = join(root, 'index.html');

  app.route({
    method: ['GET', 'HEAD'],
    url: `${WEB_ROUTE_PREFIX}/*`,
    handler: async (req, reply) => {
      let pathname: string;
      try {
        pathname = decodeURIComponent(
          new URL(req.url.slice(WEB_ROUTE_PREFIX.length) || '/', 'http://localhost').pathname,
        );
      } catch {
        return reply.code(400).send({ error: 'Bad request' });
      }

      const target = normalize(join(root, pathname));
      if (target !== root && !target.startsWith(root + sep)) {
        return reply.code(403).send({ error: 'Forbidden' });
      }

      const size = await fileSize(target);
      if (size !== undefined) {
        const cache = pathname.startsWith('/assets/')
          ? 'public, max-age=31536000, immutable'
          : 'no-cache';
        return reply
          .header('Cache-Control', cache)
          .header('Content-Length', size)
          .type(TYPES[extname(target).toLowerCase()] ?? 'application/octet-stream')
          .send(createReadStream(target));
      }

      // A missing file with an extension is a real 404; anything else is a page route.
      if (extname(pathname)) return reply.code(404).send({ error: 'Not found' });
      const indexSize = await fileSize(index);
      if (indexSize === undefined) return reply.code(503).send({ error: 'Frontend not built' });
      return reply
        .header('Cache-Control', 'no-cache')
        .header('Content-Length', indexSize)
        .type(TYPES['.html']!)
        .send(createReadStream(index));
    },
  });
}
