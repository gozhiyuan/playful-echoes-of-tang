// 辋川 V2：在 wangchuan.js 的山水上添两层年代。744 天宝三载秋，默认层；758 乾元元年秋，庄子已舍作清源寺，人不在。
// 两层里竹里馆、鹿柴、老松、青苔石位置大小都一样，揭开才对得上。随剧情出现的东西一律 w.when。
// 光是主角：黄昏那一线从西北偏西的山缺口贴地穿过林子，停在青苔上。
//   w.api.light.p = null 自己走（在石头附近站住，它就慢慢过来）；写 0..1 由玩法接管（0 还在林子那头，1 停在青苔上）。
import * as A from '../../../engine/arch.js';
import * as F from './_flora.js';
import { wangchuanTouch } from './_wangchuan_touch.js';
const D2 = Math.PI / 180, SX = -1.7, SZ = -39.2, SY = 251, SA = SY * D2, LX = Math.sin(SA), LZ = Math.cos(SA);      // 石头；石头正面朝着光来的方向
/** 石头的左右（左为正）、前（朝光）→ 世界坐标 */
const onStone = (l, f) => [SX + l * LZ + f * LX, SZ - l * LX + f * LZ];
const HX = 36.4, HZ = 3, HD = -62, HA = HD * D2, hut = (lx, lz) => [HX + lx * Math.cos(HA) + lz * Math.sin(HA), HZ - lx * Math.sin(HA) + lz * Math.cos(HA)];
const CX = -17, CZ = -22.6, CR = 5.2, GA = .22, pen = (a, k = 1) => [CX + Math.cos(a) * CR * k * (1 + .05 * Math.sin(a * 3)), CZ + Math.sin(a) * CR * k * .88];   // 鹿柴
const QX = 26.4, QZ = 4.2;   // 夜里弹琴的那块竹石
/** 光要走的那条廊子、鹿柴、竹石：不种高树 */
export const avenue = (x, z) => { const dx = x - SX, dz = z - SZ, s = dx * LX + dz * LZ, t = Math.abs(dx * LZ - dz * LX); return (s > -9 && s < 62 && t < 2.5 + Math.max(0, s) * .035 + (s < 4 ? 1.6 : 0)) || Math.hypot(x - CX, z - CZ) < 8 || Math.hypot(x + 9, z + 22) < 4.5; };
/** 点位要在种树以前登记，树才会让开 */
export function wangchuanPoints(w) {
  const p = (n, x, z, d, y) => w.point(n, x, z, d, y), s = (n, l, f, d = SY) => { const [x, z] = onStone(l, f); p(n, x, z, d); };
  p('path', 17.2, 14.9, 100); p('zhuli', 25, 11.1, 108); p('listen', 22.6, 14.3, 158); p('cup', 30.6, 9.4, 205); p('ww', 29.62, 7.2, 92); p('qin', QX, QZ, 118);
  p('hut', ...hut(0, 4.5), 118); p('window', ...hut(4.9, .5), 208); p('monk', 32, 1.6, 230); p('peidi_n', ...hut(-.6, -.2), HD);
  p('fence', -9.3, -19.8, 262); p('gate3', ...pen(GA), 80); p('tracks', -8.9, -25.4, 240); p('peidi', -12.3, -30.4, 20); p('woodcutter', -8.6, -31.6, 285); p('deer_b', -19.6, -21.2, 60); p('deer_c', -14.6, -24.4, 95);
  p('pine_m', 36.1, -41.1, -12); p('pine_seat', 38.7, -41, 8); p('pine', 34.6, -38.6, 145);
  s('seat_l', 1.02, .3); s('seat_r', -1.02, .3); s('stone', 0, 2.5); s('deer', .7, 9.6, SY - 180 + 25); s('notch', -.4, 15.6); s('deer_a', 0, 2.1, SY - 180); s('deer_s', 0, -.05, SY - 180); s('deer_x', .5, -7, SY - 180); p('cup2', 30.02, 8, 205, null);
}
const BW = "flag.leave_bamboo=='window'", BP = "flag.leave_bamboo=='path'", GO = "flag.leave_gap=='open'", GS = "flag.leave_gap=='shut'", FR = "flag.ww_friend=='friend'";
export function wangchuanEras(w, { height, st, path, path2, path3, wy }) {
  const { N } = w, T = w.THREE, { fbm, smooth, lerp } = N, S = N.sharedMat(), mk = (p, o) => N.mesh(p, S, o), at = (m, x, z, y = null, ry = 0, s = 1) => { m.position.set(x, y ?? height(x, z), z); m.rotation.y = ry; m.scale.setScalar(s); return m; };
  const kitIn = (g) => new A.Kit({ __proto__: w, add: (...o) => { g.add(...o); return o[0]; } }), r0 = N.mulberry(31);
  w.navC = .5; w.stepUp = .62; w.app.post.u.uSat.value = 1.15; w.app.post.u.uCon.value = 1.07;
  // ---------- 光色 ----------
  w.times = { ...w.times,
    day: { sun: [-.5, .68, .5], fog: [40, 190, 7, .62], mist: '#e9ecdd', top: '#8fb9bf', low: '#edecd8', sunCol: '#fff8e2', shade: '#8a9cab' },
    sunset: { sun: [-.8, .42, -.06], sunCol: '#ffedc4', shade: '#878f9f', mist: '#eddfbd', top: '#93acb4', low: '#f2ddb0', fog: [36, 185, 8, .66], stars: 0, moon: 0, disc: .02, cloud: .6, ink: '#2b2321', paper: '#f0e2c6' },
    dusk: { sun: [-.86, .25, -.3], sunCol: '#e9b98a', shade: '#6d728c', mist: '#dcb795', top: '#7f8ba0', low: '#f3bd80', fog: [30, 175, 9, .74], disc: .055 },
    night: { fog: [30, 180, 8, .6], sunCol: '#9fb2cc', shade: '#3b4a68', moonDir: [-.42, .42, -.55], sun: [-.42, .62, -.55], moon: .05 },
    morning: { sun: [.62, .4, .5], sunCol: '#fff0d4', shade: '#93a0b2', mist: '#e9e6da', top: '#a6bfc6', low: '#f2e4cc', fog: [24, 150, 11, .85], stars: 0, moon: 0, disc: 0, cloud: .7, ink: '#2e2628', paper: '#efe4d0' } };
  w.def.eraTimes = { 758: {   // 十四年以后：同一座山，颜色静一点、凉一点
    day: { mist: '#dfe4de', top: '#94abb6', low: '#e4e2d4', sunCol: '#f6efdf', shade: '#7f8ea2' }, sunset: { sunCol: '#fbe2bd', shade: '#7f879c', mist: '#e2d3ba' }, dusk: { sunCol: '#dfae88', shade: '#646b88', mist: '#cfac93', low: '#eab07c' } } };
  // ---------- 两层共有 ----------
  // 溪上一溜石头：从竹里馆后头抄近路去林子
  { const q = [], z = -11.2; let cx = 13; for (let x = 8; x < 19; x += .1) if (st.dist(x, z) < st.dist(cx, z)) cx = x; const y = wy(cx, z) + .34; for (let i = 0; i < 7; i++) { const x = cx - 3.6 + i * 1.2, zz = z + Math.sin(i * 2.1) * .16, g = N.rock(40 + i, { sy: .5, top: '#b4bb9a', mid: '#a49f8a', base: '#7d7766' }); g.scale(.62, .62, .56); g.rotateY(i * 1.3); q.push(g.translate(x, y - .27, zz)); } w.add(N.mesh(q, N.rockMat())); w.deck({ x: cx, z, w: 1.8, d: 8.6, deg: 90, y, force: true }); w.ways?.push([cx - 4.3, z, cx + 4.3, z, .7]);
    const sl = []; for (let i = 0; i < 11; i++) { const l = i < 6, x = l ? cx + 5 + i * 1.5 : cx - 5 - (i - 6) * 2.4, zz = z + (l ? i * .22 : -(i - 6) * .16) + Math.sin(i * 2) * .2; sl.push([x, height(x, zz) + .01, zz, i * 1.7, .4]); } w.scatter(F.slab(2), N.rockMat(), sl, { cast: false }); }
  // 桥两头各垫几块石头，接上岸
  { const an = Math.atan2(6.5, 8.7), sn = Math.sin(an), cs = Math.cos(an), Y = Math.max(height(3.2, 16.6), height(-3.2, 8)) + .19, q = []; for (const e of [-1, 1]) { const a = 4.1, b = 6.6, m = e * (a + b) / 2, x1 = sn * e * b, z1 = 12.3 + cs * e * b, y1 = height(x1, z1); w.deck({ x: sn * m, z: 12.3 + cs * m, w: 2.1, d: b - a, deg: an / D2, y: (lx, lz) => lerp(Y - .02, y1 + .02, smooth(0, 1, (e * lz + (b - a) / 2) / (b - a))) }); for (let i = 0; i < 4; i++) { const t = (i + .5) / 4, d = e * lerp(a + .1, b, t); q.push(N.box(1.75 + (i % 2) * .2, .6, .62, { color: ['#b3ac98', '#a49d8a', '#bdb6a2'][i % 3], pos: [sn * d + cs * (i % 2 - .5) * .12, lerp(Y, y1, smooth(0, 1, t)) - .3, 12.3 + cs * d], rot: [0, an + (i % 2 - .5) * .1, 0], jitter: .3 })); } } w.add(N.mesh(q, N.solidMat({ line: .8 }))); }
  // 竹里馆门前踩旧的石板，稀稀的，缝里有苔
  w.add(N.pavers(Array.from({ length: 9 }, (_, i) => { const [x, z] = path2.at(.3 + i * .0875); return [x, z]; }), height, { width: 1.25, size: .6, gap: 1.35, seed: 6, colors: ['#b3b39a', '#a2a58d', '#bdb8a0', '#96a084'], skip: (x, z) => w.onDeck(x, z) }));
  // 裴迪躲着的那棵树
  { const g = F.tallTree(3, { h: 16, color: '#8fa56a', bark: '#6b5a4c', r0: .5, crown: .5 }); w.add(N.mesh(g, N.foliageMat(), { pos: [-13.7, height(-13.7, -31.2) - .1, -31.2] })); w.circle(-13.7, -31.2, .6, 5); }
  // 光那条廊子边上的一棵：树皮上抓着一只蝉蜕
  { const [x, z] = onStone(3.35, 6.6), g = F.tallTree(5, { h: 15, color: '#7f9f6c', bark: '#74624f', r0: .42, crown: .5 }); w.add(N.mesh(g, N.foliageMat(), { pos: [x, height(x, z) - .1, z] })); w.circle(x, z, .5, 5); }
  // 竹石：扁，够坐两个人
  { const g = N.rock(33, { sy: .36, top: '#aab890', mid: '#a7a694', base: '#837d6c', detail: 4 }); g.scale(1.75, 1.2, 1.25); g.rotateY(28 * D2); w.add(N.mesh(g.translate(QX, height(QX, QZ) + .02, QZ), N.rockMat())); w.deck({ x: QX, z: QZ, w: 2.3, d: 1.5, deg: 28, y: height(QX, QZ) + .34 }); }
  // 桥头送人的那棵柳
  { const x = 1.6, z = 18.4, g = N.tree('willow', 11, { h: 5.6 }); w.add(N.mesh(g, N.foliageMat(), { pos: [x, height(x, z) - .1, z] })); w.circle(x, z, .35); }
  // 桥和汀步两边挡一挡：只从两头上下。不挡的话，走进水里贴着桥边，会以为自己已经在桥上
  { const an = Math.atan2(6.5, 8.7), sn = Math.sin(an), cs = Math.cos(an); for (const e of [-1.12, 1.12]) w.box(cs * e, 12.3 - sn * e, .1, 12.6, an / D2, .3); let cx = 13; const z = -11.2; for (let x = 8; x < 19; x += .1) if (st.dist(x, z) < st.dist(cx, z)) cx = x; for (const e of [-.98, .98]) w.box(cx, z + e, 7.6, .1, 0, .3); }
  // 桥下的小船，没有桨
  { const b = mk(A.geo(A.boat({ l: 3.4, canopy: false, lit: false }))), bx = -4.4, bz = 14.7; w.add(b); w.onUpdate((t) => { b.position.set(bx, wy(bx, bz) + .02 + Math.sin(t * .9) * .02, bz); b.rotation.set(Math.sin(t * .7) * .02, -.95 + Math.sin(t * .23) * .05, 0); }); }
  // 石桌
  const TX = 30.15, TZ = 8.2, ty = height(TX, TZ); { const g = N.rock(35, { sy: .3, top: '#c3c2ae', mid: '#aeab98', base: '#8b8574', detail: 4 }); g.scale(.62, .62, .5); w.add(N.mesh(g.translate(TX, ty + .17, TZ), N.rockMat())); w.circle(TX, TZ, .42, .5); }
  const cup = (x, y, z, o = {}) => at(mk([N.cyl(.055, .036, .075, { color: o.color || '#e6ebdf', pos: [0, .037, 0], rot: [o.down ? Math.PI : 0, 0, 0] }, 12), ...(o.down ? [] : [N.cyl(.047, .047, .004, { color: '#9fc0b4', pos: [0, .066, 0] }, 12)])]), x, z, y);
  // 竹里馆的壳：同一座屋，年纪不同
  const fy = height(HX, HZ) + .28; w.ceils.push({ x: HX, z: HZ, hw: 3.8, hd: 3.2, deg: HD, y: fy + 2.0 });
  { const k = new A.Kit(w); k.put(A.pc({ s: [N.box(7, .5, 5.6, { color: '#b4ab95', pos: [0, .03, 0], jitter: .2 }), N.box(6.6, .06, 5.2, { color: '#bd9668', pos: [0, .28, 0], jitter: .25 }), N.box(2.2, .16, .6, { color: '#c4bda9', pos: [0, .08, 3.05] })], deck: [{ x: 0, z: 0, w: 7, d: 5.6, y: .3 }, { x: 0, z: 3.05, w: 2.4, d: .7, y: .16 }] }), HX, HZ, HD); k.put(A.fence({ l: 4, seed: 5 }), 27.4, 13.4, 24); k.put(A.stonelantern(), 25.7, 13.1); k.flush(); }
  const inHut = (k) => (q, lx, lz, d = 0, dy = 0, o = {}) => { const [x, z] = hut(lx, lz); k.put(q, x, z, HD + d, { y: fy + dy, ...o }); };
  const furnish = (put) => { put(A.bed({ w: 1.15, l: 2, quilt: '#a9b7a0' }), -2, -.9); put(A.table({ w: 1.3, d: .55 }), 1.1, -.5); put(A.scrolls(4, 2), 1.4, -.5, 90, .36); put(A.brazier({ s: .55 }), .1, .9, 0, 0); put([N.cyl(.13, .1, .16, { color: '#8c8f86', pos: [0, .08, 0] }, 10), N.cyl(.02, .03, .26, { color: '#b9b7a8', pos: [.05, .2, 0], rot: [0, 0, -.4] }, 6)], 2.35, .95, 0, .42); put([N.box(.5, .42, 1.3, { color: '#8a6446', pos: [0, .21, 0] })], 2.35, .7); };
  // 几竿新竹：直的，叶子在上头
  const culms = (list, col = '#a6c07c') => { const P = []; list.forEach(([x, z, h, lx = 0], i) => { P.push(F.limb([[x, -.2, z], [x + lx * .25, h * .5, z], [x + lx, h, z + .2]], [.075, .062, .02], { color: i % 2 ? col : '#8fb06c' }, 6, 8)); for (let j = 1; j < h / .55; j++) { const t = j * .55 / h; P.push(N.cyl(.083 * (1 - t * .6), .083 * (1 - t * .6), .03, { color: '#dfe3b8', pos: [x + lx * t * t, j * .55, z + .2 * t * t] }, 6)); } for (let j = 0; j < 10; j++) { const t = .52 + j * .048, s = 1.25 + (j * 7 % 5) * .13; P.push(N.card('bamboo', s, s, { color: ['#a9cc80', '#8fb873', '#bcd08a'][(i + j) % 3], pos: [x + lx * t * t + Math.sin(j * 2.4 + i) * .5, h * t, z + Math.cos(j * 2.4 + i) * .5], rot: [Math.sin(j) * .3, j * 1.3 + i, .1], center: [x, h * .6, z] })); } }); return N.mesh(P, N.foliageMat()); };
  const shoots = () => mk([[0, 0, .3], [.16, .1, .2], [-.13, .12, .24]].flatMap(([x, z, h]) => [N.cyl(.004, .045, h, { color: '#8a7a52', pos: [x, h / 2, z] }, 8), N.cyl(.003, .018, .12, { color: '#9fc46a', pos: [x, h + .02, z], rot: [0, 0, .2] }, 5)]).concat(N.ball(.34, { color: '#7c5f46', pos: [0, -.05, .06], scale: [1.2, .32, 1], jitter: .5 }, 2)));
  /** 贴着地形的一块：湿泥、踩短的草 */
  const patch = (x, z, rx, rz, color, seed = 1, y = .03) => { const g = new T.CircleGeometry(1, 40).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = i ? .75 + .5 * fbm(Math.cos(a) * 1.3 + seed, Math.sin(a) * 1.3, 3) : 0, X = p.getX(i) * rx * k, Z = p.getZ(i) * rz * k; p.setXYZ(i, X, height(x + X, z + Z) - height(x, z) + y - (i ? .05 : 0), Z); } g.computeVertexNormals(); return at(N.mesh(N.part(g, { color, jitter: .3 }), S, { cast: false }), x, z); };
  const hoofs = (list, c = '#4b3d30') => { const P = []; for (const [x, z, a, s = 1] of list) for (const q of [-1, 1]) { const lx = q * .028 * s, X = x + lx * Math.cos(a), Z = z - lx * Math.sin(a); P.push(N.ball(.034 * s, { color: c, pos: [X, height(X, Z) + .045, Z], rot: [0, a + q * .12, 0], scale: [.62, .12, 1.7] }, 1)); } return mk(P, { cast: false }); };
  // ---------- 鹿柴的木头 ----------
  const wd = ['#a28564', '#8d7355', '#b39672'], ring = (P, keep, o = {}) => { let prev = null; const n = 30; for (let i = 0; i <= n; i++) { const a = GA + .24 + i / n * (6.2832 - .48), [x, z] = pen(a), y = height(x, z); if (!keep(i)) { prev = null; continue; } const h = o.h ? o.h(i) : 1.2; P.push(N.cyl(.05, .07, h, { color: wd[i % 3], pos: [x, y + h / 2 - .1, z], rot: [(fbm(i, 1) - .5) * .4, 0, (fbm(1, i) - .5) * .4] }, 6)); if (prev && !o.bare) for (const hh of [.4, .84]) P.push(F.limb([[prev[0], prev[1] + hh + .05, prev[2]], [x, y + hh + (i % 2) * .07, z]], [.038, .03], { color: wd[(i + 1) % 3] }, 5, 1)); prev = [x, y, z]; if (o.solid !== false) w.circle(x, z, .5, 1); } };
  const g1 = pen(GA - .24), g2 = pen(GA + .24), gw = Math.hypot(g2[0] - g1[0], g2[1] - g1[1]), gyaw = Math.atan2(-(g2[1] - g1[1]), g2[0] - g1[0]);
  /** 门板：轴在原点，往 +x 伸 */
  const door = (moss) => { const P = []; for (let i = 0; i < 6; i++) P.push(N.cyl(.034, .038, 1.02, { color: wd[i % 3], pos: [.12 + i * (gw - .24) / 5, .56, 0] }, 6)); for (const h of [.28, .84]) P.push(N.box(gw - .05, .07, .05, { color: wd[1], pos: [gw / 2, h, .04] })); P.push(F.limb([[.1, .28, .05], [gw - .1, .84, .05]], [.035, .03], { color: wd[2] }, 5, 1)); if (moss) for (let i = 0; i < 9; i++) P.push(N.ball(.05 + i % 3 * .015, { color: i % 2 ? '#7fa24e' : '#93b45c', pos: [.02 + (i % 2) * .05, .1 + i * .11, .03], scale: [1, .8, 1] }, 1)); return P; };
  const posts = () => [g1, g2].map(([x, z]) => N.cyl(.09, .11, 1.6, { color: '#8d7355', pos: [x, height(x, z) + .7, z] }, 8));
  // ================= 744 =================
  w.inEra(744, (G) => {
    const k = kitIn(G), put = inHut(k); k.put(A.hut({ w: 5.8, d: 4.4, h: 2.55, open: true, seed: 3, straw: '#d3b878', wood: '#a27850' }), HX, HZ, HD, { y: fy }); furnish(put); put(A.mat(), 1.1, -1.2);
    k.put(A.mat({ color: '#cdbb82', edge: '#6e8a5a' }), 29.62, 7.2, 40); k.put(A.mat({ color: '#cdbb82', edge: '#6e8a5a' }), 30.6, 9.4, 205); k.put(A.brazier({ s: .6 }), 28.3, 8.6); k.put(A.jar({ s: .9 }), ...hut(-2.9, 2.5)); k.put(A.logs(7, { l: 1 }), ...hut(-3.95, .6), HD + 90); k.put(A.logs(12), -6.6, -33.4, 40); k.flush();
    G.add(at(mk([N.ball(.15, { color: '#4b4a4d', pos: [0, .13, 0], scale: [1, .8, 1] }, 2), N.tube([[.12, .15, 0], [.22, .2, 0], [.26, .26, 0]], [.03, .02, .014], { color: '#4b4a4d' }, 6), N.tube([[-.1, .2, 0], [0, .34, 0], [.1, .2, 0]], [.012, .012, .012], { color: '#6a5a48' }, 5)]), 28.3, 8.6, height(28.3, 8.6) + .32, .6));   // 炭盆上的壶
    const c2 = cup(TX - .17, ty + .335, TZ - .24); G.add(cup(TX + .16, ty + .335, TZ - .18), c2); w.points.cup2.x = TX - .15; w.points.cup2.z = TZ - .2; w.points.cup2.y = ty + .37;
    // 第二只杯子往这边推一寸；拿起来喝的时候石桌上就没有它
    { let to = 0, k = 0; w.api = { ...(w.api || {}), cup(g, n) { const v = +n; c2.visible = v < 2; if (v < 2) to = v; if (g?.fast) k = to; } }; w.onUpdate((t, dt) => { k += Math.max(-dt * .8, Math.min(dt * .8, to - k)); const e = smooth(0, 1, k); c2.position.x = TX - .17 + e * .09; c2.position.z = TZ - .24 + e * .16; }); }
    // 架子：杯子三只，一只倒扣在布上
    const [sx, sz] = hut(2.45, -.75), hy = fy; G.add(at(mk([N.box(.34, .04, 1.1, { color: '#9a7250', pos: [0, 1.06, 0] }), N.box(.34, .04, 1.1, { color: '#9a7250', pos: [0, .62, 0] }), N.box(.3, .012, .22, { color: '#7c93a0', pos: [0, 1.085, .32] })]), sx, sz, hy, HA)); for (const [d, dn] of [[-.36, 0], [-.12, 0], [.32, 1]]) { const [x, z] = hut(2.45, -.75 + d); G.add(cup(x, hy + 1.085, z, { down: dn })); }
    // 琴：不弹的时候搁在案上；他弹的时候案上就空了
    const qn = w.prop('qin', mk([N.box(1.16, .06, .2, { color: '#5b3324', pos: [0, .03, 0] })]), { pos: [hut(1.05, 1.75)[0], fy + .36, hut(1.05, 1.75)[1]], yaw: HA }); G.add(qn); { const kk = kitIn(G); inHut(kk)(A.table({ w: 1.35, d: .5, color: '#7d5a42' }), 1.05, 1.75); kk.flush({ halos: false }); } w.onUpdate(() => { const a = w.actors.get('wangwei'); qn.visible = a?.pose !== 'play' && a?.basePose !== 'play'; });
    // 剩下的竹鞭、锄头、条子
    { const [x, z] = hut(3.75, .5), g = new T.Group(); g.add(mk([N.tube([[0, .06, .5], [.02, .1, .1], [0, .3, -.12], [-.12, .72, -.16]], [.04, .045, .04, .03], { color: '#c9b77a' }, 7), ...[[0, .13, .42], [.02, .17, .12], [-.02, .42, -.14]].map(([a, b, c]) => N.cyl(.004, .035, .2, { color: '#9fc46a', pos: [a + .03, b + .08, c], rot: [0, 0, -.35] }, 6)), N.ball(.16, { color: '#7c5f46', pos: [0, .08, .25], scale: [1, .6, 1.5], jitter: .5 }, 2), N.cyl(.022, .026, 1.5, { color: '#a57f56', pos: [-.12, .72, -.75], rot: [0, 0, .2] }, 7), N.box(.2, .16, .03, { color: '#5b5f63', pos: [.1, .08, -.75], rot: [0, 0, .5] }), N.box(.13, .2, .006, { color: '#f4efe0', pos: [-.02, .74, -.72], rot: [0, .3, .1] })])); at(g, x, z, height(x, z), HA); G.add(w.when('!flag.leave_bamboo', g, 744)); }
    G.add(w.when(BW, at(shoots(), ...hut(4.3, .2), null, .4), 744), w.when(BP, at(shoots(), 18.4, 13.1), 744));
    // 鹿柴
    const P = posts(); ring(P, () => true); G.add(N.mesh(P)); { const gy = height(...g1), d0 = at(mk(door(1)), ...g1, gy, gyaw - 1.95); G.add(w.when('!flag.leave_gap', d0, 744, { x: g1[0] + Math.cos(gyaw - 1.95) * .8, z: g1[1] - Math.sin(gyaw - 1.95) * .8, r: .5, h: 1 }));
      const d1 = new T.Group(); d1.add(mk(door(0)), mk([N.tube([[gw - .08, .95, .06], [gw + .03, .9, .09], [gw - .02, .8, .07], [gw - .1, .9, .06]], [.018, .018, .018, .018], { color: '#cf3a28' }, 6), N.tube([[gw - .02, .82, .08], [gw, .6, .1], [gw - .03, .46, .09]], [.014, .012, .008], { color: '#cf3a28' }, 5)])); at(d1, ...g1, gy, gyaw); G.add(w.when(GS, d1, 744, { x: (g1[0] + g2[0]) / 2, z: (g1[1] + g2[1]) / 2, r: .8, h: 1 }));
      const d2 = mk(door(0)), [dx, dz] = pen(GA + .62, 1.05); at(d2, dx, dz, height(dx, dz) + .06, gyaw - .5); d2.rotation.x = -.35; G.add(w.when(GO, d2, 744)); }
    // 湿泥、蹄印，还有一双靴子来回走了七八趟
    G.add(patch(-8.9, -25.4, 1.9, 1.35, '#7d6a52', 3)); G.add(hoofs(Array.from({ length: 13 }, (_, i) => [-9.6 + (i < 7 ? i * .13 : .82 + Math.sin(i * 3) * .16), -24.7 - (i < 7 ? i * .13 : .74 + Math.cos(i * 2.2) * .18) - (i > 10 ? (i - 10) * .3 : 0), 2.4 + Math.sin(i) * .3, 1.35])));
    { const q = []; for (let i = 0; i < 16; i++) { const x = -10 + (i % 8) * .32, z = -26.05 + (i / 8 | 0) * .26 + (i % 2) * .16, y = height(x, z) + .04; q.push(N.ball(.05, { color: '#5d4c3b', pos: [x, y, z], rot: [0, i < 8 ? 1.6 : -1.5, 0], scale: [.8, .1, 2.2] }, 1)); } G.add(mk(q, { cast: false })); }
    // 蒲团
    for (const [f, x, z] of [['!flag.c3_jiu', 36.1, -41.1], ['flag.c3_ptn', 37.05, -40.3]]) G.add(w.when(f, at(mk([N.cyl(.36, .4, .12, { color: '#c8ad6e', pos: [0, .06, 0], jitter: .3 }, 18), N.cyl(.2, .2, .02, { color: '#b4965a', pos: [0, .125, 0] }, 14)]), x, z), 744));
    // 石头：一整块的苔
    G.add(mossStone(N, '744'));
  });
  // ================= 758 =================
  w.inEra(758, (G) => {
    const k = kitIn(G), put = inHut(k); k.put(A.hut({ w: 5.8, d: 4.4, h: 2.55, open: true, seed: 3, straw: '#97955f', wood: '#8a5a44' }), HX, HZ, HD, { y: fy }); furnish(put);
    // 门脸：匾、幡、香炉；屋里一尊小佛
    put(A.hallSign('清源寺', { w: 1.7, color: '#3a4f52' }), 0, 3.42, 0, 1.98); for (const s of [-1, 1]) put([N.box(.3, 1.55, .02, { color: '#d9b04a', pos: [0, 0, 0] }), N.box(.3, .1, .03, { color: '#a8432f', pos: [0, .72, 0] }), N.box(.3, .1, .03, { color: '#a8432f', pos: [0, -.62, 0] }), N.box(.05, 1.2, .03, { color: '#a8432f', pos: [0, .05, .004] })], s * 1.62, 2.34, 0, 1.5);
    put(A.table({ w: 1.5, d: .6, h: .72, color: '#7d3f2f' }), -.1, -1.5); put([N.ball(.2, { color: '#d9ab4e', pos: [0, .2, 0], scale: [1.35, .62, 1] }, 2), N.ball(.17, { color: '#e2b95c', pos: [0, .42, 0], scale: [1, 1.25, .8] }, 2), N.ball(.105, { color: '#ecc873', pos: [0, .71, .01] }, 2), N.ball(.05, { color: '#3f4f6a', pos: [0, .82, 0] }, 1), N.cyl(.32, .27, .1, { color: '#b5534a', pos: [0, .04, 0] }, 14), N.cyl(.3, .3, .02, { color: '#e9c670', pos: [0, .66, -.13], rot: [Math.PI / 2, 0, 0] }, 20)], -.1, -1.55, 0, .75); for (const s of [-1, 1]) put(A.candle({ h: .16 }), -.1 + s * .55, -1.45, 0, .74);
    { const [x, z] = hut(0, 5.95); void x; const cx = hut(1.95, 4.1); k.put([N.cyl(.34, .25, .34, { color: '#6f7d6c', pos: [0, .56, 0] }, 14), N.cyl(.4, .36, .07, { color: '#7f8e79', pos: [0, .76, 0] }, 14), N.cyl(.31, .31, .02, { color: '#cfc6b2', pos: [0, .79, 0] }, 14), ...[0, 1, 2].map((i) => N.cyl(.05, .035, .42, { color: '#5f6c5d', pos: [Math.sin(i * 2.09) * .22, .2, Math.cos(i * 2.09) * .22] }, 7)), ...[-1, 1].map((s) => N.tube([[s * .36, .74, 0], [s * .5, .84, 0], [s * .46, .98, 0]], [.035, .035, .03], { color: '#7f8e79' }, 6)), ...[-1, 0, 1].map((i) => N.cyl(.008, .008, .34, { color: '#b4573c', pos: [i * .06, .95, i * .03], rot: [0, 0, i * .08] }, 5))], ...cx); w.circle(...cx, .42, 1); G.add(N.puffs({ n: 12, at: [cx[0], height(...cx) + 1.5, cx[1]], spread: [.08, .5, .08], size: [.16, .4], rise: .32, alpha: .3, life: 5, drift: [.12, .04], seed: 4, color: '#eef0ee' })); void z; }
    k.put(A.jar({ s: .9 }), ...hut(-2.9, 2.5)); k.flush();
    const [sx, sz] = hut(2.45, -.75); G.add(at(mk([N.box(.34, .04, 1.1, { color: '#83654c', pos: [0, 1.06, 0] }), N.box(.34, .04, 1.1, { color: '#83654c', pos: [0, .62, 0] }), N.box(.3, .012, .22, { color: '#8b979c', pos: [0, 1.085, .32] }), N.cyl(.06, .06, .004, { color: '#54707f', pos: [0, 1.094, .32] }, 16)]), sx, sz, fy, HA)); for (const d of [-.36, -.12]) { const [x, z] = hut(2.45, -.75 + d); G.add(cup(x, fy + 1.085, z)); }
    // 扫成一小堆的叶子，和没扫完的
    const lg = N.part(new T.PlaneGeometry(.17, .05).rotateX(-Math.PI / 2), { color: '#fff' }), leaf = (c, list) => G.add(N.scatter(N.part(new T.PlaneGeometry(.19, .055).rotateX(-1.45), { color: c }), S, list, { cast: false })); void lg;
    ['#d6b45e', '#b98a45', '#c9c07a'].forEach((c, j) => { const L = []; for (let i = 0; i < 130; i++) { const pile = i < 42, a = r0() * 6.28, r = pile ? Math.sqrt(r0()) * .55 : 1.5 + Math.sqrt(r0()) * 6.5, x = (pile ? 30.4 : 31.5) + Math.cos(a) * r, z = (pile ? .2 : 6) + Math.sin(a) * r; if (Math.hypot(x - HX, z - HZ) < 4.6 && !pile) continue; L.push([x, height(x, z) + .035 + (pile ? (.55 - r) * .35 * r0() : 0), z, r0() * 6.28, .8 + r0() * .6]); } leaf(c, L); });
    // 竹子自己走了十四年
    { const y = height(...hut(2.6, .6)); G.add(w.when(BW, at(culms([[.2, .4, 8.2, .5], [.95, -.3, 7.4, -.3], [1.5, .8, 8.8, .8], [-.7, .1, 7.8, -.5], [2.2, .1, 7, .6], [.5, 1.5, 7.6, .2], [-1.2, 1, 8.4, -.6]]), ...hut(2.3, -.1), y, HA), 758)); G.add(w.when(BW, at(mk([0, 1, 2, 3].map((i) => N.ball(.42, { color: '#6f6a45', pos: [Math.cos(i * 1.7) * .7, 4.0 + (i % 2) * .3, Math.sin(i * 1.7) * .7], scale: [1.2, .3, 1.1], jitter: .6 }, 1))), ...hut(2.3, -.1), y, HA), 758)); }
    for (const [i, x, z] of [[0, 15.9, 12.9], [1, 18.9, 16.6], [2, 20, 11.8], [3, 14.6, 17.4], [4, 22.6, 10.3], [5, 18, 11.6]]) G.add(w.when(BP, at(culms([[0, 0, 7.6, .6], [.7, .4, 6.6, -.5], [-.5, .6, 8, .3], [.2, -.7, 7, -.7], [-.8, -.3, 6.2, -.4]]), x, z, null, i * 1.1), 758, { x, z, r: .75, h: 4 }));
    // 鹿柴：烂剩几根桩；草比外头短
    { const P = []; ring(P, (i) => [2, 3, 9, 14, 15, 21, 27].includes(i), { bare: 1, h: (i) => .35 + (i % 4) * .17 }); G.add(w.when(`flag.leave_gap!='shut'`, N.mesh(P), 758)); G.add(patch(CX, CZ, 4.6, 4, '#b9c67c', 7, .05)); }
    { const mkT = (s, lean) => { const g = N.tree('leaf', s, { color: '#a4bb62', h: 5.2 }); return at(N.mesh(g, N.foliageMat()), 0, 0, 0, 0); }; const g = new T.Group(); [g1, g2].forEach(([x, z], i) => { const m = mkT(6 + i); m.position.set(x, height(x, z) - .1, z); m.scale.setScalar(1.05); m.rotation.set(0, i * 2, 0); g.add(m); g.add(mk([F.limb([[x, height(x, z) - .1, z], [x, height(x, z) + 1.6, z], [x + (i ? -.3 : .3) * .4, height(x, z) + 3.1, z + (i ? -.5 : .5)], [(g1[0] + g2[0]) / 2, height(x, z) + 4, (g1[1] + g2[1]) / 2]], [.2, .16, .12, .07], { color: '#7a6650' }, 7, 8)])); w.circle(x, z, .01, .1); }); G.add(w.when(GO, g, 758, { x: g1[0], z: g1[1], r: .3 }));
      const [ex, ez] = pen(GA + .5, 1.18); G.add(w.when(GO, at(mk([N.ball(.2, { color: '#f1ece2', pos: [0, .1, 0], scale: [1.2, .62, 1] }, 2), N.ball(.1, { color: '#d9d3c6', pos: [.03, .2, 0], scale: [1.2, .35, 1] }, 2)]), ex, ez), 758)); }
    { const L = [], g = new T.Group(); for (let i = 0; i < 34; i++) { const a = GA + .3 + i / 33 * (6.2832 - .6), [x, z] = pen(a, 1 + (i % 2) * .05); L.push([x, height(x, z) - .1, z, i * 1.3, .4 + (i * 7 % 5) * .035]); } for (const s of [1, 2]) g.add(N.scatter(N.tree('leaf', s + 3, { color: ['#8fae5e', '#a5b562'][s - 1], h: 4.6 }), N.foliageMat(), L.filter((_, i) => i % 2 === s - 1))); const dm = mk(door(1)); at(dm, ...g1, height(...g1), gyaw); g.add(dm, mk([...posts(), F.limb([[g1[0], height(...g1) + 1.4, g1[1]], [(g1[0] + g2[0]) / 2, height(...g1) + 1.9, (g1[1] + g2[1]) / 2], [g2[0], height(...g2) + 1.4, g2[1]]], [.09, .08, .09], { color: '#7a6650' }, 6, 6)])); G.add(w.when(GS, g, 758, { x: (g1[0] + g2[0]) / 2, z: (g1[1] + g2[1]) / 2, r: .8, h: 1 }));
      for (let i = 0; i < 12; i++) { const [x, z] = pen(GA + .5 + i * .47); G.add(w.when(GS, new T.Group(), 758, { x, z, r: 1, h: 1.6 })); }
      const H = []; for (let i = 0; i < 90; i++) { const a = i / 90 * 6.2832, [x, z] = pen(a, 1.28 + Math.sin(i * 1.9) * .05); H.push([x, z, -a, 1.3]); } G.add(w.when(GS, hoofs(H, '#6a5a42'), 758)); }
    // 老松更空了；小坟朝南，三颗松子
    G.add(at(mk([N.ball(.5, { color: '#231d1a', pos: [0, .9, 0], scale: [.72, 1.75, .5] }, 3)]), 36.95, -42.15, null, -.75));
    { const x = 38.4, z = -37.6; G.add(at(N.mesh([N.ball(.85, { color: '#9db277', pos: [0, .05, 0], scale: [1, .62, 1.15], jitter: .35 }, 3)]), x, z)); G.add(at(mk([N.box(.42, .62, .1, { color: '#b9b6a6', pos: [0, .3, 0], jitter: .2 }), N.box(.7, .08, .4, { color: '#a5a08e', pos: [0, .04, .24] }), ...[-.12, 0, .13].map((d, i) => N.ball(.026, { color: '#8a5a34', pos: [d, .1, .26 + (i % 2) * .05], scale: [.8, .75, 1.35] }, 1))]), x, z + 1.05)); w.circle(x, z + .2, .95, .8);
      // 坟前的茱萸：告诉过他的，一年插一枝，八枝，只有末一枝是新的；没告诉的，照她的样子摆，四枝并排，一枝在旁边
      const zy = (new_, h = .42) => { const c = new_ ? '#55703c' : '#7d6a4d', q = [N.tube([[0, 0, 0], [.015, h * .55, .01], [-.01, h, .02]], [.007, .006, .004], { color: new_ ? '#6b4a36' : '#6a5a45' }, 5)]; for (let i = 0; i < 7; i++) q.push(N.card('dab', .1, .13, { color: c, pos: [Math.sin(i * 2.4) * .045, h * (.42 + i * .08), Math.cos(i * 2.4) * .045 + .01], rot: [i, i * 1.9, .3] })); for (let i = 0; i < (new_ ? 9 : 5); i++) q.push(N.ball(new_ ? .017 : .012, { color: new_ ? '#c22f24' : '#6b3a2c', pos: [Math.sin(i * 2.1) * .035, h * (.7 + (i % 5) * .075), Math.cos(i * 2.1) * .035 + .015] }, 1)); return N.merge(q); }, Y = height(x, z + 1.6);
      const told = new T.Group(), hid = new T.Group(); for (let i = 0; i < 8; i++) { const m = N.mesh(zy(i === 7, i === 7 ? .46 : .3 + i * .012), N.foliageMat()); m.position.set(x + .5 - i * .15, Y, z + 1.62 + (i % 2) * .05); m.rotation.set(0, i * 2, (i % 3 - 1) * .13); told.add(m); }
      for (let i = 0; i < 5; i++) { const m = N.mesh(zy(true, .44), N.foliageMat()); m.position.set(x + .34 - i * .13 - (i > 3 ? .24 : 0), Y + .05, z + 1.95); m.rotation.set(-1.5, 0, 0); hid.add(m); }
      G.add(w.when("flag.c3_qin=='told'", told, 758), w.when("flag.c3_qin=='hid'", hid, 758)); }
    G.add(w.when(FR, mossStone(N, 'friend'), 758), w.when(`!(${FR})`, mossStone(N, 'guest'), 758));
  });
  // ---------- 青苔石的碰撞：能踩上去坐 ----------
  const top = stoneY(height); w.deck({ x: SX, z: SZ, w: 4.5, d: 1.9, deg: SY, y: top });
  light(w, { height, N, T, smooth, top });
  // ---------- 机位 ----------
  const s = w.shots ||= {}, h = (x, z, u) => [x, height(x, z) + u, z], sh = (n, a, b, f) => { s[n] = [h(...a), h(...b), f]; }, near = (a, n, d = 4) => { const o = a === 'me' ? w.app.pl : w.actors.get(a), p = w.points[n]; return o && Math.hypot(o.pos.x - p.x, o.pos.z - p.z) < d; };
  sh('pine hands', [39.35, -33.9, .95], [38.3, -36.1, .16], 34);   // 坟前那几枝茱萸
  wangchuanTouch(w, { height, st, wy, limb: F.limb });
  shots(w, { s, h, sh, near, onStone, hut, fy, top });
  w.def.panels = { valley: 'start', zhuli: 'path', luzhai: 'fence', moss: 'stone' };
}
const stoneY = (height) => Math.max(height(SX, SZ), height(...onStone(1.6, 0)), height(...onStone(-1.6, 0))) + .42;
/** 青苔石。744 一整块苔，左边有一个浅印子；friend 左边磨亮、右边苔厚得发黑；guest 磨出好几块亮的 */
function mossStone(N, kind) {
  const T = N.THREE || null, { fbm, smooth } = N; void T; return buildStone(N, kind, fbm, smooth);
}
let _h = null; export const useHeight = (h) => { _h = h; };
function buildStone(N, kind, fbm, smooth) {
  const nr = 30, na = 96, H = .42, base = N.cyl(1, 1, 1, { color: '#fff' }, 3), G = base.constructor, pos = [], idx = [], col = [], c0 = N.mixc('#fff', '#fff', 0), P = [];
  const worn = kind === '744' ? [[1.02, .3, .4, .35]] : kind === 'friend' ? [[1.02, .3, .52, 1]] : [[1.02, .3, .42, .9], [-1.02, .3, .4, .55], [.02, .42, .36, .8], [-1.75, -.2, .26, .6]];
  const wear = (x, z) => worn.reduce((m, [a, b, r, k]) => Math.max(m, k * smooth(r * 1.25, r * .7, Math.hypot(x - a, (z - b) * 1.15) + (fbm(x * 4, z * 4, 2) - .5) * .22)), 0);
  const edge = (a) => { const c = Math.cos(a), s = Math.sin(a), n = 2.7; return (Math.pow(Math.pow(Math.abs(c) / 2.45, n) + Math.pow(Math.abs(s) / 1.18, n), -1 / n)) * (.93 + .16 * fbm(c * 1.6 + 4, s * 1.6 + 9, 3)); };
  const thick = kind === 'friend' ? (x) => smooth(.35, -.5, x) : () => 0, base0 = _h(SX, SZ), topY = stoneY(_h) - base0;
  for (let i = 0; i <= nr; i++) for (let j = 0; j < na; j++) { const u = i / nr, a = j / na * 6.28318, R = edge(a), t = Math.min(1, u / .74), r = u < .74 ? R * .9 * Math.pow(t, .9) : R * (.9 + .1 * Math.sin((u - .74) / .26 * 1.57)), x = Math.cos(a) * r, z = Math.sin(a) * r, dn = u < .74 ? 0 : (u - .74) / .26, wr = wear(x, z), b = fbm(x * 2.2 + 3, z * 2.2 + 1, 3), y = u < .74 ? topY - .07 * t ** 4 + (b - .5) * .07 * (1 - wr) - wr * .045 + thick(x) * .05 : topY - .07 - dn * dn * (topY + .34) + (b - .5) * .05;
    pos.push(x, y, z); const mossy = (1 - wr) * (u < .74 ? 1 : smooth(.75, .1, dn + (fbm(x * 3, z * 3 + y * 3, 2) - .5) * .9)), n = fbm(x * 5 + 8, z * 5, 2), g = N.mixc(kind === '744' ? '#7fae4c' : '#749f4c', kind === '744' ? '#b2cf66' : '#a2bb5e', n * 1.5 - .25); if (thick(x)) g.lerp(N.mixc('#3f6d3a', '#5b8a45', n * 1.5), thick(x) * .85); const st = N.mixc('#a9a595', '#cbc5b2', n * 1.3); if (u < .74) st.lerp(N.mixc('#a8a08c', '#bdb49d', n), wr); st.lerp(g, mossy); col.push(st.r, st.g, st.b); if (i < nr) { const q = i * na + j, e = i * na + (j + 1) % na; idx.push(q, e, q + na, e, e + na, q + na); } }
  const g = new G(); const F3 = (a, n) => new base.attributes.position.constructor(new Float32Array(a), n); g.setAttribute('position', F3(pos, 3)); g.setAttribute('uv', F3(new Array(pos.length / 3 * 2).fill(.06), 2)); g.setIndex(idx); g.computeVertexNormals(); g.setAttribute('color', F3(col, 3)); void c0; void H;
  // 一团一团的苔
  const r = N.mulberry(9); for (let i = 0; i < 230; i++) { const a = r() * 6.28, R = edge(a) * Math.sqrt(r()) * .9, x = Math.cos(a) * R, z = Math.sin(a) * R; if (wear(x, z) > .12) continue; const s = .035 + r() * r() * .1, k = thick(x); P.push(N.ball(s, { color: k > .5 ? ['#4b7a40', '#3f6b39', '#629049'][i % 3] : ['#8fbb55', '#a9c962', '#79a64a', '#bcd676'][i % 4], pos: [x, topY - .07 * (R / edge(a) / .9) ** 4 + (fbm(x * 2.2 + 3, z * 2.2 + 1, 3) - .5) * .07 + k * .05, z], scale: [1.25, .55, 1.15] }, 1)); }
  const m = N.mesh(g, N.rockMat()), t = N.mesh(P, N.sharedMat(), { cast: false }); m.add(t); m.position.set(SX, base0, SZ); m.rotation.y = SA; return m;
}
/** 那一道光：贴地的一条、斜着的几缕、落在青苔上的一小块 */
function light(w, { height, N, T, smooth, top }) {
  const perp = [LZ, -LX], uH = { value: 40 }, uOn = { value: 0 }, uDay = { value: 0 }, uni = { uH, uOn, uP: { value: new T.Vector2(SX, SZ) }, uD: { value: new T.Vector2(LX, LZ) } };
  // s：离石头多远（朝光为正）；t：偏左偏右。光从 s 大的那头来，走到 s=uH
  const FR = 'uniform float uH,uOn;uniform vec2 uP,uD;void main(){vec2 q=vWP.xz-uP;float s=dot(q,uD),t=q.x*uD.y-q.y*uD.x;float n=texture2D(uNoise,vWP.xz*.09+vec2(uTime*.0012,0.)).r,m=texture2D(uNoise,vWP.xz*.33-vec2(uTime*.002,.3)).r;float e=s-uH+(n-.5)*1.6;float head=smoothstep(-.5,.7,e);float w=mix(.62,1.9,smoothstep(0.,26.,s))+(n-.5)*.7;float side=1.-smoothstep(w*.55,w*1.25,abs(t));float leaf=mix(1.,smoothstep(.3,.62,m*.6+n*.45),smoothstep(1.,5.,s)*.75);float glow=.5+.9*exp(-max(e,0.)/5.);float a=head*side*leaf*glow*uOn*smoothstep(58.,40.,s);vec3 c=mix(vec3(1.,.72,.34),vec3(1.,.86,.52),glow*.6);gl_FragColor=vec4(c,clamp(a*.62,0.,1.));}';
  const VT = 'void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vWP=p.xyz;vec4 mv=viewMatrix*p;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;gl_Position.z-=.0009*gl_Position.w;}', mat = (k = .62) => w.rawMat({ transparent: true, additive: true, uniforms: uni, vert: VT, frag: FR.replace('a*.62', `a*${k}`) });
  { const nx = 16, nz = 120, g = new T.PlaneGeometry(1, 1, nx, nz), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = p.getX(i) * 7.5, s = 1.1 + (.5 - p.getY(i)) * 56, x = SX + LX * s + perp[0] * t, z = SZ + LZ * s + perp[1] * t; p.setXYZ(i, x, height(x, z) + .045, z); } g.computeBoundingSphere(); const m = new T.Mesh(g, mat()); m.material.side = T.DoubleSide; m.renderOrder = 7; w.add(m); }
  { const st = buildStone(N, '744', N.fbm, smooth), m = new T.Mesh(st.geometry, mat(.44)); m.position.copy(st.position); m.position.y += .02; m.rotation.copy(st.rotation); m.renderOrder = 8; w.add(m); }
  // 斜光：每一缕落在路上的一处，光走到哪儿，哪儿的那几缕亮
  const EL = .33, S0 = [.2, 3, 6.5, 11, 16, 22, 29, 37], beams = S0.map((s, i) => { const L = []; for (let j = 0; j < (i ? 3 : 2); j++) { const t = i ? (j - 1) * 1.05 + Math.sin(i * 2 + j) * .3 : (j - .5) * .7, x = SX + LX * s + perp[0] * t, z = SZ + LZ * s + perp[1] * t, y = (i ? height(x, z) : top) - .1, len = 24 + j * 3; L.push([[x + LX * len, y + len * EL, z + LZ * len], [x - LX * .4, y - .1, z - LZ * .4], i ? 1.1 + j * .35 : .85 + j * .4, 1 - j * .16]); } const m = F.shafts(L, { color: '#ffcf86', gain: .42 }); m.s = s; w.add(m); return m; });
  const dayS = F.shafts([[-20, -30, 3.2], [-11, -40, 2.6], [-27, -46, 3], [-3, -31, 2.2], [-15, -23, 2.8], [28.5, 5, 2.2], [35, 9, 2], [23.4, 9, 1.8], [18, 14, 1.8], [31.5, 1.5, 2]].map(([x, z, wd]) => [[x - 7, height(x, z) + 14, z + 7], [x, height(x, z) - .2, z], wd, .8]), { color: '#fff3cf', gain: .32 }); w.add(dayS);
  // 夜里竹石那边的月光
  const moon = F.shafts([[26.4, 4.2, 2.2], [28.4, 6, 1.4], [24.6, 6.6, 1.6]].map(([x, z, wd]) => [[x - 7, height(x, z) + 11, z - 9], [x, height(x, z) - .2, z], wd, .9]), { color: '#b9d2ef', gain: .3 }); w.add(moon);
  // 竹里馆那一夜：月亮从竹子缝里下来，先照到琴（1），再照到他（2）
  const yue = w.lamp(QX + .55, height(QX, QZ) + 1.35, QZ - .25, 2.6, '#cfe2ff', 1, false), gl = F.shafts([[-.3, .1, .34], [.05, -.2, .26], [.4, .15, .3]].map(([a, b, wd]) => [[QX + .3 + a - 3.4, height(QX, QZ) + 6.2, QZ + b - 4.4], [QX + .3 + a, height(QX, QZ) + .3, QZ + b], wd, .9]), { color: '#d4e4fb', gain: .42 }); w.add(gl); yue.on = gl.on = 0; let yt = 0, yk = 0; w.api = { ...(w.api || {}), yue(g, n) { yt = +n; } };
  w.onUpdate((t, dt) => { yk += Math.max(-dt * .8, Math.min(dt * .45, (w.isNight ? yt : 0) - yk)); const a = Math.min(1, yk), b = Math.max(0, yk - 1); yue.on = a * (.75 + b * .5); gl.on = a; yue.p.set(QX + .6 - b * .1, height(QX, QZ) + 1 + b * .75, QZ - .3 + b * .1); });
  const pool = w.lamp(...(() => { const [x, z] = onStone(0, .9); return [x, top + 1.1, z]; })(), 5.2, '#ffc06a', .62, false), run = w.lamp(SX, top + 1, SZ, 6.5, '#ffbf72', .5, false); pool.on = run.on = 0;
  const api = { p: null, on: null, at: .3, k: 0, hold: .3, head: () => uH.value }; w.api = { ...(w.api || {}), light: api, guang(g, n) { gp = isNaN(+n) ? null : +n; if (gp == null) api.p = null; } /* 剧本叫光走过来：@api guang 1，用完 none */, stone: { x: SX, z: SZ, yaw: SA, top, at: onStone } }; let gp = null; let still = 0; const last = new T.Vector3(), C = new T.Vector3(SX, top, SZ);
  w.onUpdate((t, dt) => {
    dt = Math.max(0, Math.min(.1, dt || 0)); const dusk = w.timeName === 'dusk', g = w.app, f = g.state?.flags || {}, pl = g.pl?.pos; if (pl) { const mv = last.distanceTo(pl) > .02; last.copy(pl); still = mv ? Math.max(0, still - dt * 2) : still + dt; }
    // 自己走：黄昏里，人在石头附近站住了它才肯过来；鹿走了以后它就到了；诗写完，它慢慢退回去
    if (gp != null) api.p = Math.min(gp, (api.p ?? api.at) + dt * .28);
    const by = pl && pl.distanceTo(C) < 13, gone = f.c3_poem && !f.c3_last_on, to = api.p ?? (gone ? .12 : f.c3_last_on ? 1 : f.c3_deer ? 1 : api.hold > .3 ? api.hold : by ? Math.min(.95, .3 + still / 55) : .3);
    api.at += Math.max(-dt * .12, Math.min(dt * (api.p != null ? 9 : f.c3_last_on ? .035 : .085), to - api.at)); const want = api.on ?? (dusk ? (gone ? .28 : 1) : 0); api.k += (want - api.k) * Math.min(1, dt * 1.4);
    const H = lerpH(api.at); uH.value = H; uOn.value = api.k; for (const m of beams) { const d = m.s - H; m.on = api.k * (d < -1.6 ? 0 : (.3 + .7 * Math.exp(-Math.pow(Math.max(0, d) / 5.5, 2))) * smooth(-1.6, .8, d)); }
    pool.on = api.k * smooth(.86, 1, api.at); { const s = Math.max(1, H + 1.4), x = SX + LX * s, z = SZ + LZ * s; run.p.set(x, height(x, z) + .9, z); run.on = api.k * (1 - pool.on * .6) * .8; }
    const d = w.timeName === 'day' ? 1 : w.timeName === 'sunset' ? .8 : w.timeName === 'morning' ? .5 : 0; dayS.on += (d - dayS.on) * Math.min(1, dt * 2); moon.on += ((w.isNight ? 1 : 0) - moon.on) * Math.min(1, dt * 2);
  });
}
const lerpH = (p) => 40 * Math.pow(Math.max(0, 1 - p), 1.25) - .55 * p;
function shots(w, { s, h, sh, near, onStone, hut, fy, top }) {
  const o3 = (l, f, u) => { const [x, z] = onStone(l, f); return [x, top + u, z]; }, H3 = (lx, lz, u) => { const [x, z] = hut(lx, lz); return [x, fy + u, z]; };
  sh('start wide', [5.6, 65.5, 4.6], [-.6, 34, 3.4], 50);
  sh('zhuli wide', [22.6, 12.8, 3.1], [33.6, 4, 1.5], 50); sh('path wide', [11.4, 18.6, 2.6], [20.5, 13.2, 1.9], 48);
  s['hut near'] = [H3(-1.15, 2.95, 1.5), H3(.55, -1, .82), 60]; s['window near'] = [H3(6.2, 2.7, 1.1), H3(3.7, .1, .35), 40]; s['window wide'] = [H3(8.6, 6.8, 2.2), H3(2.4, 0, 2.6), 52];
  s['ww hands'] = [h(31.05, 8.05, .98), h(29.55, 7.15, .3), 36];
  s['cup hands'] = [h(31.3, 7.1, 1.05), h(30.05, 8.35, .35), 34];
  sh('stream mid', [9.6, 15.2, 1.7], [2.6, 10.8, .1], 46);
  sh('peidi wide', [-4.6, -23.6, 3], [-12.6, -30.6, 1.2], 48); sh('fence wide', [-3.2, -16.2, 3.3], [-14.6, -22.6, 1], 48); sh('fence mid', [-6.4, -17.4, 1.9], [-13.2, -21.8, .8], 44); sh('fence near', [-8.2, -18.9, 1.45], [-12.6, -21.6, .75], 42); sh('tracks near', [-7.6, -23.7, 1.25], [-9.1, -25.3, 0], 40);
  sh('pine mid', [31.8, -33.2, 2.5], [37, -41.6, 2.1], 50); sh('pine near', [35.2, -34.4, 1.7], [37.7, -40.6, 1.1], 46);
  s['stone wide'] = [o3(-1.5, -6.4, 1.9), o3(.15, 5, .35), 44]; s['stone near'] = [o3(-2.3, 2.6, 1.25), o3(.15, -.05, -.1), 42]; s['deer mid'] = [o3(.1, -2.75, 1.4), o3(.3, 9.6, .62), 30];
  s['cup2 jin'] = [h(30.98, 8.35, .95), h(29.92, 7.86, .4), 40];
  sh('pine_m jin', [36.62, -40.5, .62], [36.07, -41.06, .02], 36);
  s['deer_a lai'] = [o3(0, -3.3, 1.35), o3(.1, 5, .1), 42]; s['deer_s jin'] = [o3(-.35, 3.7, .7), o3(0, .1, .62), 40];
  s['stone lin'] = [o3(-.2, .5, .5), o3(.1, 9, .15), 46]; s['stone tai'] = [o3(.35, 1.9, .5), o3(-.05, .45, -.05), 38];
  s['stone zuo'] = [o3(1.5, 2, .95), o3(.95, .25, 0), 38]; s['stone you'] = [o3(-1.1, 1.9, .75), o3(-.95, .1, 0), 40];
  sh('listen yin', [20.16, -3.9, 1.7], [26.4, 4.2, 1], 40); sh('qin xiang', [27.9, 3.15, 1.35], [26.75, 4, .72], 38); sh('qin xiao', [28.5, 6.6, .95], [26.3, 4.1, 1.55], 46);
  const g = (n, f) => Object.defineProperty(s, n, { configurable: true, enumerable: true, get: f });
  // 坐在石头上的两个人：从光来的那边看他们的脸
  g('wangwei~me near', () => near('wangwei', 'seat_l', 1.6) && near('me', 'seat_r', 1.6) ? [o3(-.9, 3.9, .75), o3(.05, .2, .72), 34] : undefined);
  g('me mid', () => w.isNight && near('me', 'listen', 2) ? [h(20.6, 17.2, 2.1), h(24.4, 10.4, 1.15), 40] : undefined);
}
