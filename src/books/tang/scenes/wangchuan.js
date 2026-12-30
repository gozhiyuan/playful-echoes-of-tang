// 辋川：西面一片大湖，溪水从北林来，过三块木板的小桥入湖；溪东竹里馆，溪北鹿柴深林与青苔石，东北坡上一棵老松。
// w.api.shafts.on：null=自动（白天淡淡几缕；黄昏在青苔石旁坐久了，返景入林），也可直接写 0..1 接管。
import { villagers } from './_folk.js';
import * as F from './_flora.js';
import * as A from '../../../engine/arch.js';
import { wangchuanEras, wangchuanPoints, useHeight, avenue } from './wangchuan_eras.js';
const LAKE = { x: -64, z: 8, rx: 46, rz: 37 };
export default {
  id: 'wangchuan',
  times: {
    day: { sun: [-.5, .68, .5], fog: [34, 175, 8, .75], mist: '#e6e6d8', top: '#a7bfba', low: '#ece8d6', sunCol: '#fff7e0', shade: '#879a9c' },
    dusk: { sun: [-.86, .25, -.3], sunCol: '#ffd9a0', shade: '#75808a', mist: '#e2c9a0', top: '#93a0a4', low: '#ecc58e', fog: [34, 185, 9, .7], disc: .05 },
    night: { fog: [30, 180, 9, .7], moonDir: [-.75, .36, -.25] },
    dawn: { fog: [26, 160, 11, .85], mist: '#eadfce' },
  },
  build(w) {
    const { N } = w, { fbm, smooth, ridge, PIG, lerp } = N;
    // ---------- 地形 ----------
    const st = F.curve([[20, -92], [14, -72], [16, -52], [11, -34], [15, -18], [12, -4], [5, 8.5], [-6, 16], [-19, 19], [-30, 17]]);
    const path = F.curve([[6, 74], [3, 60], [0, 46], [3, 33], [5.5, 21], [3.2, 16.6], [-3.3, 7.9], [-7, 0], [-6, -12], [-3, -25], [1, -36]]);
    const path2 = F.curve([[5.5, 21], [13, 17], [21, 13], [28, 9]]), path3 = F.curve([[30, 1], [27, -10], [25, -22], [29, -33], [36, -40]]);
    const elli = (x, z) => Math.hypot((x - LAKE.x) / LAKE.rx, (z - LAKE.z) / LAKE.rz) + (fbm(x * .045 + 3, z * .045, 3) - .5) * .32;
    const base = (x, z) => 1 + Math.max(0, 16 - z) * .028 + smooth(6, 40, x) * 1.2 + smooth(20, 60, z) * .8;
    const wy = (x, z) => lerp(base(x, z) - .5, .0, smooth(2, -15, x));
    const pathD = (x, z) => Math.min(path.dist(x, z), path2.dist(x, z), path3.dist(x, z));
    const raw = (x, z) => {
      const e = elli(x, z); let h = base(x, z) + (fbm(x * .06, z * .06, 3) - .5) * 2.2;
      h += smooth(46, 74, x + fbm(z * .05, 2, 3) * 14) * 30 * (.55 + .7 * ridge(x * .03, z * .03, 3)) + smooth(-60, -92, z + fbm(x * .05, 7, 3) * 14) * 30 + smooth(70, 96, z + (fbm(x * .06, 5, 3) - .5) * 14) * 20 * smooth(-2, 14, Math.abs(x - 6) + 8);
      h += smooth(17, 5, Math.hypot(x - 37, (z + 42) * 1.05)) * 5.2;                                   // 松坡
      h += smooth(7, 2, Math.hypot(x - 46, z + 18)) * 1.2;
      h = lerp(h, base(x, z) + .15, smooth(12, 7, Math.hypot(x - 33, z - 5)));                          // 竹里馆平地
      h = lerp(h, base(x, z) + .1, smooth(8, 4, Math.hypot(x - 0, z + 38)));                            // 青苔石一带
      const pd = pathD(x, z); h = lerp(h, base(x, z) + (h - base(x, z)) * .45, smooth(3.5, 1, pd) * .7) - smooth(1.6, .5, pd) * .1;
      h = lerp(-2.6, h, smooth(.9, 1.1, e)); const d = st.dist(x, z), bw = 1 + .35 * fbm(x * .2, z * .2, 2);
      if (e > .95) h = lerp(Math.min(h, wy(x, z) - .95), h, smooth(1.1 * bw, 3.7 * bw, d)); return h;
    };
    const SIZE = 200, SEG = 172, height = F.bake(raw, SIZE, SEG);
    w.setTerrain({ size: SIZE, seg: SEG, height, nav: 78, color: (x, z, h, sl) => {
      const n = fbm(x * .1 + 9, z * .1, 3), n2 = fbm(x * .35, z * .35, 2), pd = pathD(x, z), forest = smooth(-12, -34, z) * smooth(24, 6, x) * smooth(-62, -40, x);
      let c = N.mixc('#a8bd8c', '#c3c68f', n * 1.3); c.lerp(N.mixc('#8fb09a', '#9fb98a', n2), .4); c.lerp(N.mixc('#a08f66', '#84925f', n * 1.4 + (n2 - .5) * .6), forest * .72); c.lerp(N.mixc('#c9b27c', '#a8aa72', n2), smooth(18, 8, Math.hypot(x - 33, z - 5)) * .5);
      c.lerp(N.mixc('#d9caa4', '#c9b78f', n2), smooth(1.7, .7, pd + (n2 - .5) * 1.2) * .8); c.lerp(N.mixc('#b6ab88', '#8f9b7c', n), smooth(.2, .5, sl)); c.lerp(N.mixc('#a99c78', '#8f8a6c', n2), smooth(1.12, .95, elli(x, z)) * .8); return '#' + c.getHexString(); } });
    w.bounds((x, z) => Math.hypot(x * .92, z - 2) < 76 && elli(x, z) > 1.035 && st.dist(x, z) > 1.75 && !(st.dist(x, z) < 6 && height(x, z) < wy(x, z) - .4) && height(x, z) < base(x, z) + 9);
    // ---------- 水 ----------
    w.add(N.water({ w: 150, d: 110, x: -85, z: 8, y: 0, seg: 110, flow: [.12, .05], depth: (x, z) => x < -99 ? 2.5 : -height(x, z), deep: '#6f9a97', shallow: '#c2d2bd', lines: .55, rough: .5 }));
    w.add(F.streamWater(st, 3.4, wy, height, { flow: [-.45, .9], deep: '#6d9a90', shallow: '#bcd0b8' }));
    // ---------- 山 ----------
    const pk = [], M = (x, z, h, r, seed, o = {}) => pk.push(N.peak({ h, r, seed, p: 1.55, fold: .3, seg: 64, rows: 34, foot: '#b9bd93', mid: '#7fa487', top: '#5e8a94', ...o }).toNonIndexed().translate(x, -3, z));
    M(66, -58, 42, 34, 11); M(16, -112, 50, 40, 12); M(-46, -98, 34, 34, 13); M(84, 12, 40, 34, 14); if (w.v2) M(-92, -112, 52, 40, 15); else M(-96, -84, 50, 40, 15); M(48, 92, 30, 32, 16); M(-34, 104, 28, 34, 17, { p: 1.4 });
    M(-138, w.v2 ? -24 : -36, 34, 34, 18, { p: 1.35 }); M(-150, 38, 44, 44, 19, { p: 1.4 }); w.add(N.mesh(pk, N.rockMat(), { cast: false }));
    w.add(N.farHills({ layers: 5, r0: 165, r1: 430, h: 62, seed: 8, color: '#6b9093', sharp: .8 }));
    w.add(N.puffs({ n: 44, at: [-70, 8.5, 4], spread: [34, 1.6, 34], size: [8, 14], rise: .01, alpha: .3, life: 30, drift: [.4, .1], seed: 3 }));   // 湖上雾
    w.add(N.puffs({ n: 24, at: [10, 17, -86], spread: [70, 5, 14], size: [18, 36], rise: .03, alpha: .34, life: 28, drift: [.5, 0], seed: 6 }));       // 山腰云
    w.add(N.puffs({ n: 16, at: [-10, 4.6, -46], spread: [28, .6, 18], size: [4, 6.5], rise: .01, alpha: .16, life: 22, drift: [.25, .1], seed: 9 }));     // 林中薄霭
    // ---------- 地点 ----------
    const p = (n, x, z, d, y) => w.point(n, x, z, d, y);
    p('start', 2.6, 58, 184); p('stream', 7.4, 12.2, 232); p('bridge', 0, 12.4, 216); p('bamboo', 31.8, 5.6, 75); p('wangwei', 29.4, 6.9, 82); p('wangwei_b', 30.6, 9.2, 205);
    p('lake', -15.2, -4, 262); p('lake_edge', -20.65, -.85, 300); p('lake_w', -22.3, .1, 120, 0); p('moss', .4, -38, 262); p('deep', -14, -45, 235); p('deer', -9.5, -27.5, 60); p('peidi1', 45.5, -17, 262); p('peidi2', -27, 48, 40); p('peidi3', -32, -50, 60); p('woodcutter', -26.5, -43.5, 220); p('pine', 35.2, -39.4, 145); p('exit', 30, 50, 210);
    if (w.v2) { useHeight(height); wangchuanPoints(w); }
    // ---------- 树木 ----------
    const slope = (x, z) => Math.abs(height(x + 1, z) - height(x - 1, z)) + Math.abs(height(x, z + 1) - height(x, z - 1));
    const land = (x, z) => elli(x, z) > 1.07 && st.dist(x, z) > 3.4, clear = (x, z, k = 2.4) => land(x, z) && pathD(x, z) > k && !w.blocked(x, z, .8);
    const grove = (x, z) => smooth(20, 13, Math.hypot((x - 34) * .9, z - 6)) * smooth(7.2, 8.6, Math.hypot((x - 32.5) * .82, z - 5.6));
    const inForest = (x, z) => smooth(-13, -24, z) * smooth(9, 5, x) * smooth(-58, -48, x);
    const glade = (x, z) => Math.min(Math.hypot(x + .5, z + 38), Math.hypot((x + 9) * .9, z + 28), Math.hypot(x + 14, z + 45) * 1.1);
    const plant = (geos, n, seed, R, f, o, r = .4, cell = 90, so) => geos.forEach((g, i) => { const pl = w.places(n, seed + i * 7, R, f, o); F.scatterC(w, g, N.foliageMat(), pl, so, cell); if (r) pl.forEach((q) => Math.hypot(q[0], q[2]) < 80 && w.circle(q[0], q[2], r * q[4], 5)); return pl; });
    const cc0 = F.camClear(w, 7, 1.7);
    // 竹
    const bam = [1, 2].map((s) => F.bamboo(s, { color: ['#9dbb80', '#8bb08a', '#b3bf7f'][s - 1] }));
    plant(bam, 56, 31, 56, (x, z) => grove(x, z) * (cc0(x, z) && clear(x, z, 1.8) ? 1 : 0), { s: [.95, 1.4], gap: 1.25, keep: 2.2 }, .55, 60);
    plant(bam.slice(0, 1), 26, 38, 74, (x, z) => clear(x, z, 3) && Math.hypot(x - 45, z + 18) < 13 && Math.hypot(x - 45, z + 18) > 2.4 ? .9 : 0, { s: [.9, 1.3], gap: 1.5, keep: 1.9 }, .5);
    // 深林
    const tall = [1, 2].map((s) => F.tallTree(s, { h: 15 + s * 1.6, color: ['#7f9f6c', '#a3a35d', '#6f9478'][s - 1], bark: ['#6b5a4c', '#5d5348', '#74624f'][s - 1], r0: .42 + s * .05, crown: .48 }));
    plant(tall, 36, 51, 66, (x, z) => (inForest(x, z) && cc0(x, z) && clear(x, z, 2.2) && glade(x, z) > 5 && !(w.v2 && avenue(x, z)) ? .9 : 0), { s: [.8, 1.25], gap: 3.7, keep: 2.6 }, .62, 60);
    // 松、枫、杂木
    const pines = [1, 2].map((s) => N.tree('pine', s, { color: '#4f7f6c' })), maples = [1, 2].map((s) => N.tree('maple', s, { color: ['#c4603a', '#d39a45'][s - 1] })), leafs = [1, 2].map((s) => N.tree('leaf', s, { color: ['#9db077', '#c2b064'][s - 1] }));
    const cc = F.camClear(w), open = (x, z) => cc(x, z) && clear(x, z, 3.2) && !grove(x, z) && Math.hypot(x - 31.5, z - 5.6) > 13 && !inForest(x, z) && slope(x, z) < 2.6;
    plant(pines, 18, 41, 84, (x, z) => open(x, z) ? (z > 34 ? .5 : x > 44 || z < -55 ? .6 : .06) : 0, { s: [.8, 1.5], gap: 5, keep: 5 }, .4, 400);
    plant(maples, 9, 61, 70, (x, z) => open(x, z) && z < 50 ? .3 * smooth(.45, .6, fbm(x * .06, z * .06 + 4, 2)) : 0, { s: [.75, 1.1], gap: 7, keep: 4.5 }, .4, 400);
    plant(leafs, 14, 71, 76, (x, z) => open(x, z) ? .25 : 0, { s: [.8, 1.25], gap: 5.5, keep: 5 }, .4, 400);
    // ---------- 地被 ----------
    const T1 = [F.turf(1, { color: '#cfd9a6', color2: '#bccf9f' }), F.turf(2, { color: '#d9d3a0', color2: '#c4d3a2', h: .5, flower: '#f2ead2' })];
    const drift = (x, z) => smooth(.42, .62, fbm(x * .13 + 3, z * .13, 3));
    T1.forEach((g, i) => F.meadow(w, g, w.places(1400 - i * 600, 90 + i, 62, (x, z) => land(x, z) && slope(x, z) < 1.8 && pathD(x, z) > 1.1 ? .06 + .94 * drift(x + i * 30, z) * (inForest(x, z) ? .3 : 1) : 0, { s: [.7, 1.35], keep: .8, sink: .1 }), { ink: .22, cell: 110 }));
    const fernG = F.fern(1, '#a9c078', 1); w.scatter(fernG, N.foliageMat(), w.places(330, 95, 60, (x, z) => (inForest(x, z) || grove(x, z) > .3) && land(x, z) && pathD(x, z) > 1.3 ? smooth(.4, .6, fbm(x * .2, z * .2 + 8, 2)) : 0, { s: [.6, 1.3], keep: 1.3, sink: .03 }), { cast: false });
    const rd = F.reeds(1), shore = (x, z) => { const e = elli(x, z); return e > .955 && e < 1.05 && x > -80; };
    w.scatter(rd, N.foliageMat(), w.places(150, 96, 84, (x, z) => shore(x, z) && Math.hypot(x + 19, z + 3) > 6.5 ? .1 + .9 * smooth(.45, .6, fbm(x * .08 + 5, z * .08, 2)) : 0, { s: [.75, 1.25], keep: 2.2, sink: .1 }), { cast: false });
    w.scatter(F.turf(5, { h: .95, w: .9, color: '#d8c88d', color2: '#c3bd80' }), N.foliageMat(), w.places(210, 97, 60, (x, z) => { const d = st.dist(x, z); return d > 2.2 && d < 4 && z > -60 && Math.hypot(x, z - 12.4) > 3.4 && Math.hypot(x - 7, z - 12) > 2.6 ? .75 * drift(z, x) + .1 : 0; }, { s: [.7, 1.2], keep: 1.5, sink: .05 }), { cast: false });
    const lo = w.places(46, 98, 60, (x, z) => { const e = elli(x, z); return e > .72 && e < .95 && x > -48 && Math.hypot(x + 22, z + 3) > 5.5 ? smooth(.4, .6, fbm(x * .09, z * .09 + 30, 2)) : 0; }, { s: [.8, 1.3], keep: 2 }); lo.forEach((q) => { q[1] = .03; }); w.scatter(F.lotus(1), N.sharedMat(), lo, { cast: false });
    // ---------- 石 ----------
    const rk = [1, 2].map((s) => N.rock(s, { top: '#a9c196' }));
    rk.forEach((g, i) => { const pl = w.places(34, 20 + i, 66, (x, z) => { const d = st.dist(x, z); return d > 1.7 && d < 3.6 && z > -62 && Math.hypot(x, z - 12.4) > 3 ? .8 : inForest(x, z) && pathD(x, z) > 2.4 ? .1 : land(x, z) && pathD(x, z) > 2.6 && !grove(x, z) ? .025 : 0; }, { s: [.3, .95], sink: .08, foot: .55, gap: 1.4, keep: 1.8 }); w.scatter(g, N.rockMat(), pl); pl.forEach((q) => q[4] > .5 && w.circle(q[0], q[2], q[4] * .72, q[4])); });
    const big = (x, z, r, sy, s, o) => { const y = height(x, z); w.circle(x, z, r * .82, 3); return N.part(N.rock(s, { sy, ...o }), { color: '#fff', pos: [x, y + r * .12, z], scale: r, rot: [0, s * 1.3, 0] }); };
    const keepCol = (x, z, r, sy, s, o) => { const g = N.rock(s, { sy, ...o }); g.scale(r, r, r); g.rotateY(s * 1.3); g.translate(x, height(x, z) + r * .12, z); w.circle(x, z, r * .82, 3); return g; }; void big;
    w.add(N.mesh([[47.2, -19.4, 2.2, 1.2, 5], [43.4, -14.2, 1.5, .9, 6], [48.8, -15.4, 2.6, 1.4, 7], [41.6, -46.4, 1.9, .8, 8], [32, -45, 1.1, .7, 9], [-35, -52.4, 1.8, 1, 10], [-29.6, -53, 1.2, .8, 3], [-29.5, 50.4, 1.8, 1, 4], [9.6, -39.5, 1.6, .9, 2], [-17.4, -9.6, 1.3, .6, 12], [-13, -9.5, .9, .6, 13], [39, 47, 2.4, 1.3, 15], [23, 54.6, 2, 1.2, 16], [6.8, -34, 1, .7, 17]].map((a) => keepCol(...a)), N.rockMat()));
    // 青苔石：宽而平，可坐二人；半圈苔色更深
    { const mossTop = { top: '#a8b48a', mid: '#a5a48a', base: '#8f8870', detail: 3 }, g = N.rock(21, { sy: .42, ...mossTop }); g.scale(2.7, 2.1, 2); const h0 = height(-1.4, -38.6); g.translate(-1.7, h0 + .12, -39.2); const g2 = N.rock(22, { sy: .8, ...mossTop }); g2.scale(1.1, 1.2, 1); g2.translate(-3.6, h0 + .2, -41); const g3 = N.rock(23, { sy: .5, ...mossTop }); g3.scale(.7, .7, .7); g3.translate(1.2, h0 + .05, -40.4); if (!w.v2) { w.add(N.mesh([g, g2, g3], N.rockMat())); w.circle(-1.9, -39.7, 1.25, 1.1); w.circle(-3.6, -41, .9, 1.6); w.circle(1.2, -40.4, .5, .8); } }
    // 汀步
    w.scatter(F.slab(1), N.rockMat(), Array.from({ length: w.v2 ? 34 : 46 }, (_, i) => { const [x, z, tx, tz] = (i < 34 ? path.at(.1 + i * .0255) : path2.at((i - 33) / 13)); const s = .34 + .16 * fbm(i * 1.7, 3, 2), o = Math.sin(i * 2.4) * .28; return [x - tz * o, height(x, z) + .01, z + tx * o, i * 1.9, s]; }).filter((q) => st.dist(q[0], q[2]) > 2.6), { cast: false });
    // 竹里馆：一间茅屋，屋里几乎什么也没有；琴在竹下，两只杯子
    if (!w.v2) { const k = new A.Kit(w), deg = -62, a = deg * Math.PI / 180, hx = 36.4, hz = 3, at = (lx, lz) => [hx + lx * Math.cos(a) + lz * Math.sin(a), hz - lx * Math.sin(a) + lz * Math.cos(a)], fy = height(hx, hz) + .28;
      k.put(A.pc({ s: [N.box(7, .5, 5.6, { color: '#a9a08a', pos: [0, .03, 0], jitter: .2 }), N.box(6.6, .06, 5.2, { color: '#b08c62', pos: [0, .28, 0], jitter: .25 }), N.box(2.2, .16, .6, { color: '#b9b2a0', pos: [0, .08, 3.05] })], deck: [{ x: 0, z: 0, w: 7, d: 5.6, y: .3 }, { x: 0, z: 3.05, w: 2.4, d: .7, y: .16 }] }), hx, hz, deg);
      k.put(A.hut({ w: 5.8, d: 4.4, h: 2.55, open: true, seed: 3 }), hx, hz, deg, { y: fy }); w.ceils = [{ x: hx, z: hz, hw: 3.8, hd: 3.2, deg, y: fy + 2.0 }]; const put = (q, lx, lz, d = 0, dy = 0, o = {}) => { const [x, z] = at(lx, lz); k.put(q, x, z, deg + d, { y: fy + dy, ...o }); };
      put(A.bed({ w: 1.2, l: 2, quilt: '#b7ad92' }), -1.9, -.9); put(A.table({ w: 1.3, d: .55 }), 1.1, -.4); put(A.scrolls(4, 2), 1.4, -.4, 90, .36); put(A.incense({ s: .8 }), .7, -.4, 0, .37); put(A.mat(), 1.1, -1.2); put(A.bookshelf({ w: 1.1, h: 1.5, scrolls: .3 }), 2.2, -1.75);
      k.put(A.qintable(), 30.12, 6.88, 82); k.put(A.mat({ color: '#c2b07a', edge: '#6e7a5a' }), 29.4, 6.9, 82); k.put(A.mat({ color: '#c2b07a', edge: '#6e7a5a' }), 30.6, 9.2, 205); k.put(A.brazier({ s: .7 }), 28.7, 8.9); for (const [x, z] of [[29.7, 8.5], [29.95, 8.62]]) k.put([N.cyl(.05, .035, .08, { color: '#dfe3d6', pos: [0, .04, 0] }, 8)], x, z);
      k.put(A.fence({ l: 5, seed: 2 }), 25.4, 2.4, 70); k.put(A.fence({ l: 4, seed: 5 }), 26.6, 13, 20); k.put(A.stonelantern(), 27, 11.4); k.put(A.jar({ s: .9 }), ...at(-2.9, 2.5)); k.put(A.logs(7, { l: 1 }), ...at(3.9, .6), deg + 90);
      k.put(A.logs(10), -28.3, -42.2, 40); k.flush(); w.folk = villagers(w, 'wangchuan'); /* 第三章“空山”里要收起来 */ }
    // 小船：一根绳子，绳子多长它就转多大
    { const m = N.mesh(A.geo(A.boat({ l: 4.4, canopy: false, lit: false }))), px = -17.4, pz = -5.6, X = -22.6, Z = -4; w.add(m); w.onUpdate((t) => { const q = t * .06; m.position.set(X + Math.cos(q) * .7, .04 + Math.sin(t * .9) * .025, Z + Math.sin(q) * .9); m.rotation.set(Math.sin(t * .8) * .02, 1.9 + Math.sin(q) * .6, Math.sin(t * .7 + 1) * .03); }); w.add(N.mesh([N.cyl(.07, .09, 1.7, { color: '#75604c', pos: [px, height(px, pz) + .5, pz], rot: [.08, 0, .1] }, 6), F.limb([[px, height(px, pz) + 1.05, pz], [(px + X) / 2, .12, (pz + Z) / 2], [X + 1.2, .3, Z + .5]], [.018, .018], { color: '#c2ab7a' }, 4, 8)])); w.circle(px, pz, .2, 1); }
    // 不砍的那棵松：树心是空的，树根磨得发亮
    { const x0 = 37.4, z0 = -42.6, y0 = height(x0, z0), g = N.tree('pine', 12, { h: 9.5, layers: 9, color: '#477767' }); g.scale(1.15, 1.05, 1.15); const P = [g.translate(x0, y0 - .1, z0)]; for (const [a, l] of [[2.2, 1.9], [3.1, 1.5], [4.4, 1.8], [.4, 1.6], [1.3, 1.4]]) P.push(F.limb([[x0, y0 + .3, z0], [x0 + Math.cos(a) * l * .55, y0 + .1, z0 + Math.sin(a) * l * .55], [x0 + Math.cos(a) * l, y0 - .35 - l * .1, z0 + Math.sin(a) * l]], [.36, .22, .06], { color: a === 2.2 ? '#a08468' : '#6a5647' }, 6, 5)); P.push(N.ball(.24, { color: '#2e2621', pos: [x0 - .32, y0 + 1.15, z0 + .28], scale: [.8, 1.5, .8] }, 1)); w.add(N.mesh(P, N.foliageMat())); w.circle(x0, z0, .75, 5); w.add(N.mesh([N.cyl(.13, .09, .04, { color: '#dfe3d6', pos: [x0 - .75, y0 + .2, z0 + .75] }, 9), N.cyl(.09, .09, .02, { color: '#f4efe0', pos: [x0 - .75, y0 + .225, z0 + .75] }, 7)])); }
    // 鹿柴：一圈矮栅，门敞着
    if (!w.v2) { const P = [], cx = -17, cz = -48.5, R = 5.2, n = 26, wd = ['#8d7156', '#7c6450', '#9a8163']; let prev = null; for (let i = 0; i <= n; i++) { const a = i / n * 6.283 + .72, gate = Math.abs(Math.atan2(Math.sin(a - .86), Math.cos(a - .86))) < .3, r = R * (1 + .08 * Math.sin(a * 3)), x = cx + Math.cos(a) * r, z = cz + Math.sin(a) * r * .85, y = height(x, z); if (gate) { prev = null; continue; } P.push(N.cyl(.05, .07, 1.25, { color: wd[i % 3], pos: [x, y + .5, z], rot: [(fbm(i, 1) - .5) * .4, 0, (fbm(1, i) - .5) * .4] }, 5)); if (prev) for (const hh of [.42, .86]) P.push(F.limb([[prev[0], prev[1] + hh + .05, prev[2]], [x, y + hh + (i % 2) * .07, z]], [.038, .03], { color: wd[(i + 1) % 3] }, 4, 1)); prev = [x, y, z]; w.circle(x, z, .5, 1); }
      const hx = cx + Math.cos(.5) * R * 1.05, hz = cz + Math.sin(.5) * R * .92, hy = height(hx, hz); for (let k = 0; k < 5; k++) P.push(N.cyl(.032, .036, 1, { color: wd[k % 3], pos: [hx + .3 + k * .3, hy + .55, hz - .12 - k * .1], rot: [0, 0, .06] }, 4)); for (const hh of [.32, .82]) P.push(N.box(1.5, .06, .05, { color: wd[1], pos: [hx + .9, hy + hh, hz - .32], rot: [0, .32, 0] })); w.add(N.mesh(P)); }
    // 溪上三块板（桥）
    { const P = [], y0 = Math.max(height(3.2, 16.6), height(-3.2, 8)) + .12; for (let i = 0; i < 3; i++) P.push(N.box(.62, .13, 8.6, { color: ['#a08a6c', '#c2a57c', '#947e62'][i], pos: [(i - 1) * .68, (i % 2) * .02, 0], rot: [0, (i - 1) * .012, 0], jitter: .3 })); for (const z of [-1.9, 1.9]) { P.push(N.box(2.4, .16, .22, { color: '#7d6650', pos: [0, -.15, z] })); for (const x of [-.85, .85]) P.push(N.cyl(.09, .11, 2.2, { color: '#75604c', pos: [x, -1.1, z], rot: [0, 0, x * .08] }, 6)); } for (let i = 0; i < 6; i++) P.push(N.box(.03, .02, .03, { color: '#4b463f', pos: [-.16 + (i % 2) * .32, .1, -3.8 + (i >> 1) * 3.8] })); const ang = Math.atan2(6.5, 8.7); w.add(N.mesh(P, N.sharedMat(), { pos: [0, y0, 12.3], rotY: ang })); w.deck({ x: 0, z: 12.3, w: 2.1, d: 8.6, deg: ang * 180 / Math.PI, y: y0 + .07, force: true }); }
    // 水纹
    { const r = N.mulberry(77), a = [], b = []; for (let i = 0; i < 120; i++) { const [x, z, tx, tz] = st.at(.18 + r() * .76), o = (r() - .5) * 3.2; a.push([x - tz * o, z + tx * o, Math.atan2(tz, tx), 1 + r() * 2.2]); } for (let i = 0; i < 90; i++) { const x = -20 - r() * 42, z = -26 + r() * 66; if (elli(x, z) < .93) b.push([x, z, 1.57 + (r() - .5) * .3, 1.5 + r() * 3.5]); } w.add(F.inkWaves(a, wy), F.inkWaves(b, 0)); }
    // ---------- 光束 ----------
    if (!w.v2) {
    const D = [-.86, .27, -.3], shaftTo = (x, z, len, wd, s = 1) => { const y = height(x, z); return [[x + D[0] * len, y + D[1] * len * 1.25, z + D[2] * len], [x - D[0] * 1.5, y - .3, z - D[2] * 1.5], wd, s]; };
    const main = F.shafts([shaftTo(-1.6, -39, 30, 3.4, 1), shaftTo(-1.2, -38, 26, 1.5, .8), shaftTo(-3.4, -40.6, 28, 2.2, .7), shaftTo(-6, -36, 26, 1.7, .55), shaftTo(-9, -29, 24, 2.4, .6), shaftTo(-12, -43, 24, 2, .5), shaftTo(-16, -34, 22, 1.8, .45)], { gain: .5 });
    const dayS = F.shafts([[-20, -30, 3.2], [-11, -40, 2.6], [-27, -46, 3], [-3, -31, 2.2], [-16, -52, 3], [28, 2, 2.4], [35, 9, 2], [23, 8, 1.8]].map(([x, z, wd]) => [[x - 7, height(x, z) + 14, z + 7], [x, height(x, z) - .2, z], wd, .8]), { color: '#fff3cf', gain: .3 }); w.add(main, dayS);
    const pool = w.lamp(-1.7, height(-1.7, -39) + 2.4, -38.6, 7, '#ffc673', .5, false); pool.on = 0; let sit = 0;
    const api = { on: null, value: 0 }; w.api = { ...(w.api || {}), shafts: api };
    w.onUpdate((t, dt) => { const dusk = w.timeName === 'dusk', near = w.camera.position.distanceTo(main.mossPos) < 14; sit = dusk && near ? sit + dt : 0; const to = api.on ?? (dusk ? .22 + .78 * smooth(16, 34, sit) : 0); api.value += (to - api.value) * Math.min(1, dt * (api.on == null ? .8 : 6)); main.on = api.value; pool.on = api.value; const d = w.timeName === 'day' ? 1 : w.timeName === 'dawn' ? .5 : 0; dayS.on = dayS.on + (d - dayS.on) * Math.min(1, dt * 2); });
    main.mossPos = new w.THREE.Vector3(-1.5, height(-1.5, -38) + 1, -38); }
    w.amb = [{ id: 'stream', at: [2, 1, 12], r: 34 }, { id: 'stream', at: [13, 2, -34], r: 26 }, { id: 'lake', at: [-30, 0, 4], r: 34 }, { id: 'bamboo', at: [34, 3, 6], r: 22 }, { id: 'forest', at: [-14, 4, -42], r: 34 }];
    if (w.v2) wangchuanEras(w, { height, st, path, path2, path3, wy, elli, base });
  },
};
