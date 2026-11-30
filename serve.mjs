import { createServer } from 'node:http';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const port = Number(process.argv[2] ?? 4173);
const root = fileURLToPath(new URL(process.argv.includes('--dist') ? '../dist/' : '../', import.meta.url));
const mime = { '.html': 'text/html; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.jpg': 'image/jpeg', '.png': 'image/png', '.mp4': 'video/mp4' };

function requestedRange(header, size) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (!match[1] && !match[2])) return undefined;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  return Number.isSafeInteger(start) && start <= end && start < size ? { start, end } : undefined;
}

createServer(async (request, response) => {
  const path = new URL(request.url, 'http://localhost').pathname;
  const relative = path === '/' ? 'index.html' : path.slice(1);
  if (!/^(?:index\.html|src\/[a-z.-]+\.(?:mjs|css)|assets\/[a-z0-9-]+\.(?:jpg|png|mp4))$/.test(relative)) {
    response.writeHead(404).end('Not found');
    return;
  }
  const file = join(root, relative);
  try {
    const info = await stat(file);
    if (!info.isFile()) throw new Error('Not a file');
    const type = mime[extname(file)];
    const rangeHeader = type === 'video/mp4' && request.headers.range;
    const range = rangeHeader ? requestedRange(rangeHeader, info.size) : undefined;
    if (rangeHeader && !range) {
      response.writeHead(416, { 'Content-Range': `bytes */${info.size}` }).end();
      return;
    }
    const headers = { 'Content-Type': type, 'Content-Length': range ? range.end - range.start + 1 : info.size };
    if (type === 'video/mp4') headers['Accept-Ranges'] = 'bytes';
    if (range) headers['Content-Range'] = `bytes ${range.start}-${range.end}/${info.size}`;
    response.writeHead(range ? 206 : 200, headers);
    if (request.method === 'HEAD') response.end();
    else createReadStream(file, range).pipe(response);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`http://127.0.0.1:${port}`));
