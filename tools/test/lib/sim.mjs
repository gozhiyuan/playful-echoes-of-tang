// 剧情模拟器：不开浏览器，几毫秒走完一章。条件、改状态的命令、存档字段用的都是游戏本身的代码（Game.prototype.cmd / get、scroll/play.js），
// 只有“走路、演出、画面”被跳过。它回答的是：剧情会不会走死、哪些话谁也听不到、哪些选项点不着。走不走得过去、按键灵不灵，归 test:play 管。
import { load, rng, read, has } from './load.mjs';
const LOGIC = new Set(['set', 'bond', 'heart', 'item', 'image', 'codex', 'poem', 'novel', 'quote', 'memo', 'road', 'know', 'lead', 'hour', 'peel']);
const noop = new Proxy(function () { }, { get: (_, k) => k === 'then' ? undefined : k === Symbol.toPrimitive ? () => 0 : noop, apply: () => undefined });
const hits = (key, n = 1) => ({ k: 'cmd', c: '__hit', a: [key], rest: '', n });
/** 每条支路开头埋一个记号，走到就记一笔 */
function mark(nodes, src) {
  const lines = src.split(/\r?\n/), all = new Map(), first = (L) => { for (const s of L) { if (s.i) return s.i; if (s.k === 'if') for (const b of s.br) { const i = first(b.body); if (i) return i; } } return 0; };
  const go = (L, node) => { for (const s of L) { if (s.k === 'if') s.br.forEach((b, j) => { const f = first(b.body), t = b.body.find((x) => x.text)?.text || (b.body[0]?.c ? '@' + b.body[0].c + ' ' + b.body[0].rest : b.body[0]?.to ? '-> ' + b.body[0].to : ''); const key = `if|${node}|${all.size}`; all.set(key, { kind: 'branch', node, cond: j && b.c === 'true' ? 'else' : b.c, line: f, text: t }); go(b.body, node); b.body.unshift(hits(key)); });
    if (s.k === 'choice') for (const c of s.ch) { const key = `opt|${node}|${c.line}`; all.set(key, { kind: 'choice', node, line: c.line, text: c.text, cond: c.iff || '', need: c.need || '' }); c.key = key; go(c.body, node); c.body.unshift(hits(key)); } } };
  for (const n in nodes) { all.set('node|' + n, { kind: 'node', node: n, line: lines.findIndex((l) => l.trim().startsWith('## ' + n)) + 1, text: '' }); go(nodes[n], n); nodes[n].unshift(hits('node|' + n)); } return all;
}
/** 玩法可能给出的结果：从玩法源码里找字面量，再加上剧本问到的 */
const RES = new Map(); function results(book, id, story) {
  if (RES.has(id)) return RES.get(id); const f = [`src/books/tang/modes/${id}_3.js`, `src/books/tang/modes/${id}_s.js`, `src/books/tang/modes/${id}.js`].find(has), out = new Set(); if (f) { const t = read(f); for (const m of t.matchAll(/result\s*:\s*([^,}\n]+)/g)) for (const q of m[1].matchAll(/'(\w+)'/g)) out.add(q[1]); for (const m of t.matchAll(/return\s+([^;\n]*)/g)) if (/^[^({[]*'\w+'/.test(m[1]) || /\?\s*'\w+'\s*:\s*'\w+'\s*$/.test(m[1])) for (const q of m[1].matchAll(/'(\w+)'/g)) out.add(q[1]); }
  const i = story.indexOf('@mode ' + id), near = i < 0 ? '' : story.slice(i, i + 4000); for (const m of near.matchAll(/result\s*==\s*'(\w+)'/g)) out.add(m[1]); if (!out.size) out.add('win'); const L = [...out]; RES.set(id, L); return L;
}
/** 玩法自己写进存档的旗子 */
const SIDE = { yinhe: (s, g) => { s.flags.c1_yi = ['water', 'star', 'both'][Math.floor(g.R() * 3)]; } };
/** 目标标的是地面上的点，人就在旁边：模拟器没有坐标，在这里说一声 */
const NEAR = { cl_go: 'xiaoman', go_dufu: 'dufu' };
/** o.talk：每章都跟人把话说完的玩法，不选这些不接话的 */
const HUSH = /不说话|没有说话|什么也不说|什么也没说|不问了|算了|没什么|走开|摇头|改天|站一会儿就走|再转一回|没有。$|^打开箱子。/; // 末一条是地窖里烧诗：有别的能烧就不烧，没有才会剩下它
export async function makeSim(book) {
  const { Game, newState } = await load('/src/engine/game.js'), { parse, Runner, lineKey } = await load('/src/engine/story.js'), SC = await load('/src/engine/scroll/play.js');
  const scr = {}; for (const c of book.chapters) if (c.scroll) scr[c.scroll] = (await book.scrolls[c.scroll]()).default;
  const NODES = new Map(), COV = new Map(); // 章 → 埋过记号的节点；记号 → {次数}
  const prep = (ch) => { if (!NODES.has(ch.id)) { const n = parse(ch.story, ch.id), all = mark(n, ch.story); NODES.set(ch.id, n); for (const [k, v] of all) COV.set(ch.id + '|' + k, { ch: ch.id, ...v, n: 0, runs: 0, seen: 0 }); } return NODES.get(ch.id); };
  for (const c of book.chapters) prep(c);
  class Sim extends Game {
    constructor(seed, o = {}) { // 不调 super 的画面部分：直接造一个只有状态的壳
      return Object.setPrototypeOf(Object.assign({}, { R: rng(seed), o }), Sim.prototype).init();
    }
    init() { const o = this.o; this.book = book; this.settings = { way: o.way || 'poet' }; this.meta = { images: [], cines: [], endings: [], codex: [], runs: o.again ? 1 : 0, knows: [...(o.knows || [])], roads: [] }; this.state = o.state ? structuredClone(o.state) : newState(); { const body = this.R() < .5 ? 'f' : 'm'; this.state.player = { name: o.name ?? (body === 'f' ? '贾淳' : '沈舟'), body }; } /* 两种都走到：自己就取名贾淳的，和不叫这个的 */ this.ui = noop; this.audio = noop; this.bus = noop; this.trail = []; this.hitSet = new Set(); this.goalBias = o.bias ?? .15 + this.R() * .75; this.curious = o.curious ?? this.R() < .4; this.times = new Map(); /* 四成的人爱翻：先看没看过的，再管目标 */
      this.runner = new Runner({ say: async (x) => { this.lines++; this.lastLine = x; /* 与 game.say 同样记账，成书的全本要用 */ (this.readSet ||= new Set()).add(this.interp(x.text)); const L = this.state.log, e = L.at(-1), k = lineKey(x.who, x.text); if (e?.t === 'say') { if (!e.l.includes(k)) e.l.push(k); } else L.push({ t: 'say', l: [k] }); }, choose: async (l) => this.pick(l), cmd: (c, a, r) => this.cmd(c, a, r), get: (k) => this.get(k), enter: (n) => { this.node = n; } }); this.lines = 0; return this; }
    emit() { } save() { } saveMeta() { } markMeta(k, id) { (this.meta[k] ||= []).includes(id) || this.meta[k].push(id); }
    pick(l) { const ok = l.map((c, i) => c.locked ? -1 : i).filter((i) => i >= 0); if (!ok.length) throw new Error('选项全锁着：' + this.node); const more = this.o.talk ? ok.filter((i) => !HUSH.test(l[i].text)) : ok, tm = this.times, kn = 'pick' + this.state.chapter + this.node, seen = (tm.get(kn) || 0) + 1, from = more.length && seen < 9 ? more : ok; tm.set(kn, seen); /* 一处问了八回还没出去，就不挑了 */ const k = from[Math.floor(this.R() * from.length)]; this.state.log.push({ t: 'choice', prompt: this.lastLine?.text, text: this.interp(l[k].text), node: this.node }); return k; }
    hit(k) { const c = COV.get(this.state.chapter + '|' + k); if (!c) return; c.n++; if (!this.hitSet.has(c)) { this.hitSet.add(c); c.runs++; } }
    async cmd(c, a, rest) {
      const s = this.state, w = this.world; if (c === '__hit') return this.hit(a[0]); if (LOGIC.has(c)) { const r = SC.cmds[c] ? await SC.cmds[c](this, a.filter((x) => x !== '&'), rest) : await super.cmd(c, a, rest); return r; }
      switch (c) {
        case 'chapter': this.next = this.book.detour(s.chapter, a[0]); return 'halt'; case 'ending': this.end = a[0]; s.log.push({ t: 'ending', id: a[0] }); return 'halt'; case 'leave': this.next = '_left'; return 'halt';
        case 'era': w.era = +a[0]; return; case 'hide': w.hidden.add(a[0]); return; case 'show': w.hidden.delete(a[0]); return;
        case 'mode': { const L = results(book, a[0], this.chapter.story); this.result = L[Math.floor(this.R() * L.length)]; SIDE[a[0]]?.(s, this); return; }
        case 'duel': this.result = this.R() < .6 ? 'win' : 'lose'; return; case 'cine': if (!s.cines.includes(a[0])) s.cines.push(a[0]); s.log.push({ t: 'cine', id: a[0] }); return;
        case 'compose': if (this.R() < .85) { s.flags['verse_' + a[0]] = ['一', '二', '三', '四']; s.flags['verse_' + a[0] + '_t'] = '题'; s.myPoems.push({ ch: s.chapter, v2: 1 }); s.log.push({ t: 'verse', title: '题', lines: ['一', '二', '三', '四'], ch: s.chapter }); this.result = 'win'; } else this.result = 'skip'; return;
        case 'ask': return this.ask(a[0]); case 'fill': s.flags[a[0]] = s.images[Math.floor(this.R() * s.images.length)] || 'gudeng'; s.env.fills[a[0]] = s.flags[a[0]]; return; case 'nameentry': return;
      }
    }
    async ask(id) { const A = book.askpoem[id], s = this.state; if (!A) return; const ok = (x) => !x.if || this.has(x.if), put = (kv) => { if (!kv) return; const [k, v = 'true'] = kv.split('='); s.flags[k.trim()] = v === 'true' ? true : v.trim(); }; const go = (N) => { for (const x of N) { if (!ok(x) || !x.choose) continue; const L = x.choose.filter(ok), c = L[Math.floor(this.R() * L.length)]; put(c.set); go(c.node); } }; const left = A.asks.filter(ok); let n = 0; while (left.length && this.R() < .75) { const q = left.splice(Math.floor(this.R() * left.length), 1)[0]; go(q.node); s.flags[`ask_${id}_${q.id}`] = true; n++; } (s.asked ||= {})[id] = n; }
    // ---- 自由走动时能碰到什么 ----
    spots() {
      const ch = this.chapter, w = this.world, s = this.state, out = [], seen = new Set(), here = (e) => e == null || e === w.era;
      for (const e of ch.actors || []) { if (seen.has(e.id) || !this.has(e.if)) continue; seen.add(e.id); if (e.talk && here(e.era) && !w.hidden.has(e.id)) out.push({ id: e.id, at: e.at, actor: e.id, node: e.talk }); }
      for (const h of ch.hotspots || []) if (this.has(h.if) && here(h.era) && !(h.once && s.flags[`_hs_${ch.id}_${h.id}`])) out.push({ id: h.id, at: h.at, node: h.node, once: h.once, auto: h.auto });
      for (const z of ch.gazes || []) if ((z.must || !s.images.includes(z.image)) && this.has(z.if) && here(z.era)) out.push({ id: 'gaze:' + z.image, at: z.at, gaze: z.image, node: z.node }); return out;
    }
    goalOf() { return (this.chapter.goals || []).find((g) => this.has(g.if)); }
    async do(x) { const s = this.state; if (x.once) s.flags[`_hs_${this.chapter.id}_${x.id}`] = true; this.trail.push(x.id); if (x.gaze) { if (!s.images.includes(x.gaze)) s.images.push(x.gaze); } if (x.node) await this.runner.run(x.node); }
    async peel() { const w = this.world, E = w.eras; w.era = E[(E.indexOf(w.era) + 1) % E.length]; this.trail.push('揭' + w.era); const n = this.chapter.onEra?.find?.((x) => (x.era == null || x.era === w.era) && this.has(x.if)); if (n) await this.runner.run(n.node); }
    /** 走一章，返回 {next|end|stuck} */
    async chapterRun(id, max = 500) {
      const s = this.state, ch = this.chapter = this.chapterDef(id), D = scr[ch.scroll], eras = ch.eras || D?.eras || [0]; this.world = { v2: !!ch.scroll, scroll: false, eras, era: eras[0], hidden: new Set(), def: D || {}, api: null, actors: new Map() }; s.chapter = id; s.log.push({ t: 'chapter', id, no: ch.no, title: ch.title, sub: ch.sub }); delete s.hour; s.flags._peel = false; this.next = this.end = null; if (ch.hours) s.hour = ch.hours + (this.settings.way === 'wander' ? 2 : 0); this.runner.nodes = NODES.get(id); this._x0 = this.trail.length; this.lines = 0;
      for (const [k, c] of COV) if (c.ch === id) c.seen++; await this.runner.run(ch.start); s.flags['_st_' + id] = true; const auto = new Set(); let idle = 0, steps = 0, sig = '';
      while (!this.next && !this.end) {
        if (++steps > max) return { stuck: 1, ...this.where(steps) }; const w = this.world, C = this.spots(), g = this.goalOf(), peel = !!s.flags._peel && w.eras.length > 1;
        const au = C.find((x) => x.auto && !auto.has(x.id)); if (au && this.R() < .5) { auto.add(au.id); await this.do(au); continue; } const now = this.trail.slice(-6).join() + JSON.stringify(s.flags).length; idle = now === sig ? idle + 1 : 0; sig = now;
        const nf = Object.keys(s.flags).length, seen0 = (x) => { const v = this.times.get(id + w.era + x.id); return !v || v.f !== nf && v.n < 5; }; const fresh = this.curious ? C.filter((x) => !(g && (x.actor && x.actor === g.actor || x.at === g.at)) && seen0(x)) : []; if (fresh.length && this.R() < .9) { const x = fresh[Math.floor(this.R() * fresh.length)]; const k = id + w.era + x.id; this.times.set(k, { n: (this.times.get(k)?.n || 0) + 1, f: nf }); await this.do(x); continue; } if (this.curious && peel && this.R() < .35) { await this.peel(); continue; }
        if (g && this.R() < this.goalBias) { if (g.era != null && g.era !== w.era && peel) { await this.peel(); continue; } const T = C.filter((x) => (g.actor && x.actor === g.actor) || (x.actor && NEAR[g.at] === x.actor) || x.at === g.at || x.id === g.at || (x.gaze && String(x.at).startsWith(g.at + '_'))); if (T.length) { await this.do(T[Math.floor(this.R() * T.length)]); continue; } }
        const opts = [...C, ...(peel ? [{ peel: 1 }] : [])]; if (!opts.length) return { stuck: 2, ...this.where(steps) }; const x = opts[Math.floor(this.R() * opts.length)]; auto.clear(); x.peel ? await this.peel() : await this.do(x);
      }
      return { next: this.next, end: this.end, steps, lines: this.lines };
    }
    where(steps) { const g = this.goalOf(); return { ch: this.state.chapter, node: this.node, goal: g && { text: g.text, at: g.at, actor: g.actor, era: g.era, if: g.if }, era: this.world.era, spots: this.spots().map((x) => x.id), trail: this.trail.slice(-12), steps, flags: Object.keys(this.state.flags).filter((k) => !k.startsWith('_')).slice(-40).join(' ') }; }
  }
  return { Sim, COV, NODES, newState,
    /** 从 from 走到 to（含），或走到底 */
    async run(seed, { from, to, ...o } = {}) { const g = new Sim(seed, o); let id = from || book.chapters[0].id; const path = []; for (; ;) { const r = await g.chapterRun(id); path.push(id); if (r.stuck) return { g, path, stuck: r }; if (r.end) return { g, path, end: r.end }; if (id === to) return { g, path, next: r.next }; id = r.next; } } };
}
