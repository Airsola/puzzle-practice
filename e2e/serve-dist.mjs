import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, sep } from 'node:path';

const root = resolve('dist');
const base = '/puzzle-practice/';
const types = { js: 'text/javascript', css: 'text/css', html: 'text/html', svg: 'image/svg+xml' };
createServer(async (req, res) => {
  try {
    const pathname = new URL(req.url, 'http://127.0.0.1').pathname;
    if (!pathname.startsWith(base)) throw new Error('Wrong base path');
    const file = resolve(root, decodeURIComponent(pathname.slice(base.length)) || 'index.html');
    if (!file.startsWith(root + sep)) throw new Error('Outside dist');
    const bytes = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[file.split('.').pop()] ?? 'application/octet-stream' });
    res.end(bytes);
  } catch {
    res.writeHead(404).end();
  }
}).listen(4173, '127.0.0.1');
