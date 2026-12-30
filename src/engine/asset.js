// 静态资源入口：路径 → 带内容哈希的网址；取数带重试；空闲时按章预取。开发时与 --mode artifact 时路径原样。
import MAP, { CUT } from 'virtual:assets'; // CUT：单页版里，每段声音在它那一包 mp3 里的 [起点, 长度]
import { packOf, TYPE } from './pack.js';
/** A('models/cat.glb') → 'assets/models/cat.1a2b3c4d.bin' */
export const A = (p) => 'assets/' + (MAP?.[p] || p);
/** 列出某个前缀下的全部资源（开发时没有清单，返回空） */
export const under = (pre) => MAP ? Object.keys(MAP).filter((k) => k.startsWith(pre)) : [];
const nap = (ms) => new Promise((r) => setTimeout(r, ms));
const PK = new Map(); // 最近用过的包
async function unpack(k, p, o) {
  let e = PK.get(k); if (!e) { e = net(k, o).then((r) => k.endsWith('.mp3') ? r.arrayBuffer() : r.json()); e.catch(() => PK.delete(k)); } PK.delete(k); PK.set(k, e); if (PK.size > 14) PK.delete(PK.keys().next().value);
  if (k.endsWith('.mp3')) { const c = CUT?.[p], buf = await e; if (!c) throw Object.assign(new Error('404 ' + p), { final: 1 }); return new Response(buf.slice(c[0], c[0] + c[1]), { headers: { 'content-type': TYPE.mp3 } }); }
  const b = (await e)[p]; if (b == null) throw Object.assign(new Error('404 ' + p), { final: 1 }); const t = atob(b), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++) u[i] = t.charCodeAt(i); return new Response(u, { headers: { 'content-type': TYPE[p.split('.').pop()] || 'application/octet-stream' } });
}
export function grab(p, o) { const k = __MODEL_JSON__ && packOf(p); return k ? unpack(k, p, o) : net(p, o); }
/** 弱网下断一两次很常见：重试三次再认输；404 不重试 */
async function net(p, { priority = 'auto', tries = 3, signal } = {}) {
  for (let i = 0; ; i++) { try { const r = await fetch(A(p), { priority, signal }); if (r.ok) return r; if (r.status === 404) throw Object.assign(new Error('404 ' + p), { final: 1 }); throw new Error(r.status + ' ' + p); } catch (e) { if (e.final || signal?.aborted || i >= tries - 1) throw e; await nap(500 * 3 ** i); if (navigator.onLine === false) await new Promise((r) => { addEventListener('online', r, { once: true }); setTimeout(r, 8000); }); } }
}
const URLS = new Map();
/** 给 <img> 用的网址（封在包里的先拆出来）；没有这张图时返回 null */
export const pic = (p) => { if (!(__MODEL_JSON__ && packOf(p))) return Promise.resolve(A(p)); let u = URLS.get(p); if (!u) URLS.set(p, u = grab(p).then((r) => r.blob()).then((b) => URL.createObjectURL(b)).catch(() => null)); return u; };
/** 把图放进 <img>；没有就当加载失败 */
export const setPic = (im, p) => { im._p = p; pic(p).then((u) => { if (im._p !== p) return; if (u) im.src = u; else im.onerror?.(); }); return im; };
export const json = (p) => grab(p).then((r) => r.headers.get('content-type')?.includes('json') ? r.json() : null).catch(() => null);
/** gzip 过的二进制（模型）。新浏览器用原生解压，不占主线程 */
export async function gunzip(r) { if (typeof DecompressionStream !== 'undefined') return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); const { gunzipSync } = await import('three/addons/libs/fflate.module.js'); return gunzipSync(new Uint8Array(await r.arrayBuffer())).buffer; }

// ---------- 预取 ----------
const seen = new Set(), Q = []; let live = 0, gate = () => true;
/** 网况：0 省流量（不预取） 1 慢（只取下一章要紧的） 2 快 */
export const netTier = () => { const c = navigator.connection; if (c?.saveData || /(^|-)2g/.test(c?.effectiveType || '')) return 0; return c && (c.effectiveType === '3g' || c.downlink < 1.6) ? 1 : 2; };
export const prefetchGate = (f) => { gate = f; };
/** 逐个取进浏览器缓存，不解码、不进内存；items = 路径，或返回 Promise 的函数（懒加载模块） */
export function prefetch(items) { for (const x of items) if (x && !seen.has(x)) { seen.add(x); Q.push(x); } pump(); }
export const clearPrefetch = () => { for (const x of Q.splice(0)) seen.delete(x); };
function pump() { while (live < (netTier() > 1 ? 2 : 1) && Q.length) { if (!gate() || document.hidden) { clearTimeout(pump.t); pump.t = setTimeout(pump, 700); return; } const x = Q.shift(); live++; (typeof x === 'function' ? Promise.resolve().then(x) : grab(x, { priority: 'low', tries: 1 }).then((r) => r.arrayBuffer())).catch(() => seen.delete(x)).finally(() => { live--; setTimeout(pump, 30); }); } }
