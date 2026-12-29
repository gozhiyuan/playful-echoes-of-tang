// 不开浏览器，先算：一章里连着点字最多几句没有事做（选择、上手、问诗、写诗、自己走动，都算有事做）。
// node tools/pace_sim.mjs 从哪章 到哪章 [跑几遍=300] [报多长以上=16]
import { book, close } from './test/lib/load.mjs'; import { makeSim } from './test/lib/sim.mjs';
const [from = 'ch5', to = 'ch8', N = 300, MIN = 16] = process.argv.slice(2), S = await makeSim(await book()), P = S.Sim.prototype, best = new Map(), len = {}, DO = new Set(['mode', 'compose', 'ask', 'fill', 'duel', 'nameentry']);
const cut = (g) => { const r = g.rn; g.rn = []; if (!r || r.length < +MIN) return; const k = g.chapter?.id + ' ' + r[0][0] + ' → ' + r.at(-1)[0], o = best.get(k); best.set(k, { n: Math.max(o?.n || 0, r.length), c: (o?.c || 0) + 1, r: o && o.n >= r.length ? o.r : r }); };
const init = P.init; P.init = function () { init.call(this); this.rn = []; const h = this.runner.h, say = h.say, ch = h.choose; h.say = async (x) => { this.rn.push([this.node, x.text]); return say(x); }; h.choose = async (l) => { cut(this); return ch(l); }; return this; };
const cmd = P.cmd; P.cmd = async function (c, a, r) { if (DO.has(c)) cut(this); return cmd.call(this, c, a, r); }; for (const k of ['do', 'peel']) { const f = P[k]; P[k] = async function (...a) { cut(this); return f.apply(this, a); }; }
const cr = P.chapterRun; P.chapterRun = async function (id, m) { cut(this); const r = await cr.call(this, id, m); cut(this); (len[id] ||= []).push(this.lines); return r; };
for (let i = 0; i < +N; i++) await S.run(i + 1, { from, to, bias: .3, talk: i % 2 === 0, images: 1 }).catch((e) => console.log('!', e.message.slice(0, 120)));
for (const [k, v] of Object.entries(len)) { v.sort((a, b) => a - b); console.log(`${k}  ${v.length} 遍，句数 最少 ${v[0]} 居中 ${v[v.length >> 1]} 最多 ${v.at(-1)}`); }
for (const [k, v] of [...best].sort((a, b) => b[1].n - a[1].n)) console.log(`${v.n} 句 ×${v.c}  ${k}：${v.r[0][1].slice(0, 20)}…${v.r.at(-1)[1].slice(0, 20)}`); await close(); process.exit(0);
