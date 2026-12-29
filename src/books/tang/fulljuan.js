// 尾声那一卷《手卷满了》：一章一幅，从右到左，按这一局的选择现拼。
// 每一幅是从我们自己的三维场景里拍下来的（tools/art/juan_shoot.cjs → public/assets/art/juan/），人物里没有玩家；
// 玩家单有几张透明底的样子，挖成留白（fill:false，绢底露出来），或者填上（fill:true，只有“留白”那个结局的最后）。
import { grab } from '../../engine/asset.js';

const H = 620, W = 734, STEP = 648, RIM = 46, HEAD = 250, TAIL = 330, SILK = '#d8c39a';
/** 每幅：什么时候有、用哪张、人站在哪儿（占幅宽/幅高的比例：脚底中点 x,y，身高 h，姿势，flip 朝另一边） */
const WANG = { wang_wall: { x: .7, y: .84, h: .2, p: 'stand' }, wang_table: { x: .637, y: .71, h: .23, p: 'sit' }, wang_bamboo: { x: .2, y: .95, h: .42, p: 'back' } }; // 石桌那幅，人坐的正是他让出来的那张席
export const SEG = [
  { id: 'fall', me: { x: .27, y: .9, h: .29, p: 'back' } },
  { id: 'lamp', me: { x: .62, y: .94, h: .38, p: 'look' } },
  { id: 'wang', art: (f) => f.silence === 'mediated' ? 'wang_wall' : f.ww_friend === 'friend' ? 'wang_table' : 'wang_bamboo', me: (a) => WANG[a] },
  { id: 'river', me: { x: .52, y: .98, h: .29, p: 'sit' } },
  { id: 'cellar', art: (f) => f.burned ? 'cellar_fire' : 'cellar_box', me: { x: .6, y: .9, h: .29, p: 'sit' } },
  { id: 'boat', me: { x: .425, y: .53, h: .16, p: 'sit' } },
  { id: 'tree', if: (f) => f.leave_tree === 'tree', me: { x: .62, y: .88, h: .36, p: 'look' } },
  { id: 'door', if: (f) => !!f.w8_in, me: { x: .76, y: .92, h: .42, p: 'stand' } },
  { id: 'rock', art: (f) => f.leave_cup7 === 'take' ? 'rock_ring' : 'rock_cup', me: { x: .7, y: .95, h: .42, p: 'back' } },
  { id: 'table', if: (f) => !!f.gongyue },
  { id: 'stay', if: (f) => f.final === 'stay' }, // 开春的泥路，两个人抬一口书箱：人已经在画里了，男女各拍一张
];
/** 这一局有哪几幅，从右到左 */
export const segs = (f = {}) => SEG.filter((s) => !s.if || s.if(f)).map((s) => { const art = s.art ? s.art(f) : s.id; return { id: s.id, art, me: typeof s.me === 'function' ? s.me(art) : s.me }; });

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
const rng = (a) => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const ss = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
const L = (() => { const r = rng(77), a = new Float32Array(4096); for (let i = 0; i < 4096; i++) a[i] = r(); return a; })();
const nz = (x, y) => { const i = Math.floor(x), j = Math.floor(y), u = ss(0, 1, x - i), v = ss(0, 1, y - j), g = (p, q) => L[(q & 63) * 64 + (p & 63)]; return (g(i, j) * (1 - u) + g(i + 1, j) * u) * (1 - v) + (g(i, j + 1) * (1 - u) + g(i + 1, j + 1) * u) * v; };
const fb = (x, y) => nz(x, y) * .55 + nz(x * 2.1 + 9, y * 2.1) * .29 + nz(x * 4.3, y * 4.3 + 5) * .16;
const pic = (id) => grab(`art/juan/${id}.webp`).then((r) => r.headers.get('content-type')?.includes('html') ? null : r.blob()).then((b) => b && new Promise((res) => { const u = URL.createObjectURL(b), i = new Image(); i.onload = () => { URL.revokeObjectURL(u); res(i); }; i.onerror = () => { URL.revokeObjectURL(u); res(null); }; i.src = u; })).catch(() => null);

/** 云雾边：左右各化开一段，上下也透一点绢底，边沿是横着走的云，不是直线 */
function fog(i, first, last) {
  const w = 184, h = 156, c = mk(w, h), g = c.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0, k = 3; y < h; y++) for (let x = 0; x < w; x++, k += 4) { const u = x / w, v = y / h, n = fb(x / 34 + i * 7, y / 9 + i * 3), a = ss(0, .13, u - (n - .5) * .24 + .012), b = ss(0, .13, 1 - u - (n - .5) * .24 + .012), t = ss(0, .1, v - (n - .5) * .1 + .02), m = ss(0, .07, 1 - v - (n - .5) * .09 + .02); d.data[k] = 255 * a * b * t * m * ss(0, .07, u) * ss(0, .07, 1 - u); }
  g.putImageData(d, 0, 0); return c;
}
/** 绢：一根一根的经纬、旧色、折过的竖痕 */
function silk(w, h, r) {
  const s = mk(256, 256), g = s.getContext('2d'), d = g.createImageData(256, 256); for (let y = 0, i = 0; y < 256; y++) for (let x = 0; x < 256; x++, i += 4) { const k = (x % 2 ? 2 : -2) + (y % 3 ? 1 : -3) + (L[(y * 7 + x * 13) & 4095] - .5) * 9; d.data[i] = 216 + k; d.data[i + 1] = 195 + k; d.data[i + 2] = 154 + k; d.data[i + 3] = 255; } g.putImageData(d, 0, 0);
  const c = mk(w, h), x = c.getContext('2d'); x.fillStyle = SILK; x.fillRect(0, 0, w, h); x.fillStyle = x.createPattern(s, 'repeat'); x.fillRect(0, 0, w, h);
  const q = mk(w / 16, h / 16), y = q.getContext('2d'), e = y.createImageData(q.width, q.height); for (let j = 0, i = 0; j < q.height; j++) for (let k = 0; k < q.width; k++, i += 4) { const n = fb(k / 11, j / 7); e.data[i] = 92; e.data[i + 1] = 62; e.data[i + 2] = 28; e.data[i + 3] = 46 * ss(.45, .85, n) + 26 * (1 - ss(0, 9, Math.min(j, q.height - j))); } y.putImageData(e, 0, 0); x.imageSmoothingQuality = 'high'; x.drawImage(q, 0, 0, w, h);
  for (let i = 0; i < w / 150; i++) { const k = r() * w; x.fillStyle = `rgba(80,52,24,${.05 + r() * .09})`; x.fillRect(k, 0, 1 + r() * 1.6, h); x.fillStyle = 'rgba(255,244,214,.12)'; x.fillRect(k + 2, 0, 1.2, h); } return c;
}
/** 颜料旧了：夜里那几幅提亮，颜色退掉三成，黑的地方透出底子来 */
function aged(g, w, h, e0) {
  const d = g.getImageData(0, 0, w, h), p = d.data; let m = 0, n = 0; for (let i = 0; i < p.length; i += 404) { m += p[i] * .3 + p[i + 1] * .59 + p[i + 2] * .11; n++; } m = Math.min(.98, Math.max(.06, m / n / 255));
  const e = e0 || Math.min(1.05, Math.max(.46, Math.log(.6) / Math.log(m))), T = new Uint8ClampedArray(256); for (let i = 0; i < 256; i++) T[i] = 255 * (1 - (1 - (i / 255) ** e) * .88);
  for (let i = 0; i < p.length; i += 4) { const r = T[p[i]], q = T[p[i + 1]], b = T[p[i + 2]], l = r * .3 + q * .59 + b * .11; p[i] = l + (r - l) * .74 + 3; p[i + 1] = l + (q - l) * .74; p[i + 2] = l + (b - l) * .7 - 2; } g.putImageData(d, 0, 0);
}
/** 人形：tone 'void' 只要形状（白，绢底就从这儿露出来） */
function shape(im, w, h, col, whole) { const c = mk(w, h), g = c.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, w, h);
  if (!whole) return c; // 胳膊弯里的小洞也算在人身上：从四边往里漫，漫不到的都填上
  const W0 = c.width, H0 = c.height, d = g.getImageData(0, 0, W0, H0), p = d.data, out = new Uint8Array(W0 * H0), q = []; for (let x = 0; x < W0; x++) q.push(x, x + (H0 - 1) * W0); for (let y = 0; y < H0; y++) q.push(y * W0, y * W0 + W0 - 1); while (q.length) { const i = q.pop(); if (i < 0 || i >= out.length || out[i] || p[i * 4 + 3] > 128) continue; out[i] = 1; const x = i % W0; if (x) q.push(i - 1); if (x < W0 - 1) q.push(i + 1); q.push(i - W0, i + W0); }
  for (let i = 0; i < out.length; i++) if (!out[i]) p[i * 4] = p[i * 4 + 1] = p[i * 4 + 2] = p[i * 4 + 3] = 255; g.putImageData(d, 0, 0); return c; }

/**
 * 拼一卷。o = { flags, body:'f'|'m', fill:bool, max:贴图最宽 }
 * 返回 { canvas, stops:{幅名:{x,y,mx,my}}, order }；x 是占全卷宽的比例，mx,my 是那一处人形的位置
 */
export async function composeFull({ flags = {}, body = 'f', fill = false, max = 8192 } = {}) {
  const list = segs(flags), poses = [...new Set(list.map((s) => s.me?.p).filter(Boolean))], [ims, mes] = await Promise.all([Promise.all(list.map((s) => pic(s.id === 'stay' ? 'stay_' + body : s.art))), Promise.all(poses.map((p) => pic(`me_${body}_${p}`)))]); if (ims.every((x) => !x)) return null;
  const me = Object.fromEntries(poses.map((p, i) => [p, mes[i]])), n = list.length, w = TAIL + STEP * (n - 1) + W + HEAD, h = H + RIM * 2, r = rng(37), k = Math.min(1, max / w), c = mk(w * k, h * k), x = c.getContext('2d'); x.scale(k, k); x.imageSmoothingQuality = 'high'; x.drawImage(silk(w, H, r), 0, RIM);
  const ink = mk(w * k, H * k), y0 = ink.getContext('2d'); y0.scale(k, k); y0.imageSmoothingQuality = 'high'; // 颜料先画在一层上，再整层压到绢上：两幅交接的地方不会叠黑
  const stops = {};
  list.forEach((s, i) => {
    const X = w - HEAD - W - i * STEP, im = ims[i]; stops[s.id] = { x: (X + W / 2) / w, y: .5 }; if (!im) return; const t = mk(W, H), g = t.getContext('2d'); g.imageSmoothingQuality = 'high'; { const z = Math.max(W / im.naturalWidth, H / im.naturalHeight); g.drawImage(im, (W - im.naturalWidth * z) / 2, (H - im.naturalHeight * z) / 2, im.naturalWidth * z, im.naturalHeight * z); aged(g, W, H); }
    const p = s.me, a = p && me[p.p]; if (a) { const mh = p.h * H, mw = mh * a.naturalWidth / a.naturalHeight, px = p.x * W - mw / 2, py = p.y * H - mh, put = (q, dx = 0, dy = 0) => { g.save(); if (p.flip) { g.translate(px * 2 + mw, 0); g.scale(-1, 1); } g.drawImage(q, px + dx, py + dy, mw, mh); g.restore(); }; stops[s.id].mx = (X + p.x * W) / w; stops[s.id].my = (RIM + p.y * H - mh * .55) / h;
      const v = shape(a, mw, mh, '#fff', !fill); if (!fill) { const e = shape(a, mw, mh, 'rgba(96,66,38,.5)'); for (const [dx, dy] of [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]]) put(e, dx, dy); /* 一圈水痕，像颜料到这儿停住 */ put(v); put(v); } else { const n = mk(mw, mh), q = n.getContext('2d'); q.drawImage(a, 0, 0, n.width, n.height); aged(q, n.width, n.height, .74); /* 比旁边新一点：这一笔是后来才添的 */ put(v); put(n); } }
    g.globalCompositeOperation = 'destination-in'; g.drawImage(fog(i, i === 0, i === n - 1), 0, 0, W, H); y0.drawImage(t, X, 0); t.width = 0;
  });
  x.globalCompositeOperation = 'multiply'; x.drawImage(ink, 0, RIM, w, H); x.globalCompositeOperation = 'source-over'; ink.width = 0;
  // 裱边：上下两条旧绫，靠画一道细线
  for (const y of [0, H + RIM]) { x.fillStyle = '#6d6a55'; x.fillRect(0, y, w, RIM); x.save(); x.beginPath(); x.rect(0, y, w, RIM); x.clip(); x.strokeStyle = 'rgba(214,198,156,.2)'; x.lineWidth = 1.4; for (let i = 0; i < w / 46 + 1; i++) for (const q of [0, 1]) { const cx = i * 46 + q * 23, cy = y + (q ? RIM : 0) + (q ? -4 : 4); for (const R of [9, 14, 19]) { x.beginPath(); x.arc(cx, cy, R, 0, 7); x.stroke(); } } x.restore(); }
  x.fillStyle = '#4a3a26'; x.fillRect(0, RIM - 3, w, 3); x.fillRect(0, H + RIM, w, 3); x.fillStyle = 'rgba(40,26,12,.16)'; x.fillRect(0, RIM, w, 7);
  // 卷尾压一方小印
  { const X = 236, Y = RIM + H * .7; x.fillStyle = 'rgba(166,48,34,.82)'; x.fillRect(X, Y, 46, 46); x.fillStyle = '#e6d3aa'; x.font = "34px 'EOT Kai',serif"; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('满', X + 23, Y + 25); }
  // 两头：右边是引首和天杆，左边是木轴
  const rod = (X, R, dir) => { const g = x.createLinearGradient(X - R, 0, X + R, 0); [[0, '#2c1a10'], [.28, '#8a5a34'], [.45, '#b98452'], [.7, '#5e3a20'], [1, '#22130b']].forEach(([a, b]) => g.addColorStop(a, b)); x.fillStyle = g; x.fillRect(X - R, 0, R * 2, h); const s = x.createLinearGradient(X + dir * R, 0, X + dir * (R + 40), 0); s.addColorStop(0, 'rgba(30,18,8,.5)'); s.addColorStop(1, 'rgba(30,18,8,0)'); x.fillStyle = s; x.fillRect(dir > 0 ? X + R : X - R - 40, 0, 40, h); };
  x.fillStyle = '#58604f'; x.fillRect(w - 96, 0, 96, h); rod(w - 14, 14, -1); rod(34, 34, 1);
  return { canvas: c, stops, order: list.map((s) => s.id) };
}
/** 折起来看：横着排不下的地方（小说的插图页）把一卷裁成几段，从上往下、每段从右往左 */
export function fold(J, rows = 3, w = 1500) {
  const c0 = J.canvas, n = rows, part = c0.width / n + c0.height * .12, h = w * c0.height / part, gap = h * .09, c = mk(w, (h + gap) * n + gap), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.fillStyle = '#efe6d2'; g.fillRect(0, 0, c.width, c.height);
  for (let i = 0; i < n; i++) { const sx = Math.max(0, Math.min(c0.width - part, c0.width - part - i * (c0.width - part) / Math.max(1, n - 1))); g.drawImage(c0, sx, 0, part, c0.height, 0, gap + i * (h + gap), w, h); } return c;
}
/** 小说里的那张插图：读的是同一局 */
let last = null; export async function novelArt(s) { const f = s.flags || {}, key = JSON.stringify([segs(f).map((q) => q.art), s.player?.body, f.final]); if (last?.key !== key) { const J = await composeFull({ flags: f, body: s.player?.body === 'm' ? 'm' : 'f', fill: f.final === 'stay', max: 6200 }); last = J && { key, c: fold(J) }; } return last?.c || null; }
