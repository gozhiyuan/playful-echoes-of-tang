// 诗核引擎：读内容、按意象和前句筛出接得上的候选、推敲。没有界面，node 里也能跑（tools/compose_check.mjs）。
import { metre, rhyme } from './yun.js';
const FX = { b: 'boat', s: 'speed', t: 'tone', m: 'mist', d: 'birds', n: 'moon', w: 'wave', l: 'lamp' };
const fxOf = (s = '') => Object.fromEntries(s.trim().split(/\s+/).filter(Boolean).map((x) => { const [k, v] = x.split('='); return [FX[k] || k, isNaN(+v) ? v : +v]; }));
const TONE = { dawn: ['#f3c9a8', 1], day: ['#eef0e6', 1], gold: ['#f2d59a', 1.08], dusk: ['#c9a28e', .9], night: ['#5f7390', .75], ink: ['#b9bcb8', .45], green: ['#cfe0c4', 1.12], snow: ['#e6ebef', .55] };
/** 给画面层的最终参数：tone 是名字，tint/sat 是对应的颜色和饱和度 */
export const paint = (fx) => fx.tone && TONE[fx.tone] ? { ...fx, tint: TONE[fx.tone][0], sat: TONE[fx.tone][1] } : fx;
const TIME = { dawn: 0, day: 1, dusk: 2, night: 3 };
export const POS = ['起', '承', '转', '合'];

/** 内容文本 → 诗核数组（格式见 README） */
export function parse(text, heart) {
  const out = []; let k, p = -1, L;
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.startsWith('//')) continue;
    let m;
    if (m = raw.match(/^== (\S+) (\S+) (平|仄|五平|五仄|五古) (\S+) \| (.+)$/)) { out.push(k = { id: m[1], heart, tag: m[2], qi: m[3], yun: m[4], name: m[5], arc: '', pos: [[], [], [], []] }); p = -1; L = null; continue; }
    if (POS.includes(raw.trim())) { p = POS.indexOf(raw.trim()); L = null; continue; }
    if (p < 0) { if (raw.startsWith(': ')) k.arc = raw.slice(2).trim(); continue; }
    if (raw[0] !== ' ') {
      const [head, ...at] = raw.trim().split(/\s+/), text = head.replace(/[[\]]/g, ''), slot = [...head.replace(/\]/g, '')].indexOf('[');
      L = { id: k.id + '.' + p + '.' + k.pos[p].length, k: k.id, p, text, at: slot, opts: [], img: [], after: [], not: [], v: 2, n: 2, mood: '', say: '', ask: '', note: '', hui: null };
      for (const a of at) { const b = a.slice(1); if (a[0] === '#') L.img = b.split(','); else if (a[0] === '*') { L.v = +b[0]; L.n = +b[1]; } else if (a[0] === '&') L.mood = b; else if (a[0] === '@') L.time = b; else if (a[0] === '^') L.label = b; else if (a === '~') L.open = true; else if (a[0] === '?') L.cond = b; else if (a[0] === '>') L.want = b.split(','); else if (a[0] === '<') for (const x of b.split(',')) (x[0] === '!' || L.not.length ? L.not : L.after).push(x.replace('!', '')); }
      k.pos[p].push(L); continue;
    }
    const s = raw.slice(1);
    if (s.startsWith(': ')) L.note = s.slice(2).trim(); else if (s.startsWith('! ')) L.say = s.slice(2).trim(); else if (s.startsWith('? ')) L.ask = s.slice(2).trim(); else if (s.startsWith('= ')) L.hui = s.slice(2).trim().split('，');
    else { const [a, fx] = s.split('|'), c = [...a][0]; L.opts.push({ c, note: a.slice(c.length).trim(), fx: fxOf(fx) }); }
  }
  return out;
}

export const REPEAT_OK = Object.fromEntries([...'一不是有来到人我也又山水天上下'].map((c) => [c, 2])); // 虚字可以隔句再用一次，一首里最多两个字这样（山水天上下只许一个）；其余一律不撞。韵脚不许重
const HEAVY = '山水天上下';
/** 两句之间撞了哪些字：'!' 是撞了不许撞的（或者同一个韵脚），否则是那几个可以隔句再用的虚字 */
const PAIR = new WeakMap();
function pair(a, b) {
  let m = PAIR.get(a); if (!m) PAIR.set(a, m = new Map()); let r = m.get(b);
  if (r === undefined) { r = [...new Set(b.text)].filter((c) => a.text.includes(c)).join(''); if ([...r].some((c) => !REPEAT_OK[c]) || a.text.at(-1) === b.text.at(-1)) r = '!'; m.set(b, r); }
  return r;
}
/** 这句能不能接在 prev 后头 */
export function fits(prev, L) {
  let mine = ''; for (const q of prev) { const r = pair(q, L); if (r === '!') return false; for (const c of r) { if (mine.includes(c)) return false; mine += c; } } // 一个字最多两句里有
  if (mine) { const all = new Set(mine); for (let i = 0; i < prev.length; i++) for (let j = 0; j < i; j++) for (const c of pair(prev[j], prev[i])) all.add(c); if (all.size > 2 || [...all].filter((c) => HEAVY.includes(c)).length > 1) return false; }
  for (const q of prev) { if (q.time && L.time && TIME[q.time] > TIME[L.time]) return false; if (L.not.some((x) => q.text.includes(x))) return false; }
  if (L.want && !L.want.some((x) => prev.some((q) => q.text.includes(x)))) return false;
  if (!L.after.length || !L.p) return true;
  return L.p === 3 ? L.after.includes(prev[2].label) : prev.some((q) => q.label && L.after.includes(q.label)); // 承句要接得上起句，转句要接得上前两句里的一句，合句要接得上转句
}

export class Poem {
  /** occ=场合（c6/index.js），images=圈中的意象，heart=心意，env=玩家经历（决定个别句子出不出现） */
  constructor(occ, images, heart, env = {}) {
    this.occ = occ; this.images = images; this.heart = heart; this.env = env; this.lines = []; this.swaps = [null, null, null, null]; this.words = [0, 0, 0, 0]; // words：把“一字／旧字”换成玩家亲手刻的那个字
    this.seen = new Set([...images, ...(env.seen || [])]); // 见过、但这回没圈的，候选不够时可以“又想起”
   
    this.kernels = occ.kernels.filter((k) => k.heart === heart); this.memo = new Map();
  }
  usable(L) { return L.img.every((i) => this.seen.has(i)) && !(L.cond && (L.cond[0] === '!' ? this.env[L.cond.slice(1)] : !this.env[L.cond])); }
  used(ls = this.lines) { return [...new Set(ls.flatMap((l) => l.img))]; }
  /** 这一句带进来的、玩家没圈过的意象 */
  extra(L) { return L.img.filter((i) => !this.images.includes(i)); }
  /** 从 prev 往下，一共能写成几首 */
  ways(k, prev) {
    if (prev.length === 4) { return this.used(prev).some((i) => this.images.includes(i)) ? 1 : 0; } // 至少一样是圈过的。写透一样，胜过点四样的名
    const key = prev.map((l) => l.id).join() || k.id; if (this.memo.has(key)) return this.memo.get(key);
    let n = 0; for (const L of k.pos[prev.length]) if (this.usable(L) && fits(prev, L)) n += this.ways(k, [...prev, L]);
    this.memo.set(key, n); return n;
  }
  /** prev 后头接得上、而且写得完的句子 */
  roads(k, prev) { const key = '>' + (prev.map((l) => l.id).join() || k.id); let r = this.memo.get(key); if (!r) this.memo.set(key, r = k.pos[prev.length].filter((L) => this.usable(L) && fits(prev, L) && this.ways(k, [...prev, L]) > 0)); return r; }
  /** 写到 prev 这儿，往后每一步是不是都还有得挑：承句三条，转句、合句两条 */
  roomy(k, prev) { const n = prev.length; if (n > 3) return true; const key = '=' + prev.map((l) => l.id).join(); if (!this.memo.has(key)) this.memo.set(key, this.roads(k, prev).filter((L) => this.roomy(k, [...prev, L])).length >= (n < 2 ? 3 : 2)); return this.memo.get(key); }
  /** 下一句的全部候选，已排好先后：没用过的意象在前，不同诗核、不同意象错开 */
  next(rand = Math.random) {
    const p = this.lines.length; if (p > 3) return [];
    const ks = p ? this.kernels.filter((k) => k.id === this.lines[0].k) : this.kernels, done = this.used(), byId = Object.fromEntries(ks.map((k) => [k.id, k]));
    const ok = (L) => this.roomy(byId[L.k], [...this.lines, L]); let all = ks.flatMap((k) => this.roads(k, this.lines)); const wide = all.filter(ok); if (p < 3 && wide.length >= (p < 2 ? 3 : 2)) all = wide; // 不把人领进只剩一句可选的巷子
    if (this.env.day) { const lit = all.filter((L) => L.time !== 'night' && !/夜/.test(L.text)); if (lit.length >= (p < 2 ? 3 : 2)) all = lit; } // 大白天写的，先不递写夜里的句子；不够挑才拿出来
    const room = (L) => p === 3 ? 0 : Math.min(3, this.roads(byId[L.k], [...this.lines, L]).length); // 写了这句，下一句还剩几条路
    const w = new Map(all.map((L) => [L, room(L) * .9 + L.img.filter((i) => !done.includes(i)).length * 2 + (L.v + L.n) * .25 + (L.cond ? 2.2 : 0) + (L.want ? 1.2 : 0) + rand()])); all.sort((a, b) => w.get(b) - w.get(a));
    const out = [], left = [...all], seenI = {}, seenK = {};
    while (left.length) { let bi = 0, bs = -1e9; left.forEach((L, i) => { const s = w.get(L) - (seenI[L.img.join()] || 0) * 1.6 - (p ? 0 : (seenK[L.k] || 0) * .9); if (s > bs) { bs = s; bi = i; } }); const [L] = left.splice(bi, 1); out.push(L); seenI[L.img.join()] = (seenI[L.img.join()] || 0) + 1; seenK[L.k] = (seenK[L.k] || 0) + 1; }
    // 圈过的在前；不够三句，才拿“又想起”的来补
    const own = out.filter((L) => !this.extra(L).length);
    return own.length >= 3 ? own : [...own, ...out.filter((L) => this.extra(L).length).slice(0, 4 - own.length)];
  }
  write(L) { this.lines.push(L); return this; }
  undo() { this.swaps[this.lines.length - 1] = null; this.words[this.lines.length - 1] = 0; return this.lines.pop(); }
  get kernel() { return this.occ.kernels.find((k) => k.id === this.lines[0]?.k); }
  /** 现在这一句的样子（算上推敲过的字） */
  text(i) { const L = this.lines[i], s = this.swaps[i], w = this.wordAt(i); return [...L.text].map((c, j) => j === L.at && s ? s : j === w && this.words[i] ? this.env.word : c).join(''); }
  /** 刻过字的人，写到石头上那个字，可以把它写明。只在句首换：“等字生苔”是那个字，“青苔等字”就成了“之类” */
  wordAt(i) { const L = this.lines[i], w = this.env.word; if (!w || !L.img.includes('zitai')) return -1; const k = /^[一旧]字/.test(L.text) ? 0 : -1; return k < 0 || k === L.at || this.lines.some((x, n) => n !== i && x.text.includes(w)) || L.text.includes(w) ? -1 : k; }
  wordOptions(i) { const j = this.wordAt(i), L = this.lines[i], o = [...L.text][j], w = this.env.word; return j < 0 ? [] : [{ c: o, note: '只说有个字。哪个字，你知道，看的人不知道。', fx: { tone: 'green', speed: .4 }, off: '', on: !this.words[i] }, { c: w, note: this.occ.wordNote?.[w] || '写明是哪个字。', fx: { tone: 'green', speed: .2, lamp: .3 }, off: '', on: !!this.words[i] }]; }
  texts() { return this.lines.map((_, i) => this.text(i)); }
  char(i) { const L = this.lines[i]; return this.swaps[i] || [...L.text][L.at]; }
  option(i, c = this.char(i)) { return this.lines[i].opts.find((o) => o.c === c); }
  /** 第 i 句那个字可以换成哪些：带上音韵说明 */
  options(i) {
    const L = this.lines[i], k = this.kernel, rest = this.texts().filter((_, j) => j !== i).join(''), marks = this.occ.marks;
    return L.opts.filter((o) => (o.c === [...L.text][L.at] || ([...rest].filter((x) => x === o.c).length < (REPEAT_OK[o.c] || 1)) && !(marks[o.c] && !this.images.includes(marks[o.c])))).map((o) => { const t = [...this.text(i)].map((c, j) => j === L.at ? o.c : c).join(''), m = metre(t, k.qi, i, L.open), r = i === 2 || L.open ? 'in' : rhyme([...t].at(-1), k.yun); return { ...o, text: t, off: r === 'out' ? '出韵' : r === 'near' ? '借邻韵' : m.bad.length ? '拗' : '', on: o.c === this.char(i) }; });
  }
  swap(i, c) { const L = this.lines[i]; this.swaps[i] = c === [...L.text][L.at] ? null : c; }
  /** 画面参数：意象的底色 + 这一句那个字 */
  fx(i, c) { const L = this.lines[i]; return Object.assign({}, ...L.img.map((x) => this.occ.images[x]?.fx), L.time && { tone: L.time }, this.option(i, c || this.char(i))?.fx); }
  slots(i) { const w = this.wordAt(i); return [this.lines[i].at, ...(w >= 0 ? [w] : [])]; }
  save() { return { occasion: this.occ.id, images: this.images, heart: this.heart, path: this.lines.map((l) => l.text), swaps: this.swaps, words: this.words }; }
  static load(occ, d, env) { const p = new Poem(occ, d.images, d.heart, env); const k = p.kernels.find((k) => k.pos[0].some((l) => l.text === d.path?.[0])); if (k) for (const t of d.path) { const L = k.pos[p.lines.length].find((l) => l.text === t); if (!L) break; p.write(L); } p.swaps = p.lines.length === 4 ? [0, 1, 2, 3].map((i) => d.swaps?.[i] && p.lines[i].opts.some((o) => o.c === d.swaps[i]) ? d.swaps[i] : null) : [null, null, null, null]; if (p.lines.length === 4 && d.words) p.words = d.words.map((x, i) => x && p.wordAt(i) >= 0 ? 1 : 0); return p; }
}
