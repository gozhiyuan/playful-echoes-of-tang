// 琵琶：没有录音，现合成。四根弦各拨一下（Karplus-Strong），再按指法排：轻拢、慢撚、轮指、扫、划。
// const P = lute(w, game, () => ({x,z}))；P.play('low') 一直弹下去；P.slow = 0..1 慢下来；P.stop() 立刻停；P.hit('split') 单独一下。
// 弹着的时候从她那儿往外推水纹（w.ear）。换成真录音：把 hit / STY 换掉，接口不动。
// 弦只有四根：同一根弦再拨，前一个音就断（damp），所以同时最多响四个音。密的弹法（DENSE）余音也短，一颗一颗分得开，不会糊成一片嗡嗡声。
const OPEN = [110, 146.83, 164.81, 220, 330, 494], DENSE = /^(low|high|mix|burst)$/, SC = [0, 3, 5, 7, 10], deg = (d) => SC[((d % 5) + 5) % 5] + 12 * Math.floor(d / 5); // A 羽调，五声
const R = Math.random, pick = (a) => a[R() * a.length | 0];
/** 每种弹法：给出下一个音 [音级, 轻重, 隔多久, 滑音(半音)] */
const STY = {
  tune: (i) => [[0, .5, .8], [5, .45, .7], [7, .5, 1.9]][i % 3],                                                     // 转轴拨弦三两声
  sad: (i, s) => { s.d = Math.max(3, Math.min(11, (s.d ?? 7) + pick([-2, -1, -1, 1, 1, 2]))); return [s.d, .42 + .2 * (i % 4 === 0), i % 8 === 7 ? 1 : pick([.36, .36, .54, .27]), i % 8 === 7 ? -2 : 0]; },
  low: (i) => i < 5 ? [[0, 2, 0, 1, 0][i], [.9, .6, .8, .6, .85][i], .24 - i * .025] : [pick([0, 0, 1, 2, -1]), i % 6 ? .34 + R() * R() * .4 : .95, i % 19 === 18 ? .3 : .076 + R() * .034],                                          // 嘈嘈
  high: (i) => [11 + [0, 0, 1, 0, 0, -1, 0, 2][i % 8], .26 + .1 * Math.sin(i * .4), .1],                               // 切切
  mix: (i) => (i % 11 < 4 ? [pick([0, 1, 2]), .7, .1] : [pick([8, 9, 10, 11, 12, 13, 14]), .3 + R() * .3, pick([.1, .1, .16])]),
  ying: (i) => [9 + [0, 1, 2, 4, 3, 5][i % 6], .36, i % 6 === 5 ? .42 : .13, i % 6 === 5 ? 1 : 0],
  choke: (i, s) => [pick([3, 2, 4]) - (i > 9), .34 * Math.max(.3, 1 - i * .05), .3 + i * .075, -1],                      // 幽咽
  burst: (i) => [pick([0, 2, 5, 7, 10, 12]), i < 4 || i % 9 === 0 ? .95 : .4 + R() * .32, i < 4 ? .19 : i % 9 === 8 ? .3 : .075 + R() * .025],
  dance: (i) => [[5, 7, 8, 7, 10, 8, 7, 5, 8, 10, 12, 10, 8, 7, 5, 3][i % 16], i % 4 ? .4 : .62, i % 4 === 3 ? .17 : i % 4 === 0 ? .32 : .2],
  tight: (i, s) => { s.d = Math.max(6, Math.min(14, (s.d ?? 10) + pick([-2, -1, -1, 1, 2]))); return [s.d, .5 + .3 * (i % 6 === 0), i % 12 === 11 ? .55 : .15, i % 12 === 11 ? -2 : 0]; }, // 促弦
};
export function lute(w, game, at, { color = '#ffd9a0', far = 60 } = {}) {
  const P = { on: false, style: '', slow: 0, vol: 1, up: 0, n: 0, ring: 0 }; const str = []; let buf = null, bc = null, out = null, lp = null, pn = null, nt = 0, st = {}, live = [], gt = 0;
  const A = () => game.audio, ac = () => (A().gS ? A().ctx : null);
  const make = (c) => { if (bc === c) return; bc = c; buf = OPEN.map((f) => { const n = c.sampleRate * 1.7 | 0, b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0), N = Math.round(c.sampleRate / f), q = new Float32Array(N); let y = 0; for (let i = 0; i < N; i++) { y = .55 * y + .45 * (R() * 2 - 1); q[i] = y * 1.5 + (i < 14 ? .5 : 0); } for (let i = 0, k = 0; i < n; i++) { const a = q[k], z = q[(k + 1) % N]; d[i] = a; q[k] = (a * .5 + z * .5) * .996; k = (k + 1) % N; } return b; }); out = c.createGain(); lp = c.createBiquadFilter(); lp.type = 'lowpass'; pn = c.createStereoPanner?.() || c.createGain(); const eq = c.createBiquadFilter(); eq.type = 'peaking'; eq.frequency.value = 3300; eq.Q.value = .8; eq.gain.value = -7; /* 3 千赫上下那一片最扎耳 */ out.connect(eq); eq.connect(lp); lp.connect(pn); pn.connect(A().gS); };
  const note = (d, v, t, bend = 0, on) => { const c = ac(); if (!c) return; const semi = deg(d) + P.up, f = 110 * 2 ** (semi / 12), z = f > 460 ? 5 : f > 300 ? 4 : f > 200 ? 3 : f > 155 ? 2 : f > 128 ? 1 : 0, s = on ?? (f > 420 ? 3 : f > 200 ? 2 : f > 140 ? 1 : 0), dense = P.on && DENSE.test(P.style), b = c.createBufferSource(), g = c.createGain(); const was = str[s]; if (was && was.t <= t) { was.g.gain.cancelScheduledValues(t); was.g.gain.setTargetAtTime(.0001, t, .007); } str[s] = { t, g }; b.buffer = buf[z]; const r = f / OPEN[z]; b.playbackRate.setValueAtTime(r, t); if (bend) b.playbackRate.linearRampToValueAtTime(r * 2 ** (bend / 12), t + .22); g.gain.setValueAtTime(v * .55, t); if (dense) g.gain.setTargetAtTime(.0001, t + .05, P.style === 'high' ? .07 : .055 + .06 * v); else g.gain.setTargetAtTime(.0001, t + .5, .28); b.connect(g); g.connect(out); b.start(t); b.stop(t + 1.65); live.push([t, b, g]); };
  const place = () => { const c = ac(); if (!c || !out) return; const p = at(), e = game.pl?.pos || w.camera.position, dx = p.x - e.x, dz = p.z - e.z, D = Math.hypot(dx, dz), k = Math.max(0, 1 - D / far), y = w.cam.yaw; out.gain.setTargetAtTime(P.vol * (.12 + .88 * k ** 1.3), c.currentTime, .1); lp.frequency.setTargetAtTime(900 + 8500 * k * k, c.currentTime, .1); if (pn.pan) pn.pan.setTargetAtTime(D < 1 ? 0 : Math.max(-.7, Math.min(.7, (dx * Math.cos(y) - dz * Math.sin(y)) / D * .7 * Math.min(1, D / 5))), c.currentTime, .1); };
  P.play = (style = 'sad', { vol = 1, up = 0 } = {}) => { if (P.on && P.style === style) return; P.on = true; P.style = style; P.vol = vol; P.up = up; P.slow = 0; P.n = 0; st = {}; nt = 0; gt = 0; };
  P.stop = () => { P.on = false; P.slow = 0; const c = ac(); if (!c) return; for (const [t, b, g] of live) { try { if (t > c.currentTime) b.stop(); else g.gain.setTargetAtTime(.0001, c.currentTime, .16); } catch { } } live = []; };
  /** split 四弦一声；one 拨一下；up 往上一划 */
  P.hit = (id = 'one', v = 1) => { P.ring = 0; P.onhit?.(id, v); w.ear?.emit(null, { at: at(), color, reach: id === 'split' ? 60 : 24, w: id === 'split' ? .8 : .3, k: v * (id === 'split' ? 1.3 : .7) }); const c = ac(); if (!c || game.paused) return; make(c); place(); const t = c.currentTime + .02; if (id === 'split') { [0, 5, 7, 10].forEach((d, i) => { note(d, .8 * v, t + i * .012, 0, i); }); const s = w.ear?.snd; if (s) { s.hiss(1800, .5, .34, .22 * v, .02, .004); s.hiss(4200, .8, .16, .12 * v, .02, .002); } } else if (id === 'up') [3, 5, 7, 8, 10, 12].forEach((d, i) => note(d, .5 * v, t + i * .05)); else note(5, .55 * v, t); };
  w.onUpdate((t, dt) => {
    if (!P.on || game.paused) return; const f = STY[P.style] || STY.sad; if ((P.ring -= dt) <= 0) { P.ring = (P.style === 'low' || P.style === 'burst' ? .55 : .85) * (1 + P.slow * 1.6); w.ear?.emit(null, { at: at(), color, reach: 34, w: P.style === 'low' || P.style === 'burst' ? .42 : .26, k: .8 - .35 * P.slow }); }
    const c = ac(); if (!c || c.state !== 'running') return; make(c); if ((gt -= dt) <= 0) { gt = .15; place(); live = live.filter((q) => q[0] > c.currentTime - 1.7); } if (nt < c.currentTime) nt = c.currentTime + .03; let g = 0; while (nt < c.currentTime + .22 && g++ < 12) { const [d, v, gap, b] = f(P.n++, st); note(d, v * (1 - .3 * P.slow), nt, b); nt += gap * (1 + P.slow * 2.1); }
  });
  return P;
}
