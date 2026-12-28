// 找走法：给每个条目找一条明写的走法，写进 walks.json。只在内容变了、routes 测试说“清单对不上 / 没有覆盖”时跑：
//   npm run routes:find            保留还走得通的，只补缺的
//   npm run routes:find -- --new   全部重找
// 先铺八条整本书（四个结局 × 头一遍、重走），每章挑碰到新东西最多的那一遍；剩下的从树上最近的地方岔出去补。
import fs from 'node:fs'; import path from 'node:path'; import { ROOT, close } from '../lib/load.mjs'; import { inventory } from './inventory.mjs'; import { makeWalker, freshMeta } from './walker.mjs';
export const FILE = process.env.WALKS_FILE || path.join(ROOT, 'tools/test/routes/walks.json');
/** 整本书的计划。must：某章走完时必须成立；least：走得越急越好（梦醒） */
export const PLANS = [
  { id: 'guren', end: 'end_guren', name: '故人 · 头一遍', must: { ch7: "flag.final=='return' && !flag.gongyue" } },
  { id: 'liubai', end: 'end_liubai', name: '留白 · 头一遍', must: { ch7: "flag.final=='stay'" } },
  { id: 'gongyue', end: 'end_gongyue', name: '共看明月 · 头一遍', must: { ch2: "flag.silence=='mediated'", ch3: "flag.ww_friend=='friend'", ch4: 'flag.one_more_day', ch5: '!flag.burned', ch7: 'flag.gongyue' }, imgs: 1 },
  { id: 'mengxing', end: 'end_mengxing', name: '梦醒 · 头一遍', least: 1, must: { ch7: "flag.final=='return' && !flag.gongyue" } },
  { id: 'guren2', after: 'guren', end: 'end_guren', name: '故人 · 重走', must: { ch7: "flag.final=='return' && !flag.gongyue" } },
  { id: 'liubai2', after: 'liubai', end: 'end_liubai', name: '留白 · 重走', must: { ch7: "flag.final=='stay'" } },
  { id: 'gongyue2', after: 'gongyue', end: 'end_gongyue', name: '共看明月 · 重走', must: { ch2: "flag.silence=='mediated'", ch3: "flag.ww_friend=='friend'", ch4: 'flag.one_more_day', ch5: '!flag.burned', ch7: 'flag.gongyue' }, imgs: 1 },
  { id: 'mengxing2', after: 'mengxing', end: 'end_mengxing', name: '梦醒 · 重走', least: 1, must: { ch7: "flag.final=='return' && !flag.gongyue" } },
];
const cp = structuredClone, sum = (s) => s.images.length + (s.bond.libai + s.bond.dufu + s.bond.wangwei + s.bond.xiaoman) * .5;
/** 一段走完以后的样子：下一段从这里接 */
export const finish = (g, r) => { const s = cp(g.state), m = cp(g.meta); if (r.end) { m.runs = (m.runs || 0) + 1; if (!m.endings.includes(r.end)) m.endings.push(r.end); } return { s, m, next: r.next, end: r.end }; };
export async function engine() { const I = await inventory(), W = await makeWalker(I.B), marks = new Map(); for (const e of I.entries) for (const m of e.marks) (marks.get(m) || marks.set(m, []).get(m)).push(e.id);
  const start = (from) => { const { newState } = W; if (!from) { const s = newState(); s.player = { name: '林青', body: 'f' }; return { s, m: freshMeta(), next: I.order[0] }; } if (from.end) { const s = newState(); s.player = { ...from.s.player }; return { s, m: cp(from.m), next: I.order[0] }; } return { s: cp(from.s), m: cp(from.m), next: from.next }; };
  const make = (seed, from, o = {}) => { const p = start(from), g = W.walk(seed, { watch: I.watch, meta: p.m, ...o }); g.state = p.s; g.at = p.next; return g; };
  return { I, W, marks, start, make }; }
/** 名字：起点的整本书名 + 章；岔出去的加编号 */
async function main() {
  const X = await engine(), { I, marks, make } = X, all = [...marks.keys()], K = +(process.env.K || 260), old = !process.argv.includes('--new') && fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')).segs : {}; const segs = {}, done = new Map(), left = new Set(all); let seed = +(process.env.SEED || 1);
  const put = (id, from, ch, script, g, r) => { segs[id] = { ch, from, script }; done.set(id, { ...finish(g, r), id }); let n = 0; for (const k of g.seen) if (left.delete(k)) n++; return n; };
  // 旧清单还走得通的先留下
  for (const [id, s] of Object.entries(old)) { if (s.from && !done.has(s.from)) continue; const g = make(1, s.from && done.get(s.from)); const r = await g.follow(s.ch, s.script); if (r.stuck) { console.log('旧走法对不上了', id, r.err || ''); continue; } put(id, s.from, s.ch, s.script, g, r); }
  const save = () => { const txt = '{"v":1,"segs":{\n' + Object.entries(segs).map(([k, s]) => JSON.stringify(k) + ':' + JSON.stringify(s)).join(',\n') + '\n}}\n'; fs.writeFileSync(FILE, txt); return txt; };
  for (const P of PLANS) { if (process.env.PLAN && !process.env.PLAN.split(',').includes(P.id)) continue; let from = P.after ? done.get(P.after + '.ch8') : null; if (P.after && !from) { console.log('没有前一遍', P.id); continue; }
    for (const ch of I.order) { const id = `${P.id}.${ch}`; if (segs[id]) { from = done.get(id); if (from.end) break; continue; } let best = null; const n = P.least ? K * 2 : P.must?.[ch] ? K * 4 : K;
      for (let i = 0; i < n; i++) { const g = make(seed++, from, { bias: P.least ? 1 : .1 + i % 9 * .1, curious: !P.least && i % 3 > 0, askAll: i % 4 === 0 }); if (g.at !== ch) { best = 'skip'; break; } const r = await g.free(ch); if (r.stuck) continue; if (P.must?.[ch] && !g.has(P.must[ch])) continue; let v = P.least ? -sum(g.state) * 3 : 0; for (const k of g.seen) if (left.has(k)) v += P.least ? .4 : /^(路|诗|结局)/.test(k) ? 4 : /again|knows/.test(k) ? 5 : 2; if (P.imgs) v += g.state.images.length * 1.5 + (g.state.bond.wangwei > 40 ? 3 : 0); v -= r.script.length * .12; if (!best || v > best.v) best = { v, g, r }; }
      if (best === 'skip') continue; if (!best) { console.log('走不成', id, P.must?.[ch] || ''); break; } const m = put(id, from?.id, ch, best.r.script, best.g, best.r); from = done.get(id); console.log(id, '步', best.r.script.length, '新', m, '还差', left.size, '意象', from.s.images.length, '情分', from.s.bond.libai + from.s.bond.dufu + from.s.bond.wangwei + from.s.bond.xiaoman, from.end || ''); if (from.end) break; } }
  save(); if (process.env.PLAN) return;
  // 岔路：从已有的某一章开头出发，往前 d 章
  let nb = Math.max(0, ...Object.keys(segs).map((k) => +(/^岔(\d+)/.exec(k)?.[1] || 0)));
  for (let d = 0; d < I.order.length && left.size; d++) for (let pass = 0; pass < 3 && left.size; pass++) { const want = new Set([...left].map((m) => m.includes('|') ? m.split('|')[0] : I.entries.find((e) => e.id === m)?.ch)), C = [], got = new Map();
    for (const [pid, p] of [[null, null], ...done]) { const c0 = p ? p.end ? I.order[0] : p.next : I.order[0], i0 = I.order.indexOf(c0); if (!want.has(I.order[i0 + d]) || p?.end && p.m.runs > 1) continue;
      for (let t = 0; t < (d ? 40 : 70) * (pass + 1); t++) { const g = make(seed++, p, { bias: .1 + t % 9 * .1, curious: t % 3 > 0, askAll: t % 4 === 0 }), L = []; let ok = 1; for (let k = 0; k <= d; k++) { const ch = g.at, r = await g.free(ch); if (r.stuck) { ok = 0; break; } L.push({ ch, script: r.script, f: finish(g, r), seen: new Set(g.seen) }); if (r.end) break; g.at = r.next; } if (!ok) continue; const N = [...g.seen].filter((k) => left.has(k)); if (!N.length) continue; const len = L.reduce((a, x) => a + x.script.length, 0); if (N.every((k) => (got.get(k) || 1e9) <= len)) { if (N.length < 2) continue; } for (const k of N) got.set(k, Math.min(got.get(k) || 1e9, len)); C.push({ L, pid, N, len }); } }
    let any = false; for (;;) { let best = null; for (const c of C) { c.n = c.N.filter((k) => left.has(k)).length; if (!c.n) continue; c.v = c.n / c.L.length - c.len * .004; if (!best || c.v > best.v) best = c; } if (!best) break; any = true; nb++; let from = best.pid; for (const x of best.L) { const id = `岔${nb}.${x.ch}`; segs[id] = { ch: x.ch, from: from || undefined, script: x.script }; done.set(id, { ...x.f, id }); for (const k of x.seen) left.delete(k); from = id; } console.log(`岔${nb}`, '从', best.pid || '头', best.L.map((x) => x.ch).join('→'), '新', best.n, '还差', left.size, [...left].slice(0, 12).join('  ')); } save();
    if (!any && pass) break; }
  if (left.size) { console.log('找不到走法的：'); for (const m of left) console.log('  ', m, '←', marks.get(m).join(' ')); }
  const txt = save(); console.log('写了', Object.keys(segs).length, '段', (txt.length / 1024).toFixed(0) + ' KB', '没找到', left.size);
}
if (import.meta.url === 'file://' + process.argv[1]) { const t = Date.now(); await main(); console.log(((Date.now() - t) / 1000).toFixed(0) + ' 秒'); await close(); process.exit(0); }
