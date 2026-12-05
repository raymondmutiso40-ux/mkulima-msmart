import './env.js';
import { fileURLToPath } from 'node:url';
import { buildApp } from './app.js';
import { findWebDist } from './web.js';

const host = process.env.API_HOST ?? '0.0.0.0';
const port = Number(process.env.PORT ?? process.env.API_PORT ?? 3001);

// Single-app mode (SERVE_WEB=1): also serve the built frontend from this process.
// Off by default so `pnpm dev` keeps the Vite dev server + /api proxy setup.
const serveWeb = /^(1|true|yes)$/i.test(process.env.SERVE_WEB ?? '');
const webDist = serveWeb
  ? findWebDist([
      process.env.WEB_DIST,
      // backend/api/dist/server.js -> <repo>/frontend/dist
      fileURLToPath(new URL('../../../frontend/dist', import.meta.url)),
    ])
  : undefined;
if (serveWeb && !webDist) {
  console.warn('[api] SERVE_WEB is on but frontend/dist was not found; serving the API only');
}

const app = buildApp({ webDist });

try {
  await app.listen({ host, port });
  console.log(
    `[api] OK: listening on port ${port}${webDist ? ' (serving website, API under /api)' : ''}`,
  );
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
