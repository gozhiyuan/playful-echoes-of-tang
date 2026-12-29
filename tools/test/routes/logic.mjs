// 照清单把每一段在模拟器里重走一遍（不掷骰子），收集每一段真正碰到的记号；再按条目对账。
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { ROOT, has, read } from '../lib/load.mjs'; import { engine, finish, FILE, PLANS } from './find.mjs';
export const DIR = path.join(ROOT, 'tools/test/routes'), sha = (s) => crypto.createHash('sha1').update(s).digest('hex').slice(0, 10);
const json = (f, d) => { try { return JSON.parse(fs.readFileSync(path.join(DIR, f), 'utf8')); } catch { return d; } };
export const walks = () => JSON.parse(fs.readFileSync(FILE, 'utf8')).segs, known = () => json('known.json', {}), ledger = () => { const L = json('played.json', {}); for (const k in L.segs || {}) if (/^没有上一段|has been closed|Target crashed|Timeout (?:30|90)000ms exceeded|fast-forward to the past/.test(L.segs[k].err || '')) delete L.segs[k]; return L; } /* 上一段没走通、自己没轮上的，算没走过 */, firsts = () => json('first.json', {});
/** 这一章的内容指纹：剧本 + 章节定义。真走过以后内容又改了，看得出来 */
/** 章的指纹不算这两样：正式开放的开关 ready，和 js 里整行的注释；剧本、点位、目标、条件一字不少（play.cjs 里有一份一样的） */
export const bare = (t) => t.replace(/ ?\bready: (?:true|false),/, '').replace(/^\/\/ 没有正式美术.*\n/m, '');
export const chapterHash = (B, id) => { if (id.startsWith('x_')) { const d = 'src/books/tang/encounters/' + id.slice(2); return sha(['story.story', 'index.js'].map((f) => d + '/' + f).filter(has).map(read).join()); } const c = B.chapters.find((x) => x.id === id), f = c.file || id; return sha(['story', 'js'].map((e) => `src/books/tang/chapters/${f}.${e}`).filter(has).map((x) => bare(read(x))).join()); };
export const walkHash = (s) => sha(JSON.stringify([s.ch, s.from, s.script]));
export async function replay(X, only) {
  const W = walks(), done = new Map(), out = new Map(), need = new Set(); if (only) for (let id of only) for (; id && !need.has(id); id = W[id]?.from) need.add(id);
  for (const [id, s] of Object.entries(W)) { if (only && !need.has(id)) continue; if (s.from && !done.has(s.from)) { out.set(id, { ok: false, err: '上一段没走成：' + s.from, seen: new Set() }); continue; } const g = X.make(1, s.from && done.get(s.from), { side: s.ch }); let r; if (g.at !== s.ch) r = { stuck: 5, err: `该进 ${g.at}，清单写的是 ${s.ch}` }; else r = await g.follow(s.ch, s.script); if (r.stuck) { out.set(id, { ok: false, err: r.err || '卡住', seen: g.seen, drift: 1 }); continue; } if (g.i !== undefined && g.i < s.script.length) { out.set(id, { ok: false, err: `清单还剩 ${s.script.length - g.i} 步没用上`, seen: g.seen }); continue; } const f = { ...finish(g, r), id }; done.set(id, f); out.set(id, { ok: true, seen: g.seen, end: r.end, state: f.s, meta: f.m, s: g.state, chapter: s.ch }); }
  return { W, out, done };
}
/** 一段往回数到头：整条路 */
export const chain = (W, id) => { const L = []; for (; id; id = W[id].from) L.unshift(id); return L; };
/** 条目 ← 记号 ← 段。优先挑八条整本书里的 */
export function account(X, R) {
  const by = new Map(); for (const [id, r] of R.out) if (r.ok) for (const k of r.seen) (by.get(k) || by.set(k, []).get(k)).push(id); const main = new Set(PLANS.flatMap((p) => X.I.order.map((c) => p.id + '.' + c)));
  const rank = (id) => (main.has(id) ? 0 : 1e3) + chain(R.W, id).length; for (const L of by.values()) L.sort((a, b) => rank(a) - rank(b));
  return X.I.entries.map((e) => { const M = e.marks.map((m) => ({ m, segs: by.get(m) || [] })); return { e, M, ok: M.every((x) => x.segs.length), some: M.some((x) => x.segs.length), seg: M.find((x) => x.segs.length)?.segs[0] }; });
}

export const saveLedger = (L) => { const lines = (o) => '{' + Object.entries(o || {}).map(([k, v]) => '\n' + JSON.stringify(k) + ':' + JSON.stringify(v)).join(',') + '\n}'; fs.writeFileSync(path.join(DIR, 'played.json'), `{"segs":${lines(L.segs)},"entries":${lines(L.entries)},"books":${lines(L.books)}}\n`); };
