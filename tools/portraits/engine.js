// 工笔绘制引擎：铁线描（变宽多边形）+ 分染 + 积色 + 绢纹。坐标为逻辑像素（720x960），内部超采样 S 倍。
(() => {
const TAU = Math.PI * 2;
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const lerp = (a, b, t) => a + (b - a) * t, clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
function hex(c) { if (Array.isArray(c)) return c; if (c.length === 4) c = '#' + c[1] + c[1] + c[2] + c[2] + c[3] + c[3]; const n = parseInt(c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
const rgba = (c, a = 1) => { const [r, g, b] = hex(c); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
const mix = (a, b, t) => { a = hex(a); b = hex(b); return [0, 1, 2].map(i => lerp(a[i], b[i], t)); };

// ---- 噪声 ----
function valueNoise(seed, n = 256) { const r = rng(seed), g = new Float32Array(n * n); for (let i = 0; i < n * n; i++) g[i] = r(); return (x, y) => { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const X = ((xi % n) + n) % n, Y = ((yi % n) + n) % n, X1 = (X + 1) % n, Y1 = (Y + 1) % n; return lerp(lerp(g[Y * n + X], g[Y * n + X1], fx), lerp(g[Y1 * n + X], g[Y1 * n + X1], fx), fy); }; }
const N1 = valueNoise(11), N2 = valueNoise(29);
const fbm = (x, y, o = 4) => { let s = 0, a = .5, t = 0; for (let i = 0; i < o; i++) { s += a * N1(x, y); t += a; x = x * 2.03 + 17.1; y = y * 2.03 + 9.7; a *= .5; } return s / t; };
function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
function noiseTile(size, fn) { const c = canvas(size, size), x = c.getContext('2d'), d = x.createImageData(size, size); for (let j = 0, k = 0; j < size; j++) for (let i = 0; i < size; i++, k += 4) { d.data[k] = d.data[k + 1] = d.data[k + 2] = 0; d.data[k + 3] = clamp(fn(i, j)) * 255; } x.putImageData(d, 0, 0); return c; }
const TILE = {};
function tiles() { if (TILE.blot) return; // 仅 alpha 的纹理，染任意色后用
  TILE.blot = noiseTile(1024, (x, y) => { const v = fbm(x / 150, y / 150, 5); const w = Math.abs(fbm(x / 90 + 40, y / 90 + 7, 4) - .5); return smooth(.42, .75, v) * .8 + smooth(.035, 0, w) * .28; });
  const r = rng(5); TILE.grain = noiseTile(512, (x, y) => { const v = r(); const m = fbm(x / 14, y / 14, 3); return (v > .72 ? (v - .72) * 2.4 : 0) * smooth(.35, .7, m); });
  TILE.weave = noiseTile(512, (x, y) => { const a = .5 + .5 * Math.sin(x * TAU / 4), b = .5 + .5 * Math.sin(y * TAU / 4); const n = N2(x / 2.2, y / 23) * .5 + N2(x / 27 + 9, y / 2.1) * .5; return (a * .35 + b * .35) * .16 + n * .72 - .12; });
}
const tintCache = new Map();
function tinted(name, col) { const k = name + col; if (tintCache.has(k)) return tintCache.get(k); const t = TILE[name], c = canvas(t.width, t.height), x = c.getContext('2d'); x.drawImage(t, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = rgba(col); x.fillRect(0, 0, c.width, c.height); tintCache.set(k, c); return c; }

// ---- 样条 ---- 点 [x,y,corner?]
function seg(p0, p1, p2, p3, n, out) { const d = (a, b) => Math.max(1e-3, Math.pow(Math.hypot(a[0] - b[0], a[1] - b[1]), .5)); const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
  for (let i = 0; i < n; i++) { const t = lerp(t1, t2, i / n), q = []; for (let k = 0; k < 2; k++) { const A1 = (t1 - t) / (t1 - t0) * p0[k] + (t - t0) / (t1 - t0) * p1[k], A2 = (t2 - t) / (t2 - t1) * p1[k] + (t - t1) / (t2 - t1) * p2[k], A3 = (t3 - t) / (t3 - t2) * p2[k] + (t - t2) / (t3 - t2) * p3[k]; const B1 = (t2 - t) / (t2 - t0) * A1 + (t - t0) / (t2 - t0) * A2, B2 = (t3 - t) / (t3 - t1) * A2 + (t - t1) / (t3 - t1) * A3; q.push((t2 - t) / (t2 - t1) * B1 + (t - t1) / (t2 - t1) * B2); } out.push(q); } }
function open(pts, step = 3) { const out = [], n = pts.length; if (n === 1) return [pts[0]]; for (let i = 0; i < n - 1; i++) { const p1 = pts[i], p2 = pts[i + 1]; const refl = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]]; const p0 = (i === 0 || p1[2]) ? refl(p1, p2) : pts[i - 1], p3 = (i === n - 2 || p2[2]) ? refl(p2, p1) : pts[i + 2]; const L = Math.hypot(p1[0] - p2[0], p1[1] - p2[1]); seg(p0, p1, p2, p3, Math.max(2, Math.ceil(L / step)), out); } out.push([pts[n - 1][0], pts[n - 1][1]]); return out; }
function closed(pts, step = 3) { const n = pts.length; let s = pts.findIndex(p => p[2]); if (s >= 0) { const r = []; for (let i = 0; i <= n; i++) r.push(pts[(s + i) % n]); return open(r, step); } const out = []; for (let i = 0; i < n; i++) { const p1 = pts[i], p2 = pts[(i + 1) % n]; seg(pts[(i + n - 1) % n], p1, p2, pts[(i + 2) % n], Math.max(2, Math.ceil(Math.hypot(p1[0] - p2[0], p1[1] - p2[1]) / step)), out); } return out; }
function normals(c) { return c.map((p, i) => { const a = c[Math.max(0, i - 1)], b = c[Math.min(c.length - 1, i + 1)]; const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }); }
function offset(c, f) { const n = normals(c), m = c.length - 1 || 1; return c.map((p, i) => { const d = f(i / m, i); return [p[0] + n[i][0] * d, p[1] + n[i][1] * d]; }); }

class Fig {
  constructor(W, H, S = 2, seed = 7) { tiles(); this.W = W; this.H = H; this.S = S; this.cv = canvas(W * S, H * S); this.x = this.cv.getContext('2d', { willReadFrequently: false }); this.x.lineJoin = 'round'; this.M = [1, 0, 0, 1, 0, 0]; this.st = []; this.r = rng(seed); this.R = () => this.r(); this.wob = 1; this.inkc = '#2a211f'; this.sw = 1; }
  // 变换
  push(o = {}) { this.st.push([this.M, this.sw]); const { x = 0, y = 0, r = 0, s = 1, sx = 1, sy = 1, ox = 0, oy = 0 } = o; const c = Math.cos(r), n = Math.sin(r); const m = [c * s * sx, n * s * sx, -n * s * sy, c * s * sy, x, y]; m[4] += ox - (m[0] * ox + m[2] * oy); m[5] += oy - (m[1] * ox + m[3] * oy); const A = this.M; this.M = [A[0] * m[0] + A[2] * m[1], A[1] * m[0] + A[3] * m[1], A[0] * m[2] + A[2] * m[3], A[1] * m[2] + A[3] * m[3], A[0] * m[4] + A[2] * m[5] + A[4], A[1] * m[4] + A[3] * m[5] + A[5]]; this.sw *= s; return this; }
  pop() { [this.M, this.sw] = this.st.pop(); return this; }
  with(o, f) { this.push(o); f(this); this.pop(); }
  P(p) { const m = this.M, S = this.S; return [(m[0] * p[0] + m[2] * p[1] + m[4]) * S, (m[1] * p[0] + m[3] * p[1] + m[5]) * S]; }
  poly(c, X = null, close = true) { const p = X || new Path2D(); c.forEach((q, i) => { const [x, y] = this.P(q); i ? p.lineTo(x, y) : p.moveTo(x, y); }); if (close) p.closePath(); return p; }
  shape(pts) { return pts.raw || closed(pts, 3 / this.sw); }
  path(pts) { return pts instanceof Path2D ? pts : this.poly(this.shape(pts)); }
  bbox(c) { let a = 1e9, b = 1e9, d = -1e9, e = -1e9; for (const q of c) { const [x, y] = this.P(q); a = Math.min(a, x); b = Math.min(b, y); d = Math.max(d, x); e = Math.max(e, y); } a = Math.max(0, Math.floor(a - 4)); b = Math.max(0, Math.floor(b - 4)); d = Math.min(this.cv.width, Math.ceil(d + 4)); e = Math.min(this.cv.height, Math.ceil(e + 4)); return [a, b, Math.max(1, d - a), Math.max(1, e - b)]; }
  clip(path, f) { this.x.save(); this.x.clip(this.path(path)); f(this); this.x.restore(); }
  // 平涂 + 积色 + 水晕 + 矿物颗粒。返回 Path2D
  wash(pts, o = {}) { const { c = '#ddd', a = 1, edge = .35, ew = 9, ec = null, blot = .16, bc = null, grain = .16, grad = null, light = 0 } = o; const cu = this.shape(pts), path = this.poly(cu), [bx, by, bw, bh] = this.bbox(cu); const L = canvas(bw, bh), x = L.getContext('2d'); const dark = bc || mix(c, '#4a3a4a', .55); const ecol = ec || mix(c, '#3b2c33', .5);
    x.translate(-bx, -by); x.fillStyle = rgba(c); x.fill(path);
    x.globalCompositeOperation = 'source-atop';
    if (grad) for (const g of grad) { // {p:[x,y], r, c, a} 柔光团 或 {from,to,c,a} 线性
      let gr; if (g.p) { const [px, py] = this.P(g.p), R = g.r * this.S * this.sw; gr = x.createRadialGradient(px, py, 0, px, py, R); gr.addColorStop(0, rgba(g.c, g.a)); gr.addColorStop(.5, rgba(g.c, g.a * .5)); gr.addColorStop(1, rgba(g.c, 0)); } else { const A = this.P(g.from), B = this.P(g.to); gr = x.createLinearGradient(A[0], A[1], B[0], B[1]); gr.addColorStop(0, rgba(g.c, 0)); gr.addColorStop(1, rgba(g.c, g.a)); }
      x.fillStyle = gr; x.fillRect(bx, by, bw, bh); }
    const rep = (n, col, al, sc) => { if (!al) return; x.globalAlpha = al; const p = x.createPattern(tinted(n, col), 'repeat'); p.setTransform(new DOMMatrix([sc, 0, 0, sc, (this.r() * 300), (this.r() * 300)])); x.fillStyle = p; x.fillRect(bx, by, bw, bh); x.globalAlpha = 1; };
    rep('blot', dark, blot, this.S * .5); if (light) rep('blot', '#fffaf0', light, this.S * .62); rep('grain', dark, grain, this.S * .5);
    if (edge) { const E = canvas(bw, bh), e = E.getContext('2d'); e.fillStyle = rgba(ecol); e.fillRect(0, 0, bw, bh); e.globalCompositeOperation = 'destination-out'; e.filter = `blur(${ew * this.S * .5}px)`; e.translate(-bx, -by); e.fill(path); e.fill(path); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = edge; x.drawImage(E, 0, 0); x.globalAlpha = 1; }
    if (o.fade) { const A = this.P(o.fade[0]), B = this.P(o.fade[1]); x.setTransform(1, 0, 0, 1, -bx, -by); x.globalCompositeOperation = 'destination-out'; const gr = x.createLinearGradient(A[0], A[1], B[0], B[1]); gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(.35, 'rgba(0,0,0,.85)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(bx, by, bw, bh); }
    const X = this.x; X.globalAlpha = a; X.drawImage(L, bx, by); X.globalAlpha = 1; return path; }
  // 变宽墨线  style: tie 铁线 | lan 兰叶 | nail 钉头鼠尾 | hair
  ink(pts, o = {}) { const { w = 2.2, c = this.inkc, a = .92, style = 'lan', t = null, j = .16, close = false } = o; let cu = pts.raw || (close ? closed(pts, 2.5 / this.sw) : open(pts, 2.5 / this.sw)); if (close) cu.push(cu[0]); if (cu.length < 2) return; const prof = t || { tie: u => .62 + .38 * Math.sin(Math.PI * clamp(u * 1.02)) ** .4 - .3 * smooth(.93, 1, u), lan: u => .2 + .8 * Math.sin(Math.PI * Math.pow(u, .8)) ** .75, nail: u => (u < .06 ? .55 + u * 7.5 : 1) * Math.pow(1 - u, .55) * (1 - .15 * Math.sin(u * 9)) + .08, hair: u => Math.min(1, u * 8 + .25) * Math.pow(1 - u, .7) + .05 }[style]; const ph = this.r() * 99, k = w / 2; const f = (u, i) => k * prof(u) * (1 + j * (N1(i * .11 + ph, ph) * 2 - 1) * 1.2 + j * 2.2 * (N1(i * .024 + ph, ph + 5) * 2 - 1)); const A = offset(cu, f), B = offset(cu, (u, i) => -f(u, i)).reverse(); this.x.fillStyle = rgba(c, a); this.x.fill(this.poly(A.concat(B))); }
  // 分染：沿线一侧由深渐无。side=1 为行进方向左侧（屏幕坐标下的法线(-dy,dx)）
  fen(pts, o = {}) { const { side = 1, w = 34, c = '#6b5a78', a = .4, n = 14, t = u => Math.sin(Math.PI * clamp(Math.pow(u, .8) * .97 + .02)) ** 1.05 } = o; const cu = pts.raw || open(pts, 5 / this.sw); this.x.fillStyle = rgba(c, a / n * 1.7); const back = cu.slice().reverse(); for (let i = 1; i <= n; i++) { const d = w * Math.pow(i / n, 1.35); this.x.fill(this.poly(offset(cu, u => side * d * t(u)).concat(back))); } }
  // 衣纹 = 分染 + 线
  fold(pts, o = {}) { const { side = 1, sw = 34, sc = '#6b5a78', sa = .4, w = 2.2, style = 'nail', both = 0 } = o; this.fen(pts, { side, w: sw, c: sc, a: sa }); if (both) this.fen(pts, { side: -side, w: sw * .5, c: sc, a: sa * both }); this.ink(pts, { w, style, c: o.c, a: o.a }); }
  // 晕：柔光团
  glow(x, y, r, c, a, sx = 1, sy = 1, rot = 0) { const X = this.x, [px, py] = this.P([x, y]), R = r * this.S * this.sw; X.save(); X.translate(px, py); X.rotate(rot); X.scale(sx, sy); const g = X.createRadialGradient(0, 0, 0, 0, 0, R); g.addColorStop(0, rgba(c, a)); g.addColorStop(.35, rgba(c, a * .72)); g.addColorStop(.7, rgba(c, a * .22)); g.addColorStop(1, rgba(c, 0)); X.fillStyle = g; X.fillRect(-R, -R, 2 * R, 2 * R); X.restore(); }
  dot(x, y, r, c, a = 1, sy = 1) { const [px, py] = this.P([x, y]), R = r * this.S * this.sw; const X = this.x; X.fillStyle = rgba(c, a); X.beginPath(); X.ellipse(px, py, R, R * sy, 0, 0, TAU); X.fill(); }
  // 丝毛：在两条导线之间插值出 n 根细线
  strands(A, B, n, o = {}) { const { w = 1.1, c = this.inkc, a = .8, jit = 3, len = [.75, 1], style = 'hair', cs = null, stag = 0 } = o; const a1 = open(A, 6 / this.sw), b1 = open(B, 6 / this.sw), m = 26; const at = (c, u) => { const f = u * (c.length - 1), i = Math.min(c.length - 2, Math.floor(f)), k = f - i; return [lerp(c[i][0], c[i + 1][0], k), lerp(c[i][1], c[i + 1][1], k)]; }; for (let i = 0; i < n; i++) { const v = clamp((i + this.r() * .9) / n), L = lerp(len[0], len[1], this.r()), p1 = this.r() * 50, line = [], u0 = this.r() * stag; for (let k = 0; k <= m; k++) { const u = u0 + k / m * (L - u0), p = at(a1, u), q = at(b1, u); const jx = (N1(p1, u * 3) - .5) * 2 * jit * u, jy = (N1(p1 + 31, u * 3) - .5) * jit * u; line.push([lerp(p[0], q[0], v) + jx, lerp(p[1], q[1], v) + jy]); } const col = cs ? cs[Math.floor(this.r() * cs.length)] : c; this.ink({ raw: line }, { w: w * lerp(.6, 1.25, this.r()), c: col, a: a * lerp(.6, 1, this.r()), style, j: .1 }); } }
  // 肢体/手指：骨线 + 宽度 → 填色 + 轮廓（基部开口）
  limb(sk, ws, o = {}) { const { c = '#f1d3b8', line = '#6a3a2c', w = 1.7, tip = true, shade = .3, sc = '#c9826a', open: op = true } = o; const cu = open(sk, 2.5 / this.sw), m = cu.length - 1; const wf = u => { const f = u * (ws.length - 1), i = Math.min(ws.length - 2, Math.floor(f)); const k = f - i, kk = k * k * (3 - 2 * k); return lerp(ws[i], ws[i + 1], kk); }; const A = offset(cu, wf), B = offset(cu, u => -wf(u)); let cap = []; if (tip) { const e = cu[m], d = normals(cu)[m], W = wf(1); for (let i = 1; i < 10; i++) { const th = Math.PI * i / 10; cap.push([e[0] + d[0] * W * Math.cos(th) + d[1] * W * Math.sin(th) * 1.05, e[1] + d[1] * W * Math.cos(th) - d[0] * W * Math.sin(th) * 1.05]); } } const out = A.concat(cap, B.slice().reverse()); const p = this.wash({ raw: out }, { c, edge: shade, ew: 6, ec: sc, blot: 0, grain: .05 }); this.ink({ raw: out }, { w, c: line, style: 'tie', a: .9 }); return p; }
  // 团花/纹样：在路径内平铺回调
  // ---- 收尾 ----
  finish(o = {}) { const { y0 = 800, y1 = 950, amp = 150, inkc = '#454c62', halo = 0 } = o; const { cv, x, S } = this, w = cv.width, h = cv.height; // 绢纹
    x.save(); x.globalCompositeOperation = 'source-atop'; const rep = (n, col, al, sc) => { x.globalAlpha = al; const p = x.createPattern(tinted(n, col), 'repeat'); p.setTransform(new DOMMatrix([sc, 0, 0, sc, 0, 0])); x.fillStyle = p; x.fillRect(0, 0, w, h); }; rep('weave', '#6b4f38', .10, S * .5); rep('blot', '#8a6844', .07, S * .8); x.restore();
    // 下摆化墨
    const Y = Math.floor((y0 - 60) * S), D = x.getImageData(0, Y, w, h - Y), d = D.data, ic = hex(inkc);
    for (let j = 0, k = 0; j < h - Y; j++) for (let i = 0; i < w; i++, k += 4) { const al = d[k + 3]; if (!al) continue; const px = i / S, py = (j + Y) / S; const t = clamp((py + 26 * (fbm(px / 170, 3.3, 2) * 2 - 1) - y0) / (y1 - y0)); if (t <= 0) continue; const p = clamp(fbm(px / 34, py / 62, 4) * 1.5 - .25) * .62 + N2(px / 7, py / 90) * .1; const al2 = 1 - smooth(p * .38, p * .38 + .68, t); const wet = smooth(0, .55, t); const rim = Math.exp(-((t - p * .38 - .3) ** 2) / .012) * .16; const lum = (d[k] * .3 + d[k + 1] * .59 + d[k + 2] * .11) / 255; const q = wet * .6; for (let z = 0; z < 3; z++) { const v = lerp(ic[z] * (.62 + .75 * lum), 255 * lum, .3); d[k + z] = lerp(d[k + z], v, q) * (1 - rim * .8); } d[k + 3] = al * al2; }
    x.putImageData(D, 0, Y);
    // 绢色微光托边：叠在暗场景上时发丝不丢
    const H = canvas(w, h), q = H.getContext('2d'); q.filter = `blur(${5 * S}px)`; q.drawImage(cv, 0, 0); q.drawImage(cv, 0, 0); q.filter = 'none'; q.globalCompositeOperation = 'source-in'; q.fillStyle = '#efe5cf'; q.fillRect(0, 0, w, h); x.save(); x.globalCompositeOperation = 'destination-over'; x.globalAlpha = .34; x.drawImage(H, 0, 0); x.restore(); }
  out(w, h) { const c = canvas(w, h), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(this.cv, 0, 0, w, h); return c; }
}
Object.assign(window, { Fig, rng, lerp, clamp, smooth, mix, hex, rgba, fbm, N1, N2, openCurve: open, closedCurve: closed, offsetCurve: offset, mkCanvas: canvas, noiseTile, tinted, TAU });
})();
