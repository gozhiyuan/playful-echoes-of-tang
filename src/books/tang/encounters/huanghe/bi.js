// 题诗的那面墙。八行字画在一张画布上，贴到墙面；掉了哪几块、补成什么样，全看 flag：
//   hh_f0..5 这块掉了｜hh_p0..5 补回去了（存着歪了几度，0 也算补上，写成 'ok'）｜hh_bu 缺的两个字补成 bai/huang/kong
// 坐标：画布 1536×604，墙 6.0×2.36 米，朝西立着。看墙的人右手是南。第 i 行（0 起）第 j 个字的位置问 at(i, j)。
import * as THREE from 'three';
import * as N from '../../../../engine/nature.js';
export const CW = 1536, CH = 604, W = 6, H = 2.36, X = 1.42, Y0 = 5.2 + .52, N0 = 8;
export const SM = { bai: '白云', huang: '黄鹤' };
export const POEM = ['昔人已乘白云去', '此地空余黄鹤楼', '黄鹤一去不复返', '白云千载空悠悠', '晴川历历汉阳树', '春草萋萋鹦鹉洲', '日暮乡关何处是', '烟波江上使人愁'];
export const px = (i) => CW - 112 - (i + 1) * 152, py = (j) => 82 + j * 74;
export const zOf = (x) => (x / CW - .5) * W, yOf = (y) => Y0 + H - y / CH * H, at = (i, j) => ({ z: zOf(px(i)), y: yOf(py(j)) });
// 会掉的六块：哪几行、哪几个字，加一点不齐的边。互相不压
const R = [[6, 7, 2, 4], [3, 4, 4, 6], [1, 2, 4, 6], [4, 5, 0, 2], [5, 5, 4, 6], [2, 3, 0, 2]];
export const PIECES = R.map(([a, b, c, d], n) => { const r = N.mulberry(77 + n * 13), x0 = px(b) - 70, x1 = px(a) + 70, y0 = py(c) - 36, y1 = py(d) + 36, P = [], side = (ax, ay, bx, by, k) => { for (let i = 0; i < k; i++) { const t = i / k, j = i ? (r() - .5) * 26 : (r() - .5) * 10; P.push([ax + (bx - ax) * t + (ay === by ? (r() - .5) * 18 : j), ay + (by - ay) * t + (ay === by ? j : (r() - .5) * 18)]); } }; side(x0, y0, x1, y0, 5); side(x1, y0, x1, y1, 5); side(x1, y1, x0, y1, 5); side(x0, y1, x0, y0, 5); return { P, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2, row: a }; });
const HOLE = (() => { const r = N.mulberry(5), x = px(0), y0 = py(4) - 38, y1 = py(5) + 38, P = []; for (let i = 0; i < 18; i++) { const a = i / 18 * 6.283, c = Math.cos(a), s = Math.sin(a), k = .9 + r() * .22; P.push([x + Math.sign(c) * Math.abs(c) ** .6 * 62 * k, (y0 + y1) / 2 + Math.sign(s) * Math.abs(s) ** .6 * 74 * k]); } return P; })();
const path = (g, P) => { g.beginPath(); P.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); };
const canvas = () => { const c = document.createElement('canvas'); c.width = CW; c.height = CH; return c; };
/** 灰面：old 0 新 1 旧 */
function plaster(g, old) {
  const r = N.mulberry(old ? 760 : 735); g.fillStyle = old ? '#d8cfba' : '#f1ecdf'; g.fillRect(0, 0, CW, CH); for (let i = 0; i < (old ? 240 : 90); i++) { g.globalAlpha = .035 + r() * .05; g.fillStyle = r() < .5 ? '#fffaf0' : old ? '#a08f70' : '#cfc6b2'; g.beginPath(); g.ellipse(r() * CW, r() * CH, 30 + r() * 120, 6 + r() * 26, r() * 3, 0, 7); g.fill(); }
  if (old) { g.globalAlpha = .5; for (let i = 0; i < 16; i++) { let x = r() * CW, y = r() * CH, a = r() * 6.3; g.strokeStyle = '#7b6b52'; g.lineWidth = .8 + r() * 1.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (r() - .5) * 1.2; x += Math.cos(a) * 26; y += Math.sin(a) * 26; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = .13; g.fillStyle = '#6d6a55'; for (let i = 0; i < 9; i++) g.fillRect(r() * CW, 0, 3 + r() * 8, 60 + r() * 330); } g.globalAlpha = 1;
}
const glyph = (g, c, x, y, s, { col, font = 'EOT Kai', a = 1, rot = 0 }) => { g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha = a; g.fillStyle = col; g.font = `${s}px "${font}",KaiTi,STKaiti,serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(c, 0, 0); g.restore(); };
const mud = (g, P, seed) => { const r = N.mulberry(seed); g.save(); path(g, P); g.clip(); g.fillStyle = '#a98a5e'; g.fillRect(0, 0, CW, CH); const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y); for (let i = 0; i < (x1 - x0) * (y1 - y0) / 420; i++) { g.globalAlpha = .5; g.strokeStyle = ['#d5b783', '#7d6340', '#8f7349'][i % 3]; g.lineWidth = 1.5 + r() * 2; const x = x0 + r() * (x1 - x0), y = y0 + r() * (y1 - y0), a = r() * 3.14; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 16, y + Math.sin(a) * 16); g.stroke(); } g.globalAlpha = .55; g.strokeStyle = '#4f3b25'; g.lineWidth = 9; path(g, P); g.stroke(); g.restore(); };
/** 写到第 n 个字为止（一共 56 个字，n=57 连落款） */
export const letters = (g, n, old, skip) => { const r = N.mulberry(3), col = old ? '#3b342b' : '#1d1a18'; for (let i = 0; i < 8; i++) for (let j = 0; j < 7; j++) { const k = i * 7 + j, a = old ? .62 + r() * .26 : .96, q = (r() - .5) * .07, dx = (r() - .5) * 7, s = 66 + r() * 7; if (k >= n || (skip && !i && (j === 4 || j === 5))) continue; glyph(g, POEM[i][j], px(i) + dx, py(j), s, { col, a, rot: q }); } if (n > 56) { glyph(g, '崔', 58, py(5) + 4, 42, { col, a: old ? .6 : .95 }); glyph(g, '颢', 58, py(6) - 8, 42, { col, a: old ? .6 : .95 }); } };
export class Bi {
  constructor(w, game) {
    this.w = w; this.game = game; this.full = canvas(); this.cv = canvas(); this.young = canvas(); this.sig = ''; this.n = -1; const T = (c) => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.anisotropy = 4; return t; }; this.tex = T(this.cv); this.ftex = T(this.full); this.ytex = T(this.young);
    const geo = new THREE.PlaneGeometry(W, H).rotateY(-Math.PI / 2), mk = (map) => { const m = new THREE.Mesh(geo, w.paintMat({ map, line: 0, wash: .3 })); m.position.set(X - .012, Y0 + H / 2, 0); m.receiveShadow = true; return m; }; this.old = mk(this.tex); this.new = mk(this.ytex); this.old.name = this.new.name = 'bi'; this.pmat = w.paintMat({ map: this.ftex, line: 0, wash: .3, side: THREE.DoubleSide });
    this.frag = PIECES.map((p, i) => { const s = new THREE.Shape(p.P.map(([x, y]) => new THREE.Vector2((x - p.cx) / CW * W, -(y - p.cy) / CH * H))), g = new THREE.ShapeGeometry(s), q = g.attributes.position, uv = g.attributes.uv; for (let k = 0; k < q.count; k++) uv.setXY(k, (p.cx + q.getX(k) / W * CW) / CW, 1 - (p.cy - q.getY(k) / H * CH) / CH); g.rotateY(-Math.PI / 2); const G = new THREE.Group(), m = new THREE.Mesh(g, this.pmat), b = new THREE.Mesh(g, w.paintMat({ color: '#8d7350', line: 0, side: THREE.DoubleSide })); b.position.x = .016; b.scale.setScalar(1.015); m.castShadow = true; G.add(m, b); G.visible = false; G.userData = { i, t: -1 }; return G; });
    Promise.all([document.fonts?.load('40px "EOT Kai"', POEM.join('') + '崔颢'), document.fonts?.load('40px "EOT Brush"', '白云黄鹤')]).then(() => { this.sig = ''; this.n = -1; this.draw(); }).catch(() => {}); this.draw(); }
  f(k) { return this.game.state.flags[k]; }
  fallen() { return PIECES.map((_, i) => i).filter((i) => this.f('hh_f' + i)); }
  left() { return this.fallen().filter((i) => !this.f('hh_p' + i)); }
  draw() {
    const f = this.game.state.flags, bu = this.hold && f.hh_bu !== 'kong' ? null : f.hh_bu /* 定了写什么，等他真落了笔才有字 */, sig = PIECES.map((_, i) => [f['hh_f' + i] ? 1 : 0, f['hh_p' + i] ?? '']).join() + (bu || '') + (f.hh_mo ? 1 : 0); if (sig === this.sig) return; this.sig = sig; const g = this.full.getContext('2d'); plaster(g, 1); letters(g, 57, 1, true);
    if (bu || f.hh_mo) { g.save(); path(g, HOLE); g.clip(); g.fillStyle = '#f0ece1'; g.fillRect(0, 0, CW, CH); g.globalAlpha = .5; g.strokeStyle = '#cfc8b8'; g.lineWidth = 7; path(g, HOLE); g.stroke(); g.restore(); if (SM[bu]) [...SM[bu]].forEach((c, k) => glyph(g, c, px(0) + (k ? 3 : -3), py(4 + k), 62, { col: '#1a1716', font: 'EOT Brush', rot: k ? -.05 : .06 })); } else mud(g, HOLE, 9);
    const o = this.cv.getContext('2d'); o.drawImage(this.full, 0, 0); for (const i of this.fallen()) { const p = PIECES[i], k = f['hh_p' + i]; mud(o, p.P, 20 + i); if (k) { const a = (+k || 0) * Math.PI / 180; o.save(); o.translate(p.cx, p.cy); o.rotate(a); o.scale(.985, .985); o.translate(-p.cx, -p.cy); path(o, p.P); o.save(); o.clip(); o.drawImage(this.full, 0, 0); o.restore(); o.strokeStyle = '#efe9dc'; o.lineWidth = 6; o.globalAlpha = .85; o.stroke(); o.strokeStyle = '#6d5a3e'; o.lineWidth = 1.6; o.globalAlpha = .8; o.stroke(); o.restore(); } }
    this.tex.needsUpdate = this.ftex.needsUpdate = true; }
  /** 底下那层：崔颢写到第几个字 */
  write(n) { if (n === this.n) return; this.n = n; const g = this.young.getContext('2d'); plaster(g, 0); letters(g, n, 0); this.ytex.needsUpdate = true; }
}
