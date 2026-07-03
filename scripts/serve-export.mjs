/**
 * serve-export.mjs — serve the static export (./out) MOUNTED at /plotline, the way
 * the hub URL-map will (PLAT-001). Used to verify the build works at the sub-path
 * before deploy (FR-022 / SC-010). Usage: node scripts/serve-export.mjs [port]
 */
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { join, extname, normalize } from 'node:path';

const ROOT = join(process.cwd(), 'out');
const BASE = '/plotline';
const PORT = Number(process.argv[2]) || 4173;

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
};

async function tryFiles(rel) {
  const candidates = [rel];
  if (rel.endsWith('/')) candidates.push(rel + 'index.html');
  else candidates.push(rel + '.html', rel + '/index.html');
  for (const c of candidates) {
    const path = normalize(join(ROOT, c));
    if (!path.startsWith(ROOT)) continue;
    try {
      const s = await stat(path);
      if (s.isFile()) return path;
    } catch {
      /* next */
    }
  }
  return null;
}

createServer(async (req, res) => {
  let url = decodeURIComponent((req.url || '/').split('?')[0]);
  if (!url.startsWith(BASE)) {
    res.writeHead(404).end(`not mounted here; use ${BASE}/`);
    return;
  }
  let rel = url.slice(BASE.length) || '/';
  if (rel === '') rel = '/';
  const file = await tryFiles(rel);
  if (!file) {
    res.writeHead(404).end('404');
    return;
  }
  const body = await readFile(file);
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
  res.end(body);
}).listen(PORT, () => console.log(`Serving ./out at http://localhost:${PORT}${BASE}/`));
