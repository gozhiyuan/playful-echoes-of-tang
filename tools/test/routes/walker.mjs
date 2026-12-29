// 走法：在 lib/sim.mjs 的模拟器上，把一章走成一张明写的清单，再照着清单一步不差地重走。
// 清单的一步：'去 热点' '揭 年代' ['节点','选项原文'] ['=玩法','结果']。同一张清单，play.cjs 拿去真按键。
// 找走法时用随机数，验的时候不用：清单和剧本对不上（选项改了字、热点没了）就算没过，不会拿别的凑。
import fs from 'node:fs'; import { makeSim } from '../lib/sim.mjs'; import { load, rng } from '../lib/load.mjs'; import { touches, sides, isSide } from './extra.mjs';
/** 自己往旗标里写结果、剧本又会去问的玩法 */
export const PUTS = { yinhe: ['c1_yi', ['water', 'star', 'both']] };
/** 场景的连通表（geo.cjs 在浏览器里量的）：模拟器没有地形，靠它挡住“隔着断涧说话” */
const GEO = (() => { try { return JSON.parse(fs.readFileSync(new URL('./geo.json', import.meta.url), 'utf8')); } catch { return {}; } })();
/** 上手演完自己写的旗标（只写剧本条件里会问到的；没写在这里的，就会报“没有覆盖”） */
const TFX = { c4_rock: (f) => { f.t_c4_rock_gone = true; }, c5_ball7: (f, n) => { if (n >= 2) f.t_c5_ball7_got = true; }, c6_watch: (f) => { if (!f.fog_line) f.t_c6_watch_sail = true; }, c6_cairn9: (f, n) => { if (n >= 3) f.t_c6_cairn9_down = true; } };
export async function makeWalker(B0) {
  const B = { ...B0, chapters: [...B0.chapters, ...sides(B0)] }, TO = touches(), S = await makeSim(B), { Sim } = S, { expr } = await load('/src/engine/story.js');
  class Walk extends Sim {
    init() { super.init(); this.script = null; this.ev = []; this.seen = new Set(); this.drift = []; if (this.o.meta) this.meta = structuredClone(this.o.meta); return this; }
    see(k) { this.seen.add(k); }
    // —— 人站在哪儿 ——
    geo() { const L = GEO[this.state.chapter]; if (!L) return null; const f = this.state.flags; let b = L[0]; for (const v of L) if (Object.entries(v.flags).every(([k, x]) => f[k] === x)) b = v; return b.eras[this.world.era]; }
    land(at) { if (typeof at === 'string') { const n = at.match(/^\w+/)?.[0]; this.pos = this.moved?.[n] || n; } }
    entryAt(id) { return (this.chapter.actors || []).find((e) => e.id === id && this.has(e.if))?.at; }
    /** 引擎的提示只亮一个（game.js 的 cand）：人 d/2.9，热点 d/r+.3，正好是目标才 -.3。热点和一个能搭话的人同在一点，提示就永远是那个人的 */
    shaded(x) { if (x.actor || x.gaze || x.touch || x.auto) return false; const h = (this.chapter.hotspots || []).find((h) => h.id === x.id && h.at === x.at && this.has(h.if)); if (!h || h.pri < 0 || (h.r || 2.6) > 2.9 || this.goalOf()?.at === h.at) return false; const w = this.world, seen = new Set(); for (const e of this.chapter.actors || []) { if (seen.has(e.id) || !this.has(e.if)) continue; seen.add(e.id); if (e.talk && (e.era == null || e.era === w.era) && !w.hidden.has(e.id) && (this.moved?.[e.id] || e.at) === h.at) return e.id; } return false; }
    canReach(x) { if (this.shaded(x)) return false; const G = this.geo(), c = G?.comp[this.pos]; if (c === undefined) return true; const m = x.actor && this.stand?.[x.actor] === x.at && this.moved?.[x.actor]; if (m) return G.comp[m] === undefined || G.comp[m] === c; const N = G.near[x.id + '@' + x.at]; return !N?.length || N.includes(c); }
    spots() { const f = this.state.flags, L = super.spots(); for (const t of TO) if (t.ch === this.state.chapter && (t.era == null || t.era === this.world.era) && this.has(t.if) && !(t.max && (+f['t_' + t.id] || 0) >= t.max) && (this.script || this.R() < .3)) L.push({ id: '手:' + t.id, at: 'touch', touch: t, node: t.node }); return L.filter((x) => this.canReach(x)); }
    hit(k) { super.hit(k); const c = S.COV.get(this.state.chapter + '|' + k); if (c) this.see(c.kind === 'node' ? `${c.ch}|node|${c.node}` : `${c.ch}|${c.kind}|${c.node}|${c.cond === 'true' ? 'else' : c.cond}${c.kind === 'choice' ? '|' + c.text : ''}`); }
    // —— 照清单：每一步都要对得上 ——
    want(kind) { const L = this.script; return L && this.i < L.length && (kind === 'pick' ? Array.isArray(L[this.i]) && L[this.i][0][0] !== '=' : kind === 'res' ? Array.isArray(L[this.i]) && L[this.i][0][0] === '=' : typeof L[this.i] === 'string') ? L[this.i] : null; }
    pick(l) {
      let k; if (this.script) { const w = this.want('pick'), at = w && l.findIndex((c) => c.text === w[1] && !c.locked); if (w && w[0] === this.node && at >= 0) { k = at; this.i++; } else throw new Error(`清单第 ${this.i} 步 ${JSON.stringify(this.script[this.i])}，剧本这时在 ${this.node} 问：${l.map((c) => c.text + (c.locked ? '（锁）' : '')).join('／')}`); }
      else { const ok = l.map((c, i) => c.locked ? -1 : i).filter((i) => i >= 0); if (!ok.length) throw new Error('选项全锁着：' + this.node); const pr = this.o.prefer && ok.filter((i) => this.o.prefer.some((r) => r.test(l[i].text))); k = pr?.length && this.R() < .9 ? pr[Math.floor(this.R() * pr.length)] : ok[Math.floor(this.R() * ok.length)]; }
      this.ev.push([this.node, l[k].text]); this.see(`${this.state.chapter}|opt|${this.node}|${l[k].text}`); if (!l[k].noLog) this.state.log.push({ t: 'choice', text: this.interp(l[k].text), node: this.node }); return k;
    }
    res(id, L, w) { let r; if (this.script) { const s = this.want('res'); if (!s || s[0] !== '=' + id || !L.includes(s[1])) throw new Error(`清单第 ${this.i} 步 ${JSON.stringify(this.script[this.i])}，剧本这时要 ${id}`); r = s[1]; this.i++; } else r = w ? w() : L[Math.floor(this.R() * L.length)]; this.ev.push(['=' + id, r]); return r; }
    async cmd(c, a, rest) {
      { const A = a.map((x) => String(x).replace('&', '')); if (c === 'player') this.land(A[0]); else if ((c === 'warp' || c === 'goto' || c === 'move' || c === 'walk') && A[1]) { if (A[0] === 'me' || A[0] === 'player') this.land(A[1]); else { (this.moved ||= {})[A[0]] = A[1].match(/^\w+/)?.[0]; (this.stand ||= {})[A[0]] = this.entryAt(A[0]); } } else if (c === 'jump' || c === 'panel') { const D = this.scrDef(this.state.chapter); this.land(D?.panels?.[A[0]] || A[0]); } }
      const s = this.state; if (c === 'chapter' || c === 'ending') { if (c === 'ending') { this.see('结局:' + a[0]); s.log.push({ t: 'ending', id: a[0] }); if (!s.endings.includes(a[0])) s.endings.push(a[0]); s.flags.done = true; } return super.cmd(c, a, rest); }
      if (c === 'mode') { const id = a[0]; if (id === 'x_fq_pole') this.land('land'); if (id === 'x_fq_bell') { this.res(id, ['win']); const n = +s.flags.fq_want || 8; s.flags.fq_rung = n; s.flags.fq_n = 100 + n; this.result = 'win'; return; } if (id === 'x_song') { if (this.res(id, ['back', 'stay']) === 'stay') s.flags.bx_stay = true; s.flags.bx_alone = 9; this.result = 'win'; return; } const F = PUTS[id]; const r = this.res(id, F ? F[1] : this.modes(id)); if (F) { s.flags[F[0]] = r; this.result = 'win'; } else this.result = r; return; }
      if (c === 'duel') { this.result = this.res(a[0], ['win', 'lose'], () => this.R() < .6 ? 'win' : 'lose'); return; }
      if (c === 'compose') { const dui = /^dui_/.test(a[0]), r = this.res(a[0], dui ? ['win', 'gong', 'skip'] : ['win', 'off', 'skip'], () => { const q = this.R(); return q < .45 ? 'win' : q < .87 ? dui ? 'gong' : 'off' : 'skip'; }), k = 'verse_' + a[0]; this.result = r === 'skip' ? r : 'win'; if (r !== 'skip') { s.flags[k] = ['一', '二', '三', '四']; if (dui) Object.assign(s.flags, { [k + '_how']: r === 'gong' ? 'gong' : 'kuan', [k + '_u']: '一', [k + '_l']: '二' }); else Object.assign(s.flags, { [k + '_t']: '题', [k + '_best']: '一', [k + '_mis']: r === 'off' ? '乙' : '一', [k + '_off']: r === 'off', [k + '_fate']: r === 'off' ? 'borrow' : 'keep' }); const p = { ch: s.chapter, with: 'self', title: '题', lines: ['一', '二', '三', '四'], v2: 1 }; s.myPoems.push(p); s.log.push({ t: 'verse', ...p }); } return; }
      if (c === 'fill') { const r = this.res(a[0], s.images, () => s.images[Math.floor(this.R() * s.images.length)] || 'gudeng'); s.flags[a[0]] = r; s.env.fills[a[0]] = r; return; }
      if (c === 'cine') { s.log.push({ t: 'illus', id: a[0] }); return super.cmd(c, a, rest); } if (c === 'illus' || c === 'cg') { s.log.push({ t: 'illus', id: c === 'cg' ? 'cg:' + a[0] : a[0] }); return; }
      if (c === 'road' || c === 'poem' || c === 'memo') this.see(({ road: '路:', poem: '诗:', memo: '记:' })[c] + a.filter((x) => x !== '&').at(c === 'memo' ? -1 : 0)); return super.cmd(c, a, rest);
    }
    /** 玩法能给出的结果：sim.mjs 从源码里认出来的那一组 */
    modes(id) { const R = this.R, out = new Set(); this.R = () => 0; const keep = this.result; let k = 0; for (; k < 12; k++) { const j = k; this.R = () => (j + .5) / 12; super.cmd('mode', [id], id); out.add(this.result); } this.R = R; this.result = keep; return [...out]; }
    /** 问诗：和 verse.js 的 runAsk 一样一问一问来 */
    async ask(id) {
      const A = B.askpoem[id], s = this.state; if (!A) return; const ok = (x) => !x.if || this.has(x.if), put = (kv) => { if (!kv) return; const [k, v = 'true'] = kv.split('='); s.flags[k.trim()] = v === 'true' ? true : v.trim(); };
      const go = async (N) => { for (const x of N) { if (!ok(x)) continue; if (x.if) this.see(`${s.chapter}|ask|${this.node}|${x.if}`); if (!x.choose) continue; const L = x.choose.filter(ok), c = L[this.pick(L.map((q) => ({ text: q.t, noLog: 1 })))]; put(c.set); await go(c.node || []); } }; const left = A.asks.filter(ok); let n = 0;
      while (left.length) { const stop = n ? '不问了。' : '没什么要问的。', l = [...left.map((q) => ({ text: q.q, noLog: 1 })), { text: stop, noLog: 1 }], k = !this.script && this.o.askAll && this.R() < .8 ? (this.R2 = Math.floor(this.R() * left.length), this.force(l, this.R2)) : this.pick(l); if (k >= left.length) break; const q = left.splice(k, 1)[0]; n++; if (q.if) this.see(`${s.chapter}|ask|${this.node}|${q.if}`); await go(q.node); s.flags[`ask_${id}_${q.id}`] = true; } (s.asked ||= {})[id] = n;
    }
    force(l, k) { this.ev.push([this.node, l[k].text]); this.see(`${this.state.chapter}|opt|${this.node}|${l[k].text}`); return k; }
    async do(x) { if (x.touch) { const f = this.state.flags, t = x.touch; this.ev.push('去 ' + x.id); this.see(`${this.state.chapter}|touch|${t.id}`); const n = f['t_' + t.id] = (+f['t_' + t.id] || 0) + 1; TFX[t.id]?.(f, n); this.trail.push(x.id); this.standing(); if (t.node) await this.runner.run(t.node); return; } if (!x.touch && this.state.flags.t_c6_recairn) this.state.flags.t_c6_recairn_grown = true; if (!x.gaze) this.pos = x.actor && this.moved?.[x.actor] || x.at; this.ev.push('去 ' + x.id); this.see(`${this.state.chapter}|spot|${x.id}`); if (x.gaze) this.see(`${this.state.chapter}|gaze|${x.gaze}`); this.standing(); await super.do(x); }
    async peel() { const w = this.world, E = w.eras; w.era = E[(E.indexOf(w.era) + 1) % E.length]; this.ev.push('揭 ' + w.era); const n = this.chapter.onEra?.find?.((x) => (x.era == null || x.era === w.era) && this.has(x.if)); if (n) await this.runner.run(n.node); }
    /** 站在画里时看得见的：人物、道具、热点的条件成立过没有 */
    standing() { for (const [k, c] of this.o.watch?.get(this.state.chapter) || []) if (!this.seen.has(k) && (c.era == null || c.era === this.world.era) && this.has(c.cond)) this.see(k); }
    /** 外传：引擎的 explore() 另开一份状态，只带着意象、史料和 x_ 开头的旗标进去 */
    enterSide(id, base, newState) { const u = [...new Set([...base.images, ...this.meta.images || []])]; this.state = { ...newState(), _x: true, player: { ...base.player }, images: u, codex: [...base.codex || []], poems: [...base.poems || []], memos: [...base.memos || []].filter((k) => !k.startsWith(id + '_')), roads: [...base.roads || []].filter((k) => !k.startsWith(id + '_')), _again: !!base.flags[id + '_done'], flags: Object.fromEntries(Object.entries(base.flags).filter(([k]) => k.startsWith('x_'))) }; this.at = id; }
    async begin(id) { this.moved = {}; this.pos = B.chapters.find((c) => c.id === id)?.spawn || 'start'; this.state.log.push({ t: 'chapter', id }); this.meta.chs = [...new Set([...(this.meta.chs || []), id])]; }
    /** 随机走一章，记下清单 */
    async free(id) { await this.begin(id); this.ev = []; const n0 = this.state.env; const ch = B.chapters.find((c) => c.id === id); this.state.env = { ...n0, fills: { ...ch.fills } }; let r; try { r = await this.chapterRun(id, this.o.max || 260); } catch (e) { return { stuck: 3, err: e.message }; } this.standing(); return { ...r, script: this.ev }; }
    /** 照清单走一章 */
    async follow(id, script) {
      await this.begin(id); this.ev = []; this.script = script; this.i = 0; const s = this.state, ch = this.chapter = this.chapterDef(id); s.env = { ...s.env, fills: { ...ch.fills } }; let err = null; const say = this.runner.h; const wrap = say.choose; // Runner 会吞掉异常，自己接住
      say.choose = async (l) => { try { return this.pick(l); } catch (e) { err ||= e; this.next = 'x'; this.runner.halt(); return 0; } }; const cmd = say.cmd; say.cmd = async (...a) => { try { return await cmd(...a); } catch (e) { err ||= e; this.runner.halt(); return 'halt'; } };
      this.stepOnly = async () => { if (err) return false; const x = this.want('go'); if (!x) { err = new Error(`清单第 ${this.i} 步 ${JSON.stringify(this.script[this.i] ?? '（走完了）')}，可人站在画里，没有人问话。目标“${this.goalOf()?.text}”，能碰的：${this.spots().map((q) => q.id).join(' ')}`); return false; } this.i++; if (x[0] === '揭') { if (!s.flags._peel) { err = new Error(`清单要揭，可这时候揭不得（第 ${this.i} 步）`); return false; } await this.peel(); if ('揭 ' + this.world.era !== x) err ||= new Error('揭到了 ' + this.world.era + '，不是 ' + x); return !err; } const id = x.slice(2), h = this.spots().find((q) => q.id === id); if (!h) { err = new Error(`清单要去 ${id}，这时候没有它（第 ${this.i} 步，${this.world.era} 年，时辰 ${s.hour ?? '—'}）。能碰的：${this.spots().map((q) => q.id).join(' ')}`); return false; } await this.do(h); return !err; };
      const r = await this.stepRun(id); this.standing(); say.choose = wrap; say.cmd = cmd; this.script = null; if (err) return { stuck: 4, err: err.message }; return r;
    }
    /** 剧本动过，旧清单对不上了：照旧清单的意思走，能对上几步是几步，新问的随便答，走完把真走的那一串记成新清单 */
    async mend(id, script) {
      const L = script.map((x) => ({ x, used: false })), W = Walk.prototype; let fill = 0, used = 0; const take = (q) => { q.used = true; used++; return q; };
      this.pick = (l) => { const open = (t) => l.findIndex((c) => c.text === t && !c.locked), q = L.find((q) => !q.used && Array.isArray(q.x) && q.x[0] === this.node && open(q.x[1]) >= 0) || L.find((q) => !q.used && Array.isArray(q.x) && q.x[0][0] !== '=' && q.x[1].length > 4 && open(q.x[1]) >= 0); let k; if (q) k = open(take(q).x[1]); else { const ok = l.map((c, i) => c.locked ? -1 : i).filter((i) => i >= 0); fill++; k = ok[Math.floor(this.R() * ok.length)] ?? 0; } this.ev.push([this.node, l[k].text]); this.see(`${this.state.chapter}|opt|${this.node}|${l[k].text}`); if (!l[k].noLog) this.state.log.push({ t: 'choice', text: this.interp(l[k].text), node: this.node }); return k; };
      this.res = (m, V, w) => { const q = L.find((q) => !q.used && Array.isArray(q.x) && q.x[0] === '=' + m && V.includes(q.x[1])); const r = q ? take(q).x[1] : (fill++, w ? w() : V[Math.floor(this.R() * V.length)]); this.ev.push(['=' + m, r]); return r; };
      this.script = [[]]; this.i = 0; await this.begin(id); this.ev = []; const s = this.state, ch = this.chapter = this.chapterDef(id); s.env = { ...s.env, fills: { ...ch.fills } }; let lone = 0;
      this.stepOnly = async () => { const S = this.spots(), w = this.world, nx = w.eras[(w.eras.indexOf(w.era) + 1) % w.eras.length], open = L.filter((q) => !q.used && typeof q.x === 'string'), can = (q) => q.x[0] === '揭' ? s.flags._peel && q.x === '揭 ' + nx : S.some((h) => '去 ' + h.id === q.x); const q = open.find(can); if (q) { lone = 0; take(q); if (q.x[0] === '揭') await this.peel(); else await this.do(S.find((h) => '去 ' + h.id === q.x)); return true; }
        if (++lone > 40) return false; fill++; const g = this.goalOf(), T = g && S.find((h) => !h.touch && (h.actor && h.actor === g.actor || h.at === g.at)); if (T) await this.do(T); else if (s.flags._peel && w.eras.length > 1) await this.peel(); else { const P = S.filter((h) => !h.touch); if (!P.length) return false; await this.do(P[Math.floor(this.R() * P.length)]); } return true; };
      let r; try { r = await this.stepRun(id); } catch (e) { r = { stuck: 5, err: e.message }; } this.standing(); this.script = null; return { ...r, script: this.ev, score: used - fill * .5 };
    }
    async stepRun(id) { const D = this.scrDef(id), s = this.state, ch = this.chapter, eras = ch.eras || D?.eras || [0]; this.world = { v2: !!ch.scroll, scroll: false, eras, era: eras[0], hidden: new Set(), def: D || {}, api: null, actors: new Map() }; s.chapter = id; delete s.hour; s.flags._peel = false; this.next = this.end = null; if (ch.hours) s.hour = ch.hours + (this.settings.way === 'wander' ? 2 : 0); this.runner.nodes = S.NODES.get(id); await this.runner.run(ch.start); s.flags['_st_' + id] = true; let n = 0; while (!this.next && !this.end) { if (++n > 500) return { stuck: 1 }; if (!await this.stepOnly()) return { stuck: 4 }; } return { next: this.next, end: this.end }; }
    scrDef(id) { return SCR[id]; }
  }
  const SCR = {}; for (const c of B.chapters) if (c.scroll) SCR[c.id] = (await B.scrolls[c.scroll]()).default;
  const walk = (seed, o = {}) => Object.setPrototypeOf({ R: rng(seed), o }, Walk.prototype).init();
  return { ...S, Walk, walk, expr };
}
export const freshMeta = () => ({ images: [], cines: [], endings: [], codex: [], runs: 0, knows: [], roads: [] });
