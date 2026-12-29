// 把页面显示列表画到 canvas。layer: all | base（纸+图）| ink（仅墨字，单色）
import { A, pic } from '../engine/asset.js';
import { drawCard } from '../ui/cardart.js';
import { FONT, INK, SOFT, RED } from './typeset.js';
export const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
export const free = (c) => { if (c?.getContext) c.width = c.height = 0; else c?.close?.(); };
const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const noise = (() => { const r = rng(41), N = 64, L = Float32Array.from({ length: N * N }, r); const f = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j), g = (a, b) => L[(b & 63) * N + (a & 63)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; }; return (x, y) => f(x, y) * .55 + f(x * 2.1 + 9, y * 2.1) * .29 + f(x * 4.3, y * 4.3 + 5) * .16; })();

// ---- 纸 ----
let _paper; export function paper() { if (_paper) return _paper; const W = 588, H = 833, c = mk(W, H), g = c.getContext('2d'), d = g.createImageData(W, H), r = rng(5); for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) { const k = (noise(x / 90, y / 90) - .5) * 9 + (noise(x / 7, y / 40) - .5) * 4 + (r() - .5) * 2.4 - (x % 5 === 0 ? .7 : 0), e = Math.min(x, W - x, y, H - y), v = -7 * (1 - ss(0, 70, e + noise(x / 30, y / 30) * 24)); d.data[i] = 246 + k + v; d.data[i + 1] = 239 + k + v * 1.15; d.data[i + 2] = 224 + k + v * 1.7; d.data[i + 3] = 255; } g.putImageData(d, 0, 0); for (let i = 0; i < 90; i++) { g.strokeStyle = r() < .5 ? 'rgba(120,98,60,.07)' : 'rgba(255,253,246,.4)'; g.lineWidth = .4 + r() * .5; const x = r() * W, y = r() * H, a = r() * 6.3, l = 8 + r() * 22; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + 4, y + Math.sin(a) * l * .5, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } return _paper = c; }

// ---- 图片 ----
const decode = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i.naturalWidth ? i : null); i.onerror = () => res(null); i.src = src; });
const cgImg = async (id) => { const u = await pic(`art/cg/${id.slice(3)}.webp`); return u ? decode(u) : null; }; // 线上那份里特写封在包中，必须经 pic()
export const drawable = (x) => x && (x.naturalWidth ?? x.width) > 0;
export const srcCover = { list: [A('ui/cover.webp')] };
/** 图片源：still/shot/card。images 可覆盖：{[诗影id]: url|dataURL|canvas|ImageBitmap, cover} */
export class Images {
  constructor(images = {}, cap = 4) { this.over = images || {}; this.cache = new Map(); this.miss = new Set(); this.cap = cap; }
  async get(k) { const id = k.id === 'shot' ? 's' + k.data?.length + (k.data || '').slice(-24) : k.id === 'card' ? 'c' + k.art : k.id; if (this.cache.has(id)) { const v = this.cache.get(id); this.cache.delete(id); this.cache.set(id, v); return v; } let v = await this.load(k); this.cache.set(id, v); while (this.cache.size > this.cap) { const [a, b] = this.cache.entries().next().value; this.cache.delete(a); if (b !== this.over[a] && typeof this.over[a] !== 'function') free(b); } return v; }
  async load(k) { const art = () => { const c = mk(900, 1260); try { drawCard(c.getContext('2d'), k.art || 'yunhai', 900, 1260); } catch (e) { const g = c.getContext('2d'); g.fillStyle = '#e4d9c2'; g.fillRect(0, 0, 900, 1260); } return c; };
    if (k.id === 'card') return art(); if (k.id === 'shot') return (k.data && await decode(k.data)) || art();
    const o = this.over[k.id]; if (o) { const v = typeof o === 'function' ? await o() : typeof o === 'string' ? await decode(o) : o; if (drawable(v)) return v; }
    if (k.id.startsWith('cg:')) return (await cgImg(k.id)) || null; /* 特写还没画好就不放，别拿山水顶 */
    if (k.id === 'cover') { for (const s of srcCover.list) { const v = await decode(s); if (v) return v; } return null; }
    if (!this.miss.has(k.id)) { const v = await decode(A(`stills/${k.id}.jpg`)); if (v) return v; this.miss.add(k.id); } return art(); }
  has(id) { return typeof this.over[id] === 'function' ? this.over[id]().then((v) => !!v, () => false) : ((this.known ||= {})[id] ||= cgImg(id).then((v) => { if (v) free(v); return !!v; })); }
  async sizeShots(ms) { for (const c of ms.chapters) { const no = []; await Promise.all(c.blocks.map(async (b) => { if (b.t === 'illus' && b.id.startsWith('cg:') && !(await this.has(b.id))) no.push(b); })); if (no.length) c.blocks = c.blocks.filter((b) => !no.includes(b)); } for (const c of ms.chapters) for (const b of c.blocks) if (b.t === 'illus' && !b.aspect) { const i = b.id === 'shot' ? await decode(b.data) : await this.get(b); b.aspect = i ? (i.naturalWidth || i.width) / (i.naturalHeight || i.height) : 1.6; } }
  clear() { for (const [k, v] of this.cache) if (v !== this.over[k] && typeof this.over[k] !== 'function') free(v); this.cache.clear(); }
}
const cover = (g, im, x, y, w, h, fy = .5) => { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = Math.max(w / iw, h / ih), sw = w / s, sh = h / s; g.drawImage(im, (iw - sw) / 2, (ih - sh) * fy, sw, sh, x, y, w, h); };
function dissolve(im, w, h, mode, fy) { const c = mk(w, h), g = c.getContext('2d'); cover(g, im, 0, 0, w, h, fy); const mw = 150, mh = Math.round(mw * h / w), m = mk(mw, mh), q = m.getContext('2d'), d = q.createImageData(mw, mh); for (let y = 0, i = 3; y < mh; y++) for (let x = 0; x < mw; x++, i += 4) { const v = mode === 'mist' ? y / mh : 1 - y / mh, n = noise(x / 26 + 3, y / 26) - .5, n2 = noise(x / 7, y / 7 + 40) - .5; d.data[i] = 255 * (mode === 'mist' ? ss(.0, .16, v) * ss(.04, .5, v + n * .4 + n2 * .07) : ss(.015, .2, v + n * .16 + n2 * .05)) * (mode === 'mist' ? .94 : 1); } q.putImageData(d, 0, 0); g.globalCompositeOperation = 'destination-in'; g.imageSmoothingQuality = 'high'; g.drawImage(m, 0, 0, w, h); free(m); return c; }

export const sealChars = (t) => { const a = [...String(t)].filter((c) => /[\u3400-\u9fff]/.test(c)); if (!a.length) return ['无', '名']; if (a.length > 4) return a.slice(0, 4); return a; };
function seal(g, o, color) { const a = sealChars(o.text), n = a.length, s = o.s, w = n === 2 || n === 3 ? s * .74 : s, h = n === 2 ? s * 1.34 : n === 3 ? s * 1.9 : s, x = o.x - w / 2, y = o.y - (n === 1 ? s / 2 : 0), r = rng(a.reduce((q, c) => q * 31 + c.charCodeAt(0) | 0, 7));
  g.save(); g.fillStyle = color; g.beginPath(); const j = s * .022, P = [], st = 7; const e = (x1, y1, x2, y2) => { for (let i = 0; i < st; i++) P.push([x1 + (x2 - x1) * i / st + (r() - .5) * j * 2, y1 + (y2 - y1) * i / st + (r() - .5) * j * 2]); }; e(x, y, x + w, y); e(x + w, y, x + w, y + h); e(x + w, y + h, x, y + h); e(x, y + h, x, y); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); g.fill();
  g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000'; g.textAlign = 'center'; g.textBaseline = 'middle'; const T = (c, cx, cy, fs) => { g.font = `${fs}px ${FONT.brush}`; g.fillText(c, cx, cy + fs * .03); if (s < 24) { g.lineWidth = fs * .018; g.strokeText(c, cx, cy + fs * .03); } };
  if (n === 1) T(a[0], o.x, o.y, s * .84); else if (n < 4) a.forEach((c, i) => T(c, o.x, y + h * (i + .5) / n, Math.min(w * .84, h / n * .92))); else [[1, 0], [1, 1], [0, 0], [0, 1]].forEach(([i, k], q) => T(a[q], x + w * (.27 + i * .46), y + h * (.27 + k * .46), s * .43));
  if (n > 1) for (let i = 0; i < 16; i++) { g.beginPath(); g.globalAlpha = .7; g.arc(x + r() * w, y + r() * h, s * (.004 + r() * .012), 0, 7); g.fill(); } g.restore(); }

export const inkColor = (o) => o.c || (o.o === 's' ? RED : o.o === 'y' ? SOFT : o.o === 'd' ? '#b9ab94' : o.o === 'b' ? SOFT : INK);
/** 只画墨。only=颜色时只画该色 */
export function drawInk(g, page, only, force) { for (const o of page.ops) { if (o.o === 'i') continue; const c = inkColor(o); if (only && c !== only) continue; const col = force || c; g.fillStyle = g.strokeStyle = col;
  if (o.o === 't') { g.font = `${o.s}px ${FONT[o.f]}`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; for (const q of o.g) { const pu = o.f === 'brush' && /[，、；：]/.test(q.s); if (pu) g.font = `${o.s}px ${FONT.kai}`; glyph(g, q, o); if (pu) g.font = `${o.s}px ${FONT[o.f]}`; } }
  else if (o.o === 'v') { g.font = `${o.s}px ${FONT[o.f]}`; g.textAlign = 'center'; g.textBaseline = 'middle'; [...o.str].forEach((ch, i) => { const y = o.y + o.s * (.5 + i * o.ls); if (/[，。、]/.test(ch)) g.fillText(ch, o.x + o.s * .55, y - o.s * .5); else if (/[（）《》“”…—]/.test(ch)) { g.save(); g.translate(o.x, y); g.rotate(Math.PI / 2); g.fillText(ch, 0, 0); g.restore(); } else g.fillText(ch, o.x, y); }); }
  else if (o.o === 'l') { g.lineWidth = o.w; g.beginPath(); g.moveTo(o.x1, o.y1); g.lineTo(o.x2, o.y2); g.stroke(); }
  else if (o.o === 'd') { for (let x = o.x1; x < o.x2; x += 4.6) { g.beginPath(); g.arc(x, o.y, .42, 0, 7); g.fill(); } }
  else if (o.o === 's') seal(g, o, col);
  else if (o.o === 'y') { const w = 3.4 * o.k; g.beginPath(); g.moveTo(o.x - w, o.y); g.lineTo(o.x + w, o.y); g.lineTo(o.x + w, o.y + w * 1.5); g.lineTo(o.x, o.y + w * .7); g.lineTo(o.x - w, o.y + w * 1.5); g.closePath(); g.fill(); }
  else if (o.o === 'b') { const k = o.k, w = 15 * k, h = 7.6 * k; g.lineWidth = .7 * k; g.strokeRect(o.x, o.y, w, h); g.fillRect(o.x + w + .6 * k, o.y + 2.2 * k, 1.3 * k, h - 4.4 * k); const q = (w - 2.4 * k) * o.v / 100; g.fillRect(o.x + 1.2 * k, o.y + 1.2 * k, Math.max(.5 * k, q), h - 2.4 * k); } } }
function glyph(g, q, o) { if (q.s === ' ') return; const x = o.x + q.x * o.s; if (q.k === 'o' || q.k === 'c') { // 半宽引号在全宽格内靠内侧
  const w = g.measureText(q.s).width / o.s; if (w < .8) { g.fillText(q.s, q.k === 'o' ? x + (1 - w - .04) * o.s : x + .04 * o.s, o.y); return; } } g.fillText(q.s, x, o.y); }

/** 底层：纸与图。imgs 需先 await */
export async function drawBase(g, page, F, sc, imgs) {
  g.imageSmoothingQuality = 'high'; if (page.kind === 'cover') { await drawCover(g, F, page.cover, imgs); return; }
  g.drawImage(paper(), 0, 0, F.W, F.H);
  for (const o of page.ops) if (o.o === 'i') { const im = await imgs.get(o.key); if (!drawable(im)) continue; g.save(); g.globalCompositeOperation = 'multiply'; if (o.mode === 'plate') { cover(g, im, o.x, o.y, o.w, o.h); g.globalCompositeOperation = 'source-over'; g.strokeStyle = 'rgba(60,44,24,.35)'; g.lineWidth = .5; g.strokeRect(o.x, o.y, o.w, o.h); } else { const c = dissolve(im, o.w * sc, o.h * sc, o.mode, o.mode === 'mist' ? .8 : .5); g.globalCompositeOperation = 'source-over'; g.drawImage(c, o.x, o.y, o.w, o.h); free(c); } g.restore(); }
}
export async function drawPage(g, page, F, sc, imgs) { g.save(); g.scale(sc, sc); await drawBase(g, page, F, sc, imgs); if (page.kind !== 'cover') inkOn(g, page, F); g.restore(); }
/** 直接画在成品页上：印章的阴文是镂空的，底下补一层纸色 */
export function inkOn(g, page, F) { drawInk(g, page); g.save(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#f4ecdb'; g.fillRect(0, 0, F.W, F.H); g.restore(); }

// ---- 封面：藏青布面、泥金山水、题签 ----
async function drawCover(g, F, c, imgs) {
  const { W, H } = F, k = Math.min(W / 420, H / 595), r = rng(12), im = await imgs.get({ id: 'cover' });
  if (drawable(im)) { cover(g, im, 0, 0, W, H); const v = g.createLinearGradient(0, 0, 0, H); v.addColorStop(0, 'rgba(20,16,12,.0)'); v.addColorStop(.7, 'rgba(20,16,12,0)'); v.addColorStop(1, 'rgba(20,16,12,.35)'); g.fillStyle = v; g.fillRect(0, 0, W, H); }
  else {
    const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#1b2a38'); bg.addColorStop(.55, '#223444'); bg.addColorStop(1, '#16212c'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    const mx = W * .60, my = H * .355, R = 74 * k; const gl = g.createRadialGradient(mx, my, R * .7, mx, my, R * 2.7); gl.addColorStop(0, 'rgba(214,190,134,.26)'); gl.addColorStop(1, 'rgba(214,190,134,0)'); g.fillStyle = gl; g.fillRect(0, 0, W, H); const md = g.createRadialGradient(mx - R * .3, my - R * .3, R * .1, mx, my, R); md.addColorStop(0, '#efe2bd'); md.addColorStop(1, '#d3b97f'); g.fillStyle = md; g.beginPath(); g.arc(mx, my, R, 0, 7); g.fill();
    g.save(); g.beginPath(); g.arc(mx, my, R, 0, 7); g.clip(); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(120,92,40,${.03 + r() * .06})`; const a = r() * 7, q = R * Math.sqrt(r()); g.beginPath(); g.ellipse(mx + Math.cos(a) * q, my + Math.sin(a) * q, (2 + r() * 13) * k, (1 + r() * 6) * k, r() * 3, 0, 7); g.fill(); } g.restore();
    // 银河
    for (let i = 0; i < 520; i++) { const t = r(), u = (r() + r() + r() - 1.5) * 50 * k, x = W * (.02 + t * .62) + u * .7, y = H * (.02 + (1 - t) * .5) + u; if (Math.hypot(x - mx, y - my) < R + 4) continue; g.fillStyle = `rgba(232,214,168,${.08 + r() * r() * .65})`; g.beginPath(); g.arc(x, y, (.25 + r() * r() * .95) * k, 0, 7); g.fill(); }
    const ridge = (base, amp, seed, fill, gold, f) => { g.beginPath(); g.moveTo(-2, H + 2); const P = []; for (let x = -2; x <= W + 2; x += 1.5) { const n = noise(x / W * f + seed, seed * 3.1), p = base - amp * Math.pow(n, 1.7) * 2.1; P.push([x, p]); g.lineTo(x, p); } g.lineTo(W + 2, H + 2); g.closePath(); g.fillStyle = fill; g.fill(); g.beginPath(); P.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.strokeStyle = gold; g.lineWidth = .75 * k; g.stroke();
      for (let i = 0; i < W * .55; i++) { const p = P[r() * P.length | 0], l = (6 + r() * 30) * k; g.strokeStyle = gold.replace(/[\d.]+\)$/, (.05 + r() * .16) + ')'); g.lineWidth = .4 * k; g.beginPath(); g.moveTo(p[0], p[1] + r() * 6); g.lineTo(p[0] + (r() - .5) * 7 * k, p[1] + l); g.stroke(); } };
    const mist = (y, h) => { const q = g.createLinearGradient(0, y - h, 0, y + h); q.addColorStop(0, 'rgba(178,176,150,0)'); q.addColorStop(.55, 'rgba(178,176,150,.17)'); q.addColorStop(1, 'rgba(178,176,150,0)'); g.fillStyle = q; g.fillRect(0, y - h, W, h * 2); };
    ridge(H * .74, H * .2, 4.3, '#25394a', 'rgba(201,170,108,.55)', 6); mist(H * .72, 46 * k); ridge(H * .84, H * .16, 9.1, '#1c2d3b', 'rgba(201,170,108,.62)', 5); mist(H * .83, 34 * k); ridge(H * .965, H * .115, 14.7, '#121c25', 'rgba(201,170,108,.7)', 4);
    // 崖上两人，对月
    const fx = W * .27, fy = H * .879; const man = (x, s, t) => { g.fillStyle = '#e3d3a6'; g.beginPath(); g.arc(x, fy - 11 * s, 1.9 * s, 0, 7); g.fill(); g.beginPath(); g.moveTo(x - 1.6 * s, fy - 9.4 * s); g.quadraticCurveTo(x - 5 * s, fy - 2 * s, x - 5.6 * s, fy + 1.4 * s); g.lineTo(x + 4.6 * s, fy + 1.4 * s); g.quadraticCurveTo(x + 3.4 * s, fy - 5 * s, x + 1.6 * s, fy - 9.4 * s); g.fill(); if (t) { g.fillRect(x - 1 * s, fy - 13.8 * s, 2 * s, 1.6 * s); } }; man(fx, 1.05 * k, 1); man(fx + 17 * k, 1.05 * k, 0);
    g.globalAlpha = .5; for (let y = 0; y < H; y += 1.6) { g.fillStyle = y % 3.2 < 1.6 ? 'rgba(255,255,255,.028)' : 'rgba(0,0,0,.05)'; g.fillRect(0, y, W, .8); } for (let x = 0; x < W; x += 1.6) { g.fillStyle = 'rgba(0,0,0,.045)'; g.fillRect(x, 0, .8, H); } g.globalAlpha = 1;
    // 线装
    const bx = W - 21 * k; g.strokeStyle = 'rgba(236,226,200,.78)'; g.lineWidth = 1.1 * k; g.beginPath(); g.moveTo(bx, 0); g.lineTo(bx, H); g.stroke(); for (let i = 0; i < 6; i++) { const y = H * (.045 + i * .182); g.beginPath(); g.moveTo(bx, y); g.lineTo(W, y); g.stroke(); } g.fillStyle = 'rgba(0,0,0,.18)'; g.fillRect(bx + .6 * k, 0, .8 * k, H);
  }
  // 题签
  const lw = 74 * k, lh = 292 * k, lx = 34 * k, ly = 38 * k; g.save(); g.shadowColor = 'rgba(0,0,0,.38)'; g.shadowBlur = 9 * k; g.shadowOffsetY = 2 * k; g.fillStyle = '#efe5cd'; g.fillRect(lx, ly, lw, lh); g.restore(); g.save(); g.beginPath(); g.rect(lx, ly, lw, lh); g.clip(); g.globalAlpha = .9; g.drawImage(paper(), lx, ly, W * .8, H * .8); g.restore(); g.strokeStyle = 'rgba(58,44,28,.62)'; g.lineWidth = .9 * k; g.strokeRect(lx + 4 * k, ly + 4 * k, lw - 8 * k, lh - 8 * k); g.lineWidth = .35 * k; g.strokeRect(lx + 6.2 * k, ly + 6.2 * k, lw - 12.4 * k, lh - 12.4 * k);
  g.fillStyle = INK; g.textAlign = 'center'; g.textBaseline = 'middle'; const n = [...c.title], fs = Math.min(44 * k, 210 * k / n.length); g.font = `${fs}px ${FONT.brush}`; n.forEach((ch, i) => g.fillText(ch, lx + lw * .60, ly + 33 * k + i * fs * 1.12)); const sb = [...c.sub], f2 = Math.min(9.6 * k, 190 * k / sb.length); g.font = `${f2}px ${FONT.kai}`; g.fillStyle = '#5d5144'; const h2 = sb.length * f2 * 1.24; sb.forEach((ch, i) => g.fillText(ch, lx + 15 * k, ly + lh - 19 * k - h2 + f2 * .6 + i * f2 * 1.24)); const sc = mk(200, 200), sg = sc.getContext('2d'); seal(sg, { text: c.title, x: 100, y: 0, s: 180 }, RED); g.drawImage(sc, lx + lw * .60 - 13 * k, ly + lh - 44 * k, 28 * k, 28 * k); free(sc);
  g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillStyle = 'rgba(232,217,178,.86)'; g.font = `${13 * k}px ${FONT.eni}`; g.fillText(c.en, 34 * k, H - 32 * k); g.font = `${7.6 * k}px ${FONT.kai}`; g.fillStyle = 'rgba(232,217,178,.62)'; g.fillText(c.series, 34 * k, H - 19 * k);
}
