// 程序化笔墨纹理：飞白横幅、笔触条、墨晕、印泥缺口、圆相。启动时生成一次，写入 CSS 变量供 mask 使用。
import { reduced } from './dom.js';
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const rng = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export function noise2(seed) { const r = rng(seed), N = 64, L = Float32Array.from({ length: N * N }, r); const f = (x, y) => { const i = Math.floor(x), j = Math.floor(y); let u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const g = (a, b) => L[(b & 63) * N + (a & 63)]; const p = g(i, j), q = g(i + 1, j), s = g(i, j + 1), t = g(i + 1, j + 1); return (p + (q - p) * u) * (1 - v) + (s + (t - s) * u) * v; }; f.fbm = (x, y) => f(x, y) * .55 + f(x * 2.03 + 7, y * 2.03) * .28 + f(x * 4.1, y * 4.1 + 3) * .17; return f; }
function alphaTex(w, h, fn) { const c = mk(w, h), g = c.getContext('2d'), d = g.createImageData(w, h); for (let y = 0, i = 3; y < h; y++) for (let x = 0; x < w; x++, i += 4) d.data[i] = 255 * Math.min(1, Math.max(0, fn(x / w, y / h, x, y))); g.putImageData(d, 0, 0); return c; }
const url = c => `url(${c.toDataURL('image/png')})`;

export function installTextures(el) {
  const n = noise2(11), S = el.style;
  // 对话横幅：上缘飞白，向下渐实
  S.setProperty('--tex-band', url(alphaTex(1000, 230, (u, v, x, y) => {
    const top = .13 + (n.fbm(u * 5, 1) - .5) * .13 + Math.pow(Math.abs(u - .5) * 2, 3) * .05, hair = n(x * .012 + 3, y * .55), hair2 = n(x * .05, y * .9 + 40);
    let a = sm(top - .06, top + .05, v + (hair - .5) * .22); const dry = 1 - sm(top, top + .34, v); a *= 1 - dry * sm(.50, .78, hair2 * .5 + n(x * .006 + 20, y * .7) * .5) * .95; const e = sm(0, .05 + hair * .09, u) * sm(0, .05 + hair2 * .11, 1 - u); return a * (.6 + .4 * e) * (.93 + .07 * n(x * .03, y * .03));
  })));
  // 一笔：左起右收，收笔枯
  const stroke = (seed, w, h, dry) => { const m = noise2(seed); return alphaTex(w, h, (u, v, x, y) => { const b = Math.abs(v - .5) * 2, edge = .86 + (m.fbm(u * 7, 2) - .5) * .28 - sm(.7, 1, u) * .12; let a = 1 - sm(edge - .10, edge + .02, b + (m(x * .02, y * .8) - .5) * .12); a *= sm(.0, .012, u - .012 - m(3, y * .22) * .022 - b * b * .012); const hair = m(x * .008 + 9, y * .75) * .7 + m(x * .06, y * .5 + 30) * .3; a *= 1 - sm(.0, .16, sm(dry, 1.04, u) - hair * .92); a *= 1 - sm(.62, .8, hair) * sm(.2, 1, u) * .5; return a; }); };
  S.setProperty('--tex-stroke', url(stroke(5, 700, 84, .6))); S.setProperty('--tex-strip', url(stroke(23, 700, 90, .86))); S.setProperty('--tex-line', url(stroke(31, 500, 22, .5)));
  // 墨晕
  S.setProperty('--tex-blot', url(alphaTex(300, 300, (u, v) => { const x = u - .5, y = v - .5, r = Math.hypot(x, y) * 2, a = Math.atan2(y, x), e = .70 + (n.fbm(Math.cos(a) * 2.2 + 8, Math.sin(a) * 2.2 + 8) - .5) * .62; return (1 - sm(e - .16, e + .03, r)) * (.80 + .3 * n.fbm(u * 6, v * 6)); })));
  S.setProperty('--tex-wash', url(alphaTex(320, 320, (u, v) => { const x = u - .5, y = v - .5, r = Math.hypot(x, y) * 2, f = n.fbm(u * 4 + 3, v * 4 + 9); return 1 - sm(.38 + (f - .5) * .5, .98, r + (n.fbm(u * 11, v * 11) - .5) * .14); })));
  // 印泥：四边有缺
  S.setProperty('--tex-seal', url(alphaTex(120, 120, (u, v) => { const d = Math.min(u, v, 1 - u, 1 - v), e = .03 + n(u * 9 + 2, v * 9) * .055; const spk = sm(.74, .86, n(u * 22, v * 22 + 5) * .72 + n(u * 7, v * 7) * .3); return sm(e - .02, e + .02, d) * (1 - spk * .85) * (.9 + .1 * n(u * 30, v * 30)); })));
  S.setProperty('--tex-seals', url(alphaTex(64, 64, (u, v) => { const d = Math.min(u, v, 1 - u, 1 - v), e = .025 + n(u * 7 + 2, v * 7) * .07; return sm(e - .03, e + .03, d); })));
  // 圆相
  S.setProperty('--tex-enso', url(alphaTex(220, 220, (u, v) => { const x = u - .5, y = v - .5, r = Math.hypot(x, y) * 2; let a = (Math.atan2(y, x) + Math.PI * 2.62) % (Math.PI * 2) / (Math.PI * 2); const w = .10 * (1 - a * .45) + (n(a * 9, 3) - .5) * .02, c = .86 + (n(a * 3, 8) - .5) * .05, hair = n(a * 5, r * 60); return (1 - sm(w * .7, w, Math.abs(r - c))) * (1 - sm(0, .2, sm(.5, 1.02, a) - hair * .9)) * sm(0, .015, a); })));
  // 宣纸
  const P = 256, c = mk(P, P), g = c.getContext('2d'), d = g.createImageData(P, P), r = rng(3); for (let y = 0, i = 0; y < P; y++) for (let x = 0; x < P; x++, i += 4) { const k = (n(x / 8, y / 8) - .5) * 7 + (n(x / 4, y / 32) - .5) * 5 + (r() - .5) * 7 - (x % 4 === 0 ? 1.4 : 0); d.data[i] = 237 + k; d.data[i + 1] = 228 + k; d.data[i + 2] = 208 + k * 1.1; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  for (let i = 0; i < 60; i++) { g.strokeStyle = r() < .5 ? 'rgba(120,98,60,.13)' : 'rgba(255,252,240,.5)'; g.lineWidth = .5 + r() * .5; const x = r() * P, y = r() * P, a = r() * 6.3, l = 5 + r() * 16; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + 3, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); }
  S.setProperty('--tex-paper', `url(${c.toDataURL('image/jpeg', .9)})`);
  // 绫绢暗花
  const s = mk(96, 96), q = s.getContext('2d'); q.fillStyle = '#6f6448'; q.fillRect(0, 0, 96, 96); q.strokeStyle = 'rgba(226,209,160,.20)'; q.lineWidth = 1.3; const cloud = (x, y) => { q.beginPath(); q.arc(x, y, 9, Math.PI, .4); q.arc(x + 12, y + 3, 6, Math.PI * 1.2, 1.2); q.moveTo(x - 9, y); q.arc(x - 14, y + 1, 5, 0, Math.PI * 1.3); q.moveTo(x - 18, y + 7); q.quadraticCurveTo(x, y + 13, x + 20, y + 7); q.stroke(); }; cloud(26, 24); cloud(74, 72); for (let y = 0; y < 96; y += 2) { q.fillStyle = y % 4 ? 'rgba(255,240,200,.035)' : 'rgba(0,0,0,.05)'; q.fillRect(0, y, 96, 1); }
  S.setProperty('--tex-silk', url(s));
}

// 全屏墨晕转场：低分辨率噪声阈值，GPU 放大
export class Bleed {
  constructor(el) { this.c = mk(8, 8); el.append(this.c); this.el = el; this.v = 0; this.n = noise2(77); this.col = [18, 16, 15]; this.run = 0; }
  layout() { const a = innerWidth / innerHeight, w = a > 1 ? 224 : Math.round(170 * a) + 40, h = Math.round(w / a); if (this.c.width === w && this.c.height === h) return; this.c.width = w; this.c.height = h; this.f = new Float32Array(w * h); this.f2 = new Float32Array(w * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = x / w - .5, v = y / h - .5, m = this.n.fbm(x / w * 5 * Math.min(1.8, a), y / h * 5), fine = this.n(x * .3, y * .3), i = y * w + x; this.f[i] = (1 - Math.hypot(u, v) * 1.42) * .62 + m * .5 + fine * .05 - .06; this.f2[i] = Math.hypot(u * 1.1, v - .18) * .95 + m * .45 + fine * .05 - .1; } this.g = this.c.getContext('2d'); this.im = this.g.createImageData(w, h); }
  // v:0 透明 → 1 全覆盖；closing 用边缘场，opening 从脚下散开
  draw(v, opening) { this.layout(); const f = opening ? this.f2 : this.f, d = this.im.data, [r, g, b] = this.col, S = .2, t = opening ? (1 - v) * (1.05 + S) - S * .5 : v * (1.12 + S) - S * .5; for (let i = 0, j = 0; i < f.length; i++, j += 4) { let a = opening ? (f[i] - t) / S + .5 : (t - f[i]) / S + .5; a = a < 0 ? 0 : a > 1 ? 1 : a; const e = a > 0 && a < 1 ? 1 - Math.abs(a - .5) * .5 : 1; d[j] = r * (.86 + .14 * e); d[j + 1] = g * (.86 + .14 * e); d[j + 2] = b * (.86 + .14 * e); d[j + 3] = a * 255; } this.g.putImageData(this.im, 0, 0); this.v = v; }
  async to(kind, ms = 900) {
    const id = ++this.run, el = this.el, paper = [236, 227, 207], black = [16, 14, 13]; if (kind !== 'clear') { this.col = kind === 'paper' ? paper : black; } if (kind === 'clear' && this.v <= 0) { el.style.visibility = 'hidden'; return; }
    el.style.visibility = 'visible'; const from = this.v, to = kind === 'clear' ? 0 : 1, solid = el.dataset.solid && to === 1 && from === 1; if (solid) ms = Math.min(ms, 1); el.dataset.solid = ''; el.dataset.kind = kind === 'clear' ? el.dataset.kind : kind;
    if (ms < 30) this.draw(to, to === 0); else if (reduced()) { this.draw(1); el.style.transition = 'none'; el.style.opacity = from; el.offsetWidth; el.style.transition = `opacity ${ms}ms`; el.style.opacity = to; await new Promise(r => setTimeout(r, ms)); el.style.transition = 'none'; el.style.opacity = 1; if (id === this.run) this.draw(to, to === 0); }
    else await new Promise(res => { const t0 = performance.now(); let to2 = setTimeout(() => step(1e12), ms + 400); const step = t => { if (id !== this.run) { clearTimeout(to2); return res(); } let k = Math.min(1, Math.max(0, (t - t0) / ms)); const e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2; this.draw(from + (to - from) * e, to === 0); if (k < 1) requestAnimationFrame(step); else { clearTimeout(to2); res(); } }; requestAnimationFrame(step); });
    if (id !== this.run) return; if (to === 1) el.dataset.solid = '1'; else el.style.visibility = 'hidden';
  }
}

// 入神取景框：四角毛笔框 + 中央圆相进度
export class GazeFrame {
  constructor(el) { this.c = mk(8, 8); this.e = mk(260, 260); this.c.className = 'gz-frame'; this.e.className = 'gz-enso'; el.append(this.c, this.e); this.p = -1; }
  bristle(g, pts, w, seed, col = 'rgba(20,18,16,', B = Math.round(w * 1.4)) { const r = rng(seed); g.lineCap = 'round'; for (let b = 0; b < B; b++) { const o = (b / (B - 1) - .5) * 2, load = 1.05 + r() * .35 - Math.abs(o) * .16; g.strokeStyle = col + (.45 + r() * .5) + ')'; g.lineWidth = w / B * (.8 + r()); g.beginPath(); let on = 0; const ph = r() * 9; for (let i = 0; i < pts.length; i++) { const t = i / (pts.length - 1), q = pts[i], z = pts[Math.min(pts.length - 1, i + 1)], y = pts[Math.max(0, i - 1)], dx = z[0] - y[0], dy = z[1] - y[1], l = Math.hypot(dx, dy) || 1, pw = w * .5 * Math.min(1, .5 + t * 6) * (1 - t * .3); if (load - t * 1.2 + Math.sin(t * 17 + ph) * .13 < 0.1) { on = 0; continue; } const X = q[0] - dy / l * o * pw, Y = q[1] + dx / l * o * pw; on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = 1; } g.stroke(); } }
  resize() { const d = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight, g = this.c.getContext('2d'); if (this.k === W + 'x' + H) return; this.k = W + 'x' + H; this.c.width = W * d; this.c.height = H * d; g.scale(d, d); const m = Math.min(W, H) * .085 + 6, L = Math.min(W, H) * .3, w = Math.max(12, Math.min(W, H) * .036); const L2 = (a, b) => { const o = []; for (let i = 0; i <= 26; i++) { const t = i / 26; o.push([a[0] + (b[0] - a[0]) * t + Math.sin(t * 5 + a[0]) * w * .16, a[1] + (b[1] - a[1]) * t + Math.sin(t * 4 + b[1]) * w * .16]); } return o; };
    [[m, m, 1, 1], [W - m, m, -1, 1], [W - m, H - m, -1, -1], [m, H - m, 1, -1]].forEach(([x, y, sx, sy], i) => { const cw = i % 2 ? 1.25 : 1; for (const [c, k, o] of [['rgba(240,231,210,', 1.55, 5], ['rgba(24,21,19,', 1, 0]]) { this.bristle(g, L2([x - sx * w * .6, y], [x + sx * L * cw * 1.25, y]), w * k, 3 + i + o, c); this.bristle(g, L2([x, y - sy * w * .2], [x, y + sy * L * (i % 2 ? .8 : 1)]), w * k * .9, 9 + i + o, c); } }); }
  progress(p) { p = Math.max(0, Math.min(1, p)); if (Math.abs(p - this.p) < .004) return; this.p = p; const g = this.e.getContext('2d'); g.clearRect(0, 0, 260, 260); g.lineCap = 'round'; g.strokeStyle = 'rgba(240,231,210,.5)'; g.lineWidth = 1; g.beginPath(); g.arc(130, 130, 104, 0, 7); g.stroke(); if (p <= 0) return; const r = rng(4); for (const [col, B, sp, w] of [['rgba(240,231,210,', 14, 26, 2.6], ['rgba(24,21,19,', 24, 17, 1.7]]) for (let b = 0; b < B; b++) { const o = (b / (B - 1) - .5) * sp, load = .75 + r() * .5 - Math.abs(o) / sp * .4, end = Math.min(p, load); g.strokeStyle = col + (.5 + r() * .5) + ')'; g.lineWidth = w; g.beginPath(); for (let a = r() * .012; a < end; a += .012) { const R = 104 + o * (1 - a * .4) + Math.sin(a * 9 + 1) * 2, q = -2.1 + a * 6.2; g.lineTo(130 + Math.cos(q) * R, 130 + Math.sin(q) * R); } g.stroke(); } }
}
