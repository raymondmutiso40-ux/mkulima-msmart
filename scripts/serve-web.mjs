// Production static server for the built web app (apps/web/dist).
// - GET /health returns 200 for platform readiness checks.
// - Unknown non-asset paths fall back to index.html (client-side routing).
// Listens on $PORT (default 3000), host 0.0.0.0.
import { createServer } from 'node:http';
import { createReadStream, existsSync } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// Accept `serve`-style CLI args (PrimeCloud static sites run `node serve ...`):
//   [dir] [-s|--single] [-l|--listen|-p|--port <port | tcp://host:port>]
const args = process.argv.slice(2);
let argDir;
let argPort;
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (['-l', '--listen', '-p', '--port'].includes(a)) {
    const m = String(args[++i] ?? '').match(/(\d+)\s*$/);
    if (m) argPort = Number(m[1]);
  } else if (!a.startsWith('-') && !argDir) {
    argDir = a;
  }
}

function pickRoot() {
  const candidates = [
    argDir && resolve(process.cwd(), argDir),
    resolve(fileURLToPath(new URL('../apps/web/dist', import.meta.url))),
    resolve(process.cwd(), 'apps/web/dist'),
    resolve(process.cwd(), 'dist'),
    process.cwd(),
  ].filter(Boolean);
  return candidates.find((d) => existsSync(join(d, 'index.html'))) ?? candidates[0];
}

const root = pickRoot();
const port = argPort || Number(process.env.PORT) || 3000;
const host = process.env.HOST || '0.0.0.0';

const types = {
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

async function fileAt(path) {
  try {
    const s = await stat(path);
    return s.isFile() ? s : null;
  } catch {
    return null;
  }
}

function send(res, path, size, method, cache) {
  res.writeHead(200, {
    'Content-Type': types[extname(path).toLowerCase()] ?? 'application/octet-stream',
    'Content-Length': size,
    'Cache-Control': cache,
  });
  if (method === 'HEAD') return res.end();
  createReadStream(path).pipe(res);
}

const server = createServer(async (req, res) => {
  const method = req.method ?? 'GET';
  if (method !== 'GET' && method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' });
    return res.end();
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url ?? '/', 'http://localhost').pathname);
  } catch {
    res.writeHead(400);
    return res.end();
  }

  if (pathname === '/health' || pathname === '/healthz') {
    res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
    return res.end(method === 'HEAD' ? undefined : JSON.stringify({ status: 'ok', service: 'web' }));
  }

  const target = normalize(join(root, pathname));
  if (target !== root && !target.startsWith(root + sep)) {
    res.writeHead(403);
    return res.end();
  }

  const s = await fileAt(target);
  if (s) {
    const immutable = pathname.startsWith('/assets/');
    return send(res, target, s.size, method, immutable ? 'public, max-age=31536000, immutable' : 'no-cache');
  }

  // Missing file with an extension -> real 404; otherwise SPA fallback.
  if (extname(pathname)) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Not found');
  }
  const index = join(root, 'index.html');
  const is = await fileAt(index);
  if (!is) {
    res.writeHead(503, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('Web build missing: run `pnpm build` first.');
  }
  send(res, index, is.size, method, 'no-cache');
});

server.listen(port, host, () => {
  console.log(`Mkulima MSmart web serving ${root} on http://${host}:${port}`);
});

for (const sig of ['SIGTERM', 'SIGINT']) {
  process.on(sig, () => server.close(() => process.exit(0)));
}
