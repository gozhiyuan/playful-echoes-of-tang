// 本地模拟 Cloudflare Workers Static Assets：Brotli、ETag/304、_headers。node tools/serve_cf.mjs [dist] [port]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import zlib from 'node:zlib'; import crypto from 'node:crypto';
const root = path.resolve(process.argv[2] || 'dist'), port = +(process.argv[3] || 8788);
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webp: 'image/webp', jpg: 'image/jpeg', png: 'image/png', svg: 'image/svg+xml', mp3: 'audio/mpeg', woff2: 'font/woff2', txt: 'text/plain', glb: 'model/gltf-binary', webmanifest: 'application/manifest+json' };
const COMP = /html|javascript|css|json|svg|text\/plain/, cache = new Map();
const rules = []; const hf = path.join(root, '_headers'); if (fs.existsSync(hf)) { let cur; for (const l of fs.readFileSync(hf, 'utf8').split('\n')) { if (!l.trim() || l.startsWith('#')) continue; if (!/^\s/.test(l)) rules.push(cur = { re: new RegExp('^' + l.trim().replace(/[.+?^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$'), h: [] }); else { const i = l.indexOf(':'); cur.h.push([l.slice(0, i).trim(), l.slice(i + 1).trim()]); } } }
http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); const u = p; if (p.endsWith('/')) p += 'index.html'; const f = path.join(root, p);
  if (!f.startsWith(root + path.sep) || /\/_headers$/.test(p) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end('not found'); }
  let c = cache.get(f); const m = fs.statSync(f).mtimeMs; if (!c || c.m !== m) { const b = fs.readFileSync(f), t = T[p.split('.').pop()] || 'application/octet-stream'; c = { m, b, t, e: '"' + crypto.createHash('md5').update(b).digest('hex') + '"', br: COMP.test(t) ? zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 4 } }) : null }; cache.set(f, c); }
  const h = { 'content-type': c.t, etag: c.e, 'cache-control': 'public, max-age=0, must-revalidate' }; for (const x of rules) if (x.re.test(u)) for (const [k, v] of x.h) h[k.toLowerCase()] = v;
  if (q.headers['if-none-match'] === c.e) { r.writeHead(304, h); return r.end(); }
  const br = c.br && /\bbr\b/.test(q.headers['accept-encoding'] || ''); if (br) h['content-encoding'] = 'br'; const b = br ? c.br : c.b; h['content-length'] = b.length; r.writeHead(200, h); r.end(b);
}).listen(port, () => console.log('serving', root, 'http://localhost:' + port));
