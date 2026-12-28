// 在 node 里把整本书（和引擎代码）读进来，不开浏览器。用的是 Vite 自己的模块加载，和开发服务器走同一套规则：
// import.meta.glob、虚拟模块、?raw 都照常，所以测到的就是游戏真正会拿到的内容（网址当作带着 ?v2=all）。
import path from 'node:path'; import fs from 'node:fs'; import os from 'node:os'; import { fileURLToPath } from 'node:url'; import { createServer } from 'vite';
export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
let sv; const shim = () => { globalThis.location ??= { search: '?v2=all', hash: '', href: 'http://test/?v2=all' }; };
async function server() {
  shim(); return sv ||= await createServer({ root: ROOT, configFile: path.join(ROOT, 'vite.config.js'), logLevel: 'error', appType: 'custom', cacheDir: path.join(os.tmpdir(), 'eot-test-' + process.pid), server: { middlewareMode: true, hmr: false, ws: false, watch: null }, optimizeDeps: { noDiscovery: true, include: [] } });
}
/** load('/src/engine/game.js') → 模块 */
export const load = async (p) => (await server()).ssrLoadModule(p);
export async function close() { const s = sv; sv = null; await s?.close(); fs.rmSync(path.join(os.tmpdir(), 'eot-test-' + process.pid), { recursive: true, force: true }); }
let bk; /** 整本书，剧本都已取齐 */
export const book = () => bk ||= load('/src/books/tang/index.js').then(async (m) => { await m.default.stories(); return m.default; });
/** V2 的章（新做的或新添的）；V1 旧章用 oldChapters */
export const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
export const has = (f) => fs.existsSync(path.join(ROOT, f));
export const walk = (d, re = /./, skip = /node_modules/) => fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap((e) => { const p = d + '/' + e.name; return skip.test(p) ? [] : e.isDirectory() ? walk(p, re, skip) : re.test(p) ? [p] : []; });
/** 可复现的随机数 */
export const rng = (seed) => { let t = seed * 7919 + 13; return () => { t = (t + 0x6D2B79F5) | 0; let x = Math.imul(t ^ t >>> 15, t | 1); x ^= x + Math.imul(x ^ x >>> 7, x | 61); return ((x ^ x >>> 14) >>> 0) / 4294967296; }; };
