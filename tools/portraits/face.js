// 头面部：三分之四侧（朝画面左）。局部坐标：双眼连线 y=0，面中线约 x=-34，下颌约 y=122，发际约 y=-90
const INK = '#2b2220', SK_LINE = '#7a4433';
const EXPR = {
  normal: { },
  smile: { eye: { open: .84, low: .72 }, brow: { in: -2, mid: -2, out: 2 }, mouth: { c: -8.5, w: 1.3 }, blush: 1.35, tilt: .03 },
  laugh: { eye: { closed: 1 }, brow: { in: -3, mid: -9, out: -2 }, mouth: { open: .8, c: -7, w: 1.2 }, blush: 1.5, tilt: .06 },
  sad: { eye: { open: .55, gy: 1, droop: 4 }, brow: { in: -10, mid: -3, out: 7 }, mouth: { c: 5.5, w: .88 }, blush: .8, tilt: -.07 },
  surprise: { eye: { open: 1.32, iris: .86 }, brow: { in: -9, mid: -13, out: -8 }, mouth: { open: .42, c: 2, w: .72 }, blush: .9 },
  drunk: { eye: { open: .46, low: .5, gy: .2, droop: 1.5 }, brow: { in: -4, mid: -7, out: 3 }, mouth: { open: .22, c: -5, w: 1.08 }, blush: 3, tilt: .13 },
  serious: { eye: { open: .84, low: .25 }, brow: { in: 9, mid: 5, out: -3 }, mouth: { c: 1.5, w: .92 }, blush: .7, tilt: -.02 },
};
const FACE = { skin: '#f4dfc9', shade: '#cf8d70', lip: '#b8493c', blush: '#d9634a', browc: INK, line: SK_LINE, plump: 0, jaw: 0, chin: 0, eyeS: 1, noseS: 1, wing: 1, irisS: 1, age: 0, browW: 1, browLen: 1, browArch: 0, lash: 0, lipFull: 1, white: .5, iris: '#3a2418', eyeY: 0, hollow: 0, browThin: 0 };
function faceContour(F, m) { const p = F.plump, j = F.jaw, c = F.chin + (m.open || 0) * 17, h = F.hollow; return [[-48, -104], [-66, -72], [-73 - p * .3, -36], [-68.5 - p * .4, -9], [-73 - p, 18], [-70 - p * 1.4 + h * .8, 48], [-61 - p * 1.3 + h, 77 + c * .4], [-47 - p * .5, 102 + c * .9], [-29, 119 + c], [-9, 122 + c], [18, 113 + c * .9 + j * .3], [49 + p * .6 + j, 90 + c * .6 + j * .5], [75 + p * .9 + j, 54], [90 + p * .4, 14]]; }
function drawEye(g, F, e, far) { // 局部：内眦 -25，外眦 +25
  const o = e.open ?? 1, low = e.low ?? 0, dr = e.droop ?? 0, L = F.line;
  if (e.closed) { const up = [[-25, 5], [-14, -4], [1, -8.5], [15, -5], [27, 4], [32, 3]]; g.fen(up, { side: -1, w: 9, c: F.shade, a: .35 }); g.ink(up, { w: 4.4, c: INK, t: u => .3 + .75 * Math.sin(Math.PI * Math.min(1, u * .82 + .1)) }); g.ink([[-17, 9], [0, 5.5], [17, 10]], { w: 1.2, c: L, a: .55 }); g.ink([[-20, -8], [-4, -17], [16, -14], [27, -5]], { w: 1.2, c: L, a: .55 }); return; }
  const up = [[-25, 5.5], [-20, 1 - 1 * o], [-8, -4 - 6.4 * o + dr * .3], [6, -3.5 - 7 * o + dr * .6], [18, -2 - 3.4 * o + dr], [27, -1.5 + dr]], lo = [[27, -1.5 + dr], [17, 5.4 - low * 4], [4, 8.6 - low * 6], [-10, 8 - low * 4], [-25, 5.5]];
  const cu = openCurve(up, 1), cl = openCurve(lo, 1), shp = { raw: cu.concat(cl) };
  g.wash(shp, { c: '#fbf5ea', edge: .25, ew: 5, ec: '#a98a86', blot: 0, grain: 0 });
  g.clip(shp, () => { const gx = (e.gx ?? -.25) * 9, gy = (e.gy ?? 0) * 4 - 1.2, r = 9.4 * (e.iris ?? 1) * F.irisS; g.dot(gx, gy, r + .8, INK, .95); g.dot(gx, gy, r - .8, F.iris, 1); g.glow(gx + 1, gy + 4.5, r * .8, '#b0713c', .85, 1, .8); g.dot(gx, gy, r * .5, '#120b09', 1); g.fen(up, { side: 1, w: 9, c: '#3b2220', a: .65 }); g.dot(gx - 3.4, gy - 3.6, 2.5, '#ffffff', .97); g.dot(gx + 3.6, gy + 3, 1.2, '#fff4e0', .6); g.dot(-24, 5.5, 3.4, '#d98a78', .7); });
  g.ink(lo, { w: 1.5, c: L, a: .75, t: u => .45 + .7 * (1 - u) ** 2 });
  const lid = [[-27, 8], ...up.slice(0, 5), [27, -2.2 + dr], [27 + 8 * F.wing, -1.5 - 4 * F.wing + dr * 1.3]]; g.ink(lid, { w: 3.9 + 1.3 * F.wing, c: INK, a: 1, t: u => .16 + .84 * Math.sin(Math.PI * Math.pow(u, 1.25)) ** .8, j: .05 });
  if (F.lash) for (const [x, y, a, b] of [[21, -4, 8, -8], [27, -3, 9, -5], [14, -7.5, 5, -7]]) g.ink([[x, y + dr], [x + a * .6, y + b * .4 + dr], [x + a, y + b + dr]], { w: 1.8, style: 'hair', c: INK });
  g.ink([[-19, -3 - 5 * o], [-6, -9 - 8 * o], [10, -9 - 7.5 * o + dr * .6], [25, -7 - 2.5 * o + dr]], { w: 1.3, c: L, a: .7 });
  if (F.age) { g.ink([[-20, 11], [-5, 15.5], [12, 13]], { w: 1.2, c: L, a: .35 * F.age }); g.ink([[-14, 17], [0, 20.5], [15, 16]], { w: 1.1, c: L, a: .25 * F.age }); if (!far) for (const y of [[-3, -9], [2, 2], [6, 12]]) g.ink([[33, y[0]], [41, y[0] + (y[1] - y[0]) * .5], [50, y[1]]], { w: 1.2, c: L, a: .4 * F.age, style: 'nail' }); }
}
function brow(g, F, b, far) { // 局部同眼。细毛笔触
  const i = b.in ?? 0, m = b.mid ?? 0, o = b.out ?? 0, W = F.browW, ar = F.browArch, L = F.browLen; const top = [[-27, -26 + i], [-8, -35 + m - ar], [14, -37 + m - ar], [34 * L, -27 + o]], bot = [[-26, -26 + i + 6 * W], [-8, -35 + m - ar + 7.5 * W], [14, -37 + m - ar + 6 * W], [34 * L, -26 + o]];
  const c = F.browc; if (F.browThin) { g.ink([[-26, -27 + i], [-6, -36 + m - ar], [14, -36 + m - ar], [32 * L, -26 + o]], { w: F.browThin, c, a: .85, t: u => .35 + .75 * Math.sin(Math.PI * Math.min(1, u * .9 + .08)) }); return; }
  g.x.save(); g.x.globalAlpha = .62; const A = openCurve(top, 2), B = openCurve(bot, 2).reverse(); g.x.fillStyle = rgba(c, .55); g.x.filter = `blur(${1.1 * g.S * g.sw}px)`; g.x.fill(g.poly(A.concat(B))); g.x.restore();
  const a1 = openCurve(top, 1), b1 = openCurve(bot, 1), n = 46; for (let k = 0; k < n; k++) { const u = (k + g.R() * .8) / n * .92, v = g.R(), at = (c, u) => c[Math.min(c.length - 1, Math.floor(u * (c.length - 1)))]; const P = lerp, p = at(a1, u), q = at(b1, u), r = at(a1, Math.min(1, u + .16)), s = at(b1, Math.min(1, u + .16)); const v2 = lerp(v, .3, .5); g.ink([[P(p[0], q[0], v), P(p[1], q[1], v)], [P(r[0], s[0], (v + v2) / 2) - 1, P(r[1], s[1], (v + v2) / 2)], [P(r[0], s[0], v2) + 2, P(r[1], s[1], v2)]], { w: 1.5, c, a: .7, style: 'hair' }); }
}
function drawMouth(g, F, m) { const c = m.c ?? 0, w = m.w ?? 1, op = m.open ?? 0, cx = -35, X = x => cx + (x - cx) * w * (x < cx && w > 1 ? .86 : 1), L = '#6b2b25', f = F.lipFull * (c < -5 ? .85 : 1); const lc = [X(-56), 84 + c], rc = [X(-10), 85 + c * 1.15];
  if (op > 0) { const d = op * 25, top = [lc, [X(-45), 81 + c * .3], [-37, 82.5 + c * .1], [X(-26), 81 + c * .3], rc], bot = [rc, [X(-20), 86 + d * .72], [-34, 87 + d], [X(-48), 86 + d * .7], lc]; const shp = { raw: openCurve(top, 1).concat(openCurve(bot, 1)) };
    g.wash([[lc[0], lc[1]], [X(-47), 90 + d * .8], [-34, 92 + d * 1.05], [X(-20), 90 + d * .8], [rc[0], rc[1]], [-34, 84]], { c: F.lip, a: .62 * f, edge: .2, ew: 4, blot: 0, grain: .1 });
    g.wash(shp, { c: op < .3 ? '#8a3a34' : '#5a1f1e', edge: .4, ew: 6, ec: '#230a0c', blot: 0, grain: 0 }); g.clip(shp, () => { g.glow(-32, 90 + d, 15, '#c9584c', .9, 1.2, .6); if (op > .12) g.wash([[X(-52), 78], [X(-12), 78], [X(-14), 84.5 + op * 5 + c * .4], [-35, 86.5 + op * 5], [X(-50), 84 + op * 5 + c * .4]], { c: '#fbf4e8', edge: .2, blot: 0, grain: 0 }); });
    g.wash([lc, [X(-46), 75.5 + c * .3], [-39, 77.5], [X(-31), 75 + c * .3], rc, [X(-26), 81 + c * .3], [-37, 82.5], [X(-45), 81 + c * .3]], { c: F.lip, a: .7 * f, edge: .2, ew: 4, blot: 0, grain: .1 });
    g.ink(top, { w: 2.4, c: L, style: 'lan' }); g.ink(bot, { w: 1.7, c: L, a: .8 }); g.ink([[-46, 95 + d * 1.05], [-34, 98.5 + d * 1.05], [-22, 95 + d]], { w: 1.2, c: F.line, a: .5 }); }
  else { const mid = c < -5 ? [lc, [X(-47), 84 + c * .12], [-37, 85.5], [X(-26), 84.3 + c * .12], rc] : [lc, [X(-46), 81.5 + c * .25], [-38, 84], [X(-28), 81.8 + c * .25], rc];
    g.wash([lc, [X(-47), 76.5 + c * .2], [-39.5, 78.5], [X(-32), 76 + c * .2], rc, [X(-28), 82], [-38, 84.4], [X(-46), 82]], { c: F.lip, a: .72 * f, edge: .25, ew: 4, blot: 0, grain: .08 });
    g.wash([[X(-51), 84.5 + c * .5], [-38, 84.4], [X(-18), 84.8 + c * .6], [X(-25), 91 - (c < -5 ? 1 : 0)], [-35, c < -5 ? 92 : 94], [X(-45), 91 - (c < -5 ? 1 : 0)]], { c: mix(F.lip, '#e58a72', .35), a: .72 * f, edge: .25, ew: 5, blot: 0, grain: .08 }); g.glow(-37, 89, 6, '#ffe3d2', .45, 1.3, .6);
    g.ink(mid, { w: 2.6, c: L, t: u => .45 + .6 * Math.abs(Math.sin(u * Math.PI * 2)) * .8 + (u < .07 || u > .93 ? .25 : 0), a: .95 }); g.ink([[-44, 99], [-35, 101.5], [-25, 99]], { w: 1.2, c: F.line, a: .45 }); }
  if (c < -2) { g.ink([[lc[0] - 4, lc[1] - 5], [lc[0] - 5, lc[1]], [lc[0] - 2, lc[1] + 4]], { w: 1.2, c: F.line, a: .5 }); g.ink([[rc[0] + 4, rc[1] - 6], [rc[0] + 6.5, rc[1]], [rc[0] + 3, rc[1] + 6]], { w: 1.4, c: F.line, a: .6 }); }
}
// 画脸（不含发须）。返回合并后的表情
function drawFace(g, Fo, exName, over = {}) { const F = { mouthY: 0, noseY: 0, ...FACE, ...Fo }, E0 = EXPR[exName] || {}, E = { ...E0 }; for (const k in over) E[k] = typeof over[k] === 'object' ? { ...(E0[k] || {}), ...over[k] } : over[k];
  const e = E.eye || {}, b = E.brow || {}, m = E.mouth || {}, sk = F.skin, sh = F.shade, bl = (E.blush ?? 1), L = F.line, h = F.hollow, p = F.plump;
  const con = faceContour(F, m), shp = [...con, [92, -50], [70, -110], [10, -128]];
  // 耳
  const ear = [[84, -4], [95, -15], [109, -9], [112, 10], [104, 30], [97, 46 + F.age * 5], [87, 45], [83, 26]]; g.wash(ear, { c: mix(sk, sh, .14), edge: .3, ec: sh, blot: 0, grain: .05, grad: [{ p: [92, 14], r: 22, c: sh, a: .5 }] }); g.ink([[86, -4], [96, -15], [109, -9], [112, 10], [104, 30], [97, 46 + F.age * 5], [88, 45]], { w: 2, c: L, style: 'tie' }); g.ink([[89, 0], [98, -8], [105, 0], [103, 14], [96, 27]], { w: 1.4, c: L, a: .8 }); g.ink([[90, 11], [96, 15], [92, 25], [89, 30]], { w: 1.4, c: L, a: .7 });
  const path = g.wash(shp, { c: sk, edge: .22, ew: 14, ec: sh, blot: .05, grain: .05, grad: [{ p: [-38, -58], r: 48, c: '#fffaf0', a: F.white }, { p: [-28, 108], r: 26, c: '#fffaf0', a: F.white * .9 }, { p: [62, 96], r: 56, c: sh, a: .34 }] });
  g.clip(path, () => {
    // 眼窝、腮红、鼻侧
    g.glow(20, -12, 36, sh, .30, 1.25, .6); g.glow(-58, -12, 20, sh, .3, 1, .8); g.glow(28, -20, 20, F.blush, .06 + .1 * F.wing, 1.4, .6);
    g.glow(36, 32, 46, F.blush, .2 * bl, 1.2, .72); g.glow(-66, 38, 22, F.blush, .26 * bl, .8, 1.1); if (bl > 2) { g.glow(-44, 44, 17, F.blush, .3, 1.1, .8); g.glow(96, 12, 24, F.blush, .4); g.glow(4, 34, 34, F.blush, .28, 1.4, .6); }
    g.glow(-22, 24, 20, sh, .2, .6, 1.5); g.glow(-34, 64, 14, sh, .24, 1.3, .5); g.glow(-32, 103, 12, sh, .26, 1.4, .45); g.glow(-41, 30, 13, '#fffdf6', .8, .55, 1.7); 
    if (h) { g.glow(26, 62, 34, sh, .06 * h, .7, 1.2); g.glow(-60, 62, 16, sh, .05 * h); }
  });
  // 轮廓
  g.ink(con.slice(1), { w: 2.7, c: L, t: u => .55 + .5 * Math.sin(u * Math.PI * 3.2 + .6) ** 2 * (1 - u * .35), j: .08 });
  // 眼
  const ey = F.eyeY, S = F.eyeS; g.with({ x: 19, y: ey, s: S, r: .02 }, () => { drawEye(g, F, e, false); brow(g, F, b, false); });
  const e2 = { ...e, gx: -(e.gx ?? -.25) * .85 }; g.with({ x: -54, y: ey - .5, sx: -.66, s: S, r: -.02 }, () => { drawEye(g, F, e2, true); brow(g, F, { ...b }, true); });
  // 鼻
  g.with({ x: -34, y: 30 + F.noseY, s: F.noseS }, () => { g.ink([[-1, -40], [-4, -24], [-8, -6], [-13, 10], [-17, 17], [-16.5, 23.5], [-9, 27]], { w: 2, c: L, t: u => .22 + .8 * smooth(.25, .8, u) }); g.ink([[-9, 27], [-4, 28.5], [1, 26]], { w: 1.8, c: L, a: .8 }); g.ink([[4, 27.5], [12, 28], [16.5, 21], [13.5, 13]], { w: 1.9, c: L, a: .9 }); g.ink([[-1, 27], [4, 25.2], [8.5, 27]], { w: 2.6, c: '#5a2a22', a: .75 }); g.glow(-12, 17, 7, '#fffdf6', .75); });
  g.ink([[-41, 64], [-40, 71]], { w: 1.2, c: L, a: .3 }); g.ink([[-34, 64], [-34, 71]], { w: 1.2, c: L, a: .3 });
  g.with({ y: F.mouthY }, () => drawMouth(g, F, m));
  // 纹
  const A = F.age; if (A) { g.ink([[-15, 58], [-3, 72], [1, 92]], { w: 1.8, c: L, a: .6 * A, style: 'lan' }); g.ink([[-57, 62], [-64, 74], [-63, 88]], { w: 1.4, c: L, a: .45 * A }); g.ink([[-60, -58], [-34, -61], [10, -60], [36, -55]], { w: 1.4, c: L, a: .45 * A }); g.ink([[-54, -70], [-26, -74], [18, -71]], { w: 1.3, c: L, a: .38 * A }); if (A > .8) { g.ink([[40, 50], [44, 66], [38, 82]], { w: 1.3, c: L, a: .4 }); g.ink([[-28, -24], [-30, -32]], { w: 1.4, c: L, a: .5 }); } }
  if (exName === 'serious' || exName === 'sad') { g.ink([[-31, -24], [-33, -34]], { w: 1.5, c: L, a: .5 }); g.ink([[-24, -25], [-23, -33]], { w: 1.4, c: L, a: .4 }); }
  return { F, E, m };
}
// 须：每撮 {a:[导线], b:[导线], n}
function beard(g, tufts, o = {}) { for (const t of tufts) g.strands(t.a, t.b, t.n || 20, { w: 1.7, c: INK, jit: 7, len: [.6, 1], ...o, ...t, a: t.al || .9 }); }
// 发丝：根曲线→梢曲线
function comb(g, root, end, n, o = {}) { const { bow = 10, w = 1.2, c = '#0f0c0f', a = .55, cs = null } = o; const A = openCurve(root, 3), B = openCurve(end, 3), at = (c, u) => { const f = u * (c.length - 1), i = Math.min(c.length - 2, Math.floor(f)), k = f - i; return [lerp(c[i][0], c[i + 1][0], k), lerp(c[i][1], c[i + 1][1], k)]; }; for (let i = 0; i < n; i++) { const u = clamp((i + g.R()) / n), p = at(A, u), q = at(B, clamp(u + (g.R() - .5) * .06)); const dx = q[0] - p[0], dy = q[1] - p[1], bw = typeof bow === 'function' ? bow(u) : bow, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l; const line = [.0, .33, .66, 1].map(t => [p[0] + dx * t + nx * bw * Math.sin(Math.PI * t), p[1] + dy * t + ny * bw * Math.sin(Math.PI * t)]); g.ink(line, { w: w * lerp(.5, 1.3, g.R()), c: cs ? cs[Math.floor(g.R() * cs.length)] : c, a: a * lerp(.5, 1, g.R()), style: o.style || 'lan', j: .08 }); } }
