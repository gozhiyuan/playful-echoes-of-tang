// 长卷的声音：分层配乐随“揭”与玩法淡入淡出；声景按站的地方、年代、雾、时辰混。清单 assets/audio/v2/manifest.json。
import { json } from '../asset.js';
let MAN; const man = () => MAN ||= json('audio/v2/manifest.json').then((m) => Object.fromEntries((m?.items || []).map((x) => [x.id, x]))).catch(() => ({}));
const ALIAS = { hit_wood: 'sfx_creak', step_stone: 'sfx_step_pebble', paper: 'sfx_paper_unfold', door: 'sfx_creak', gate: 'sfx_creak_gate', knock_wood: 'sfx_knock', cut: 'sfx_chop', brush: 'sfx_brush_write', write: 'sfx_brush_write', cicada: 'sfx_cicada', cricket: 'sfx_cricket', crowd: 'sfx_crowd_lantern', kettle: 'sfx_kettle', rooster: 'sfx_rooster', knock: 'sfx_knock', thunder: 'sfx_thunder', crow: 'sfx_crow', chop: 'sfx_chop', clink: 'sfx_clink', chives: 'sfx_cut_chives' };
export class ScrollSound {
  constructor(g) { this.g = g; this.au = g.audio; this.L = new Map(); this.on = true; this.tm = 0; this.m = {}; man().then((m) => this.m = m); this.mode = null; this.gain = {}; }
  /** 随机变体的一声；没有登记的退回 V1 */
  has(id) { return this.m['sfx_' + id] || this.m[ALIAS[id]]; }
  async sfx(id, vol = 1, rate = 1, o) { const a = this.au, x = this.has(id); if (!a.ctx) return; const f = x.files[Math.floor(Math.random() * x.files.length)], b = await a.load(f); if (!b) return; const s = a.ctx.createBufferSource(), v = a.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); const V = v.gain.value = vol * (x.vol ?? .6) * 1.5; s.connect(v); v.connect(a.gS); a.cutOut(s, v, o, V); return { s, g: v }; }
  /** 一层循环；同组的分轨同一时刻起播，保证合得上拍 */
  async loop(key, file, x, bus, t0, once) { if (this.L.has(key)) return; const e = { v: 0 }; this.L.set(key, e); const a = this.au, b = await a.load(file); if (!b || this.L.get(key) !== e || !a.ctx) { if (this.L.get(key) === e) this.L.delete(key); return; } const s = a.ctx.createBufferSource(), v = a.ctx.createGain(); s.buffer = b; if (!once) { s.loop = true; if (x.loopEnd) { s.loopStart = x.loopStart || 0; s.loopEnd = x.loopEnd; } } v.gain.value = 0; s.connect(v); v.connect(bus); const now = a.ctx.currentTime, L = (x.loopEnd || b.duration) - (x.loopStart || 0); s.start(0, once ? Math.max(0, now - t0) : (x.loopStart || 0) + ((now - t0) % L + L) % L); e.s = s; e.g = v; if (bus === a.gS && a._turn) a.turned(); }
  drop(key) { const e = this.L.get(key); if (!e) return; this.L.delete(key); if (e.g) { e.g.gain.setTargetAtTime(0, this.au.ctx.currentTime, .5); setTimeout(() => { try { e.s.stop(); } catch { } e.g.disconnect(); }, 2600); } }
  /** 三维里站在哪儿 → 长卷上的 x：离得最近的同名地点说了算，各章的 sound() 两边通用 */
  scrollX(w, p) { let b = 1e9, x = this._x ?? 0; if (p) for (const n in this.def.points) { const q = w.points[n]; if (!q) continue; const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < b) { b = d; x = this.def.points[n].x; } } return this._x = x; }
  /** 现在该响什么：{ amb:{id:vol}, mus:[id,{stem:vol},只响一遍] }，由长卷定义的 sound(o) 说了算 */
  want() { const g = this.g, w = g.world; if (!w?.v2 || !this.def?.sound || !w.peel || (g.cg?.on && /layers/.test(g.cg.path))) return { amb: {}, mus: null }; const k = w.peel.k, x = w.scroll ? g.pl?.pos.x ?? 0 : this.scrollX(w, g.pl?.pos), P = this.def.panels || [], pn = P.find((p) => x >= p.x[0] && x < p.x[1]) || P[x < P[0]?.x[0] ? 0 : P.length - 1]; const R = this.def.sound({ g, w, x, k, p: g.pl?.pos, panel: pn?.id, fog: w.fog || w.fogK || 0, other: k, layer: w.era, mode: this.mode, quiet: g.state.env.music === 'none', st: g.state }) || { amb: {}, mus: null }; if (k > .02 && !w.peel.anim) R.amb.peel_hold = Math.min(1, k * 4); return R; }
  update(dt) {
    const a = this.au; if (!a.ctx || a.ctx.state !== 'running') return; const T = performance.now(); if (T < this.tm) return; this.tm = T + 120; const W = this.want(), now = a.ctx.currentTime, seen = new Set(), M = this.m; const set = (key, v, tc) => { seen.add(key); const e = this.L.get(key); if (e?.g) e.g.gain.setTargetAtTime(v, now, tc); };
    for (const [id, v] of Object.entries(W.amb)) { const x = M['amb_' + id]; if (!x || (v < .01 && !this.L.has('a:' + id))) continue; const key = 'a:' + id; if (!this.L.has(key)) this.loop(key, x.file, x, a.gS, 0); set(key, v * (x.vol ?? .5) * 1.7 * (id === 'peel_hold' ? 1 : a.hk), .5); }
    if (W.mus && a.s.music > 0) { const [id, S, once] = W.mus, x = M['mus_' + id]; if (x) { if (this.mid !== id) { this.mid = id; this.m0 = now + .15; } for (const [st, v] of Object.entries(S)) { const f = x.stems[st]; if (!f) continue; const key = `m:${id}:${st}`; if (!this.L.has(key)) this.loop(key, f, x, a.gM, this.m0, once); set(key, v * (x.vol ?? .8), .35); } } } else this.mid = null;
    for (const key of [...this.L.keys()]) if (!seen.has(key)) this.drop(key);
  }
  stop() { for (const k of [...this.L.keys()]) this.drop(k); this.mode = null; this.mid = null; }
}
