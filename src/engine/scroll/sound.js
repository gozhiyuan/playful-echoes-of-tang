// 长卷的声音：分层配乐随“揭”与玩法淡入淡出；声景按站的地方、年代、雾、时辰混。清单 assets/audio/v2/manifest.json。
import { json } from '../asset.js';
let MAN; const man = () => MAN ||= json('audio/v2/manifest.json').then((m) => Object.fromEntries((m?.items || []).map((x) => [x.id, x]))).catch(() => ({}));
const ALIAS = { haul: 'sfx_breath', swish: 'sfx_rock_scrape', peel_tick: 'sfx_paper_unfold', oar: 'sfx_oar', dig: 'sfx_dig', splash: 'sfx_splash', hit_wood: 'sfx_creak', step_stone: 'sfx_step_pebble', paper: 'sfx_paper_unfold' };
export class ScrollSound {
  constructor(g) { this.g = g; this.au = g.audio; this.L = new Map(); this.on = true; this.tm = 0; this.m = {}; man().then((m) => this.m = m); this.mode = null; this.gain = {}; }
  /** 随机变体的一声；没有登记的退回 V1 */
  has(id) { return this.m['sfx_' + id] || this.m[ALIAS[id]]; }
  async sfx(id, vol = 1, rate = 1) { const a = this.au, x = this.has(id); if (!a.ctx) return; const f = x.files[Math.floor(Math.random() * x.files.length)], b = await a.load(f); if (!b) return; const s = a.ctx.createBufferSource(), v = a.ctx.createGain(); s.buffer = b; s.playbackRate.value = rate * (.97 + Math.random() * .06); v.gain.value = vol * (x.vol ?? .6) * 1.5; s.connect(v); v.connect(a.gS); s.start(); }
  /** 一层循环；同组的分轨同一时刻起播，保证合得上拍 */
  async loop(key, file, x, bus, t0, once) { if (this.L.has(key)) return; const e = { v: 0 }; this.L.set(key, e); const a = this.au, b = await a.load(file); if (!b || this.L.get(key) !== e || !a.ctx) { if (this.L.get(key) === e) this.L.delete(key); return; } const s = a.ctx.createBufferSource(), v = a.ctx.createGain(); s.buffer = b; if (!once) { s.loop = true; if (x.loopEnd) { s.loopStart = x.loopStart || 0; s.loopEnd = x.loopEnd; } } v.gain.value = 0; s.connect(v); v.connect(bus); const now = a.ctx.currentTime, L = (x.loopEnd || b.duration) - (x.loopStart || 0); s.start(0, once ? Math.max(0, now - t0) : (x.loopStart || 0) + ((now - t0) % L + L) % L); e.s = s; e.g = v; }
  drop(key) { const e = this.L.get(key); if (!e) return; this.L.delete(key); if (e.g) { e.g.gain.setTargetAtTime(0, this.au.ctx.currentTime, .5); setTimeout(() => { try { e.s.stop(); } catch { } e.g.disconnect(); }, 2600); } }
  /** 现在该响什么：{ amb:{id:vol}, mus:[id,{stem:vol}] } */
  want() {
    const g = this.g, w = g.world; if (!w?.scroll) return { amb: {}, mus: null }; const M = this.mode, x = g.pl?.pos.x ?? 0, p = w.panelAt(x)?.id, fog = w.fog || 0, k = w.peel.k, then = w.era === w.eras[0] ? k : 1 - k, A = {}, mus = g.state.env.music; if (g.cg?.on && /layers/.test(g.cg.path)) return { amb: {}, mus: null };
    if (M?.id === 'haul') return { amb: { haul: .8, river_near: .5, wind_gorge: .5 }, mus: ['nishui', { base: .9, drum: .55, rope: M.pull || 0, qin: M.day > 0 ? .75 : 0, xiao: M.day > 1 ? .7 : 0 }] };
    if (M?.id === 'drift') return { amb: { rapids_near: .25 + .55 * M.sp, river_mid: .5, gibbon: M.p > .25 && M.p < .8 ? .85 : 0, boat: .35 }, mus: ['shunshui', { qin: 1, zheng: 1, ruan: 1, pad: 1, drum: 1 - .85 * M.grip, lead: 1 - .8 * M.grip, solo: 1 }, true] };
    if (p === 'pier' || p === 'rock') Object.assign(A, { river_near: 1, river_mid: .6, birds: then > .5 ? 1 : .6, rapids_far: .5 }); else if (p === 'hill') Object.assign(A, { pines: .9, birds: .8, river_mid: .35 }); else if (p === 'gate') Object.assign(A, { wind_cloth: .8, wind_gorge: .8, river_mid: .3 }); else if (p === 'river') Object.assign(A, { boat: 1, oar: .8, river_mid: .7 }); else if (p === 'night') Object.assign(A, { night: 1, fire: Math.max(.15, 1 - Math.abs(x - 110.5) / 8), river_near: .6, boat: .2 });
    if (fog > .02) { for (const k in A) A[k] *= 1 - fog * .72; A.fog = fog; } if (k > .02 && !w.peel.anim) A.peel_hold = Math.min(1, k * 4);
    const q = Math.min(1, Math.max(0, then)); return { amb: A, mus: mus === 'none' ? null : ['qing', { base: 1, now: Math.cos(q * Math.PI / 2) * (1 - fog) * (p === 'night' ? .4 : 1), then: Math.sin(q * Math.PI / 2) * (1 - fog) }] };
  }
  update(dt) {
    const a = this.au; if (!a.ctx || a.ctx.state !== 'running') return; this.tm -= dt; if (this.tm > 0) return; this.tm = .12; const W = this.want(), now = a.ctx.currentTime, seen = new Set(), M = this.m; const set = (key, v, tc) => { seen.add(key); const e = this.L.get(key); if (e?.g) e.g.gain.setTargetAtTime(v, now, tc); };
    for (const [id, v] of Object.entries(W.amb)) { const x = M['amb_' + id]; if (!x || (v < .01 && !this.L.has('a:' + id))) continue; const key = 'a:' + id; if (!this.L.has(key)) this.loop(key, x.file, x, a.gS, 0); set(key, v * (x.vol ?? .5) * 1.7, .5); }
    if (W.mus && a.s.music > 0) { const [id, S, once] = W.mus, x = M['mus_' + id]; if (x) { if (this.mid !== id) { this.mid = id; this.m0 = now + .15; } for (const [st, v] of Object.entries(S)) { const f = x.stems[st]; if (!f) continue; const key = `m:${id}:${st}`; if (!this.L.has(key)) this.loop(key, f, x, a.gM, this.m0, once); set(key, v * (x.vol ?? .8), .35); } } } else this.mid = null;
    for (const key of [...this.L.keys()]) if (!seen.has(key)) this.drop(key);
  }
  stop() { for (const k of [...this.L.keys()]) this.drop(k); this.mode = null; this.mid = null; }
}
