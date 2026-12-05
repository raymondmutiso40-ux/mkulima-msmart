// Production entry point for single-app hosting (e.g. PrimeCloud runs `node serve.js`).
// Starts the API, which also serves the built website (frontend/dist); the API answers
// under /api and talks to the database in DATABASE_URL. Falls back to a static-only
// server if the API hasn't been built.
import { existsSync } from 'node:fs';

process.env.PORT ??= '3000';
process.env.NODE_ENV ??= 'production';
process.env.SERVE_WEB ??= '1';

const api = new URL('./backend/api/dist/server.js', import.meta.url);
if (existsSync(api)) {
  if (!process.env.DATABASE_URL) {
    console.warn('[serve] DATABASE_URL is not set: the website will load but sign-in and data will fail');
  }
  await import(api.href);
} else {
  console.warn('[serve] backend/api is not built; serving the website only (run `pnpm build`)');
  await import('./frontend/serve.mjs');
}
