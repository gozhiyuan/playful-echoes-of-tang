// 天姥：东鲁沙丘一个小院 ｜ 院子里那个人做的梦。两层共用一张地，梦里每样奇景底下都是院子里一件真东西：
//   水缸 = 镜湖（月亮）  梯子 = 青云梯  柴堆 = 熊  灶 = 龙泉  院门 = 洞天石扉
// 746 是院子，1 是梦。北是 -z。榻在西边檐下，楼在北，灶棚在东，院门在南墙偏东。
// 梦里：西南一大片水，北边楼的位置是一座崖，二楼平座那么高就是崖顶；从崖顶往东有坡道下到林子，林子南头是石门。
import * as K from '../../../engine/arch.js';
import * as T from 'three';
import { loadModel } from '../../../engine/actors.js';
import { crowd } from '../../../engine/crowd.js';
const PI = Math.PI, JAR = [-2.5, 6], GATE = [8, 13], LADX = 3, RX = 8.3;
const WOOD = { column: '#8f6c4c', beam: '#7c5b40', beam2: '#8a6a4a', door: '#77563c', lattice: '#6a4c38', plaster: '#dcc9a4', tile: '#6f7470', ridge: '#565c5a', gold: '#a08050', soffit: '#a88c66' };
const dreamNight = { sun: [-.35, .55, .6], sunCol: '#9fb4e6', shade: '#3d4a7c', fog: [20, 120, 6, .36], mist: '#5c6fa4', top: '#131a3c', low: '#4a5c94', cloud: .5, moon: 0, moonDir: [-.42, .36, .8], stars: 1, disc: 0 };
export default {
  id: 'tianmu', grade: [1.14, 1.09], eraNames: { 1: '梦里', 746: '天宝五载 · 东鲁' }, panels: { lake: 'lake_me', stair: 'stair_b', wood: 'wood_b', gate: 'gate_b' },
  times: {
    night: { sun: [-.42, .62, .55], sunCol: '#b4c2e0', shade: '#5b6890', fog: [22, 95, 5, .34], mist: '#5d6b86', top: '#1d2743', low: '#56648a', cloud: .3, moon: .035, moonDir: [-.42, .36, .8], stars: 1 },
    morning: { sun: [.8, .36, .3], sunCol: '#ffe8c4', shade: '#8f95b0', fog: [28, 130, 5, .3], mist: '#ecdcc2', top: '#9db6c6', low: '#f6dfbd', cloud: .5, moon: 0, stars: 0, disc: .03 },
    dawn: {}, dusk: {},
  },
  eraTimes: { 1: {
    night: dreamNight,
    // 半壁见海日：太阳刚从北边的海里出来，还湿着
    dawn: { sun: [-.34, .13, -1], sunCol: '#ffc58a', shade: '#6f6fae', fog: [34, 210, 5, .3], mist: '#f0b48e', top: '#5f78b8', low: '#ffc08a', cloud: .7, moon: 0, stars: 0, disc: .14 },
    // 青冥浩荡：日头和月亮都在
    dusk: { sun: [.3, .5, -.6], sunCol: '#fff6d8', shade: '#6f94bc', fog: [30, 170, 6, .3], mist: '#7fc0cc', top: '#1f5f96', low: '#a8e0d8', cloud: .5, moon: .05, moonDir: [-.5, .42, .75], stars: .5, disc: .05 },
  } },
  build(w) {
    const { N } = w, { fbm, smooth, lerp } = N, S = N.sharedMat(), mk = (p, o) => N.mesh(p, S, o), has = (c) => w.app.has(c), RM = N.rockMat();
    const at = (m, x, y, z, ry = 0, s = 1) => { m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); return m; };
    const kit = (g) => new K.Kit({ __proto__: w, add: (...o) => { g.add(...o); return o[0]; } });
    w.stepUp = .55; w.navC = .5; w.navR = 22; w.shots = {};
    // 楼：二楼平座的高，就是梦里崖顶的高
    const LOU = K.lou({ w: 8, d: 5, tiers: 2, h: 2.7, podium: .3, roof: 'xuanshan', over: 1.3, pad: .7, colors: WOOD, lit: true, front: 'wdw', bays: 3 }), H = LOU.balc?.[0]?.y || 4.4;
    // ---------- 地 ----------
    const shore = (x, z) => Math.max(1.7 - z, x - 4.4) + (fbm(x * .35 + 3, z * .35, 2) - .5) * 1.1;   // 梦里：>0 是岸
    const box = (x, z, a, b, c, d) => Math.max(a - x, x - b, c - z, z - d);
    const bump = (x, z) => (fbm(x * .3 + 2, z * .3, 2) - .5) * .12;
    const hy = (x, z) => bump(x, z) + smooth(0, 9, box(x, z, -14, 14, -10, 14)) * (.6 + 3 * fbm(x * .06 + 3, z * .06, 3)) - smooth(1.5, .4, Math.abs(x - 8)) * smooth(12.5, 14, z) * .1;
    const onStair = (x, z) => Math.abs(x - LADX) < 1.02 && z < -2.5 && z > -8.8, onRamp = (x, z) => Math.abs(x - RX) < .95 && z < .5 && z > -8.9;
    const hd = (x, z) => {
      const L = shore(x, z); let h = lerp(-1.1, .1 + bump(x, z), smooth(-1.1, .5, L));
      const pl = box(x, z, -1.4, 9.4, -13.2, -8.7) + (fbm(x * .7, z * .7, 2) - .5) * .5; h = Math.max(h, lerp(H - .02, h, smooth(-.15, .5, pl)));   // 崖顶
      if (z < -8.6 || x < -12.6 || z > 13) h = lerp(h, -2.2, smooth(.2, 3.4, Math.max(-13.4 - z, x < -1.6 ? -8.8 - z : -99, -12.8 - x)));   // 崖外是水
      h = lerp(h, -2.2, smooth(14.6, 16.5, z));
      const st = smooth(1.5, 1, Math.abs(x - LADX)) * smooth(-2.4, -2.6, z); if (st > 0 && z > -8.9) h = Math.max(h, lerp(h, Math.min(H, Math.max(0, (-2.6 - z) / 6.1) * H), st));
      const rp = smooth(1.7, .95, Math.abs(x - RX)); if (rp > 0 && z < .6 && z > -9) h = Math.max(h, lerp(h, Math.min(H, Math.max(0, (.4 - z) / 9.1) * H), rp));
      return h; };
    w.hf = (x, z) => w.era === 1 ? Math.max(hd(x, z), 0) : hy(x, z);
    // 飞过去以前，月亮没出来，水只到脚背的那一圈能走；飞过去以后，水托得住人
    const flew = () => !!has('flag.m_flew');
    w.bounds((x, z) => {
      if (w.era === 746) return box(x, z, -12.6, 12.6, -8.2, 12.5) < 0 || box(x, z, 6.9, 9.1, 12, 15.5) < 0;
      if (!flew()) return x < -1.5 && x > -12.2 && z > -7.4 && shore(x, z) > -3.4;
      return box(x, z, -12.2, 12.6, -7.6, 11.9) < 0 || box(x, z, -1, 9.1, -12.8, -7.5) < 0; });
    // ---------- 点位 ----------
    const p = (n, x, z, d = 0, y) => w.point(n, x, z, d, y);
    p('start', 5, 9.4, -132); p('bed', -8.6, -3, 90, .5); p('bed_up', -8.5, -2.72, 0, .5); p('bed_cat', -8.75, -2.95, 90, .78); p('bed_arm', -7.5, -2.25, -110); p('kid_a', -9.1, -2.1, 172); p('kid_b', -8.35, -2.05, -172);
    p('bed_kid', -7.05, -1.7, -125); p('bed_girl', -10, -1.6, 130); p('bed_guest', -5.6, -.7, -118); p('morning_me', -7.9, .1, 190);
    p('jar', ...JAR, 180); p('jar_top', ...JAR, 180, 1.93); p('jar_by', -1.05, 5.1, -120); p('jar_me', -3, 4.1, 14);
    p('shore', -4.4, 1); p('lake', -4.6, 3.2); p('lake_me', -6.6, -.3, 50); p('lake_w', -4.4, 4.4, 10); p('lake_edge', -5.2, 1.4, 14); p('lake_cat', -7.6, .7, 40); p('lake_b', -5, .5, 5); p('he', 2.7, 5.5, -24, .52); p('he_li', 4.75, 4.1, -56); p('he_me', 5.35, 3.1, -50);
    p('shoes', 5.15, -2.95); p('shoes_l', 4.7, -2.1, 160); p('shoes_me', 6.3, -2.2, -110); p('stair', LADX, -2.6); p('stair_me', 3.3, -1.5, 180); p('stair_b', 1.7, -1.3, 150); p('stair_up', LADX, -7.4, 180); p('sea_me', 1.7, -11.9, 170); p('sea_li', 3.2, -11.7, 190); p('ladder', LADX, -5); p('sea', 2.4, -12.2); p('xian', 8, 20, 180, 1);
    p('peach', 10.3, -7.2); p('peach_l', 9.1, -7.3, 95); p('peach_b', 11.2, -6.6, -120); p('peach_p', 11, -7.9, -50); p('peach_me', 12.1, -5.1, -140); p('sap', 12.1, -6.5); p('sap_b', 11.6, -6.1, 130);
    p('wood', 8.4, 3.2); p('wood_b', 7.2, 1.7, 110); p('pile', 11.3, 4.9, -90, .82); p('pile_l', 9.9, 6, -120); p('pile_me', 9.3, 4.4, 80); p('stove', 10.7, -1.6, 35); p('stove_out', 8.9, 1.6, 160); p('stove_me', 10, -.5, 90);
    p('gate', 8, 11.4); p('gate_b', 7.1, 9.7, 0); p('ygate', 8, 12); p('ygate_in', 8, 12.15, 180); p('ygate_p', 6.8, 11.4, 45); p('ygate_you', 7.9, 9.5, 0); p('ygate_push', 8, 11.75, 0); p('ygate_side', 9.7, 11.5, -100); p('xian_me', 8.7, 9.4, 0); p('laolu', 8.2, 11, 190); p('qin_p', 6.9, 10.4, 160); p('gate_in', 7.6, 9.8, 0); p('gate_go', 8, 11.9, 0); p('gate_me', 8.5, 8.9, 0); p('gate_far', 8.1, 15.2, 0);
    // 神仙落脚的云（比门槛低一点到高一点）
    p('xian_lu', 6.7, 18.6, 180, .9); p('xian_du', 9.6, 19.4, 190, 1.2); p('xian_he', 4.6, 23.5, 165, 3.1); p('xian_bird', 5.7, 23.7, 165, 3.1); p('xian_xm', 10.9, 21.5, 200, 1.7); p('xian_old', 8.4, 27, 180, 2.1); p('xian_hu', 11.6, 17.4, 209, 1.1);
    // ================= 院子 =================
    let lidY = null, leavesY = [], quilt;
    w.inEra(746, (G) => {
      G.add(N.terrain({ size: 70, seg: 90, cx: 0, cz: 2, height: hy, color: (x, z) => { const n = fbm(x * .2 + 9, z * .2, 3), n2 = fbm(x * .8, z * .8, 2), inn = smooth(1, -1, box(x, z, -13, 13, -9, 13)); const c = N.mixc('#a8a878', '#b8a878', n * 1.4 - .2); c.lerp(N.mixc('#dcc49a', '#c8ac80', n2), inn * .92); return '#' + c.getHexString(); } }));
      const k = kit(G); k.put(LOU, 3.5, -11.3, 0, { y: -.05 });
      const W = (l, x, z, d, o) => k.put(K.wall({ l, h: 1.9, t: .42, color: '#cdb288', seed: 3 + Math.abs(x), ruin: .12, ...o }), x, z, d, { y: hy(x, z) - .1 }); W(19.6, -3.2, 13, 0); W(3.6, 11.2, 13, 0); W(22, -13, 2, 90); W(22, 13, 2, 90); W(10.6, -7.8, -9, 0, { ruin: .05 }); W(4.8, 10.6, -9, 0);
      // 西厢、檐下的竹榻
      k.put(K.hut({ w: 6.4, d: 3, h: 2.5, seed: 4, straw: '#b59a62' }), -8.6, -6.6, 0, { y: 0 });
      { const q = [], wd = '#7a5c44'; for (const x of [-11.2, -8.6, -6]) q.push(N.cyl(.07, .09, 2.5, { color: wd, pos: [x, 1.25, -1.35] }, 7)); q.push(N.box(5.7, .13, .13, { color: wd, pos: [-8.6, 2.5, -1.35] })); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) q.push(N.kind(N.box(.52, .1, 1.35, { color: (i + j) % 2 ? '#b89c62' : '#9c8250', pos: [-11.5 + i * .53, 2.62 + (2 - j) * .27, -1.45 - (2 - j) * 1.02], rot: [.26, 0, ((i * 5 + j) % 3 - 1) * .05], jitter: .4 }), 'thatch')); G.add(mk(q)); for (const x of [-11.2, -6]) w.circle(x, -1.35, .12); }
      { const q = [], c = '#b3a55c', c2 = '#8f8344'; for (let i = 0; i < 14; i++) q.push(N.cyl(.035, .035, 2.3, { color: i % 2 ? c : N.mixc(c, c2, .35).getStyle(), pos: [-8.6, .46, -3.5 + i * .075], rot: [0, 0, PI / 2] }, 6)); for (const x of [-9.65, -8.6, -7.55]) for (const z of [-3.48, -2.54]) q.push(N.cyl(.045, .05, .46, { color: c2, pos: [x, .23, z] }, 7)); for (const z of [-3.5, -2.52]) q.push(N.cyl(.04, .04, 2.3, { color: c2, pos: [-8.6, .2, z], rot: [0, 0, PI / 2] }, 6)); q.push(N.box(2.1, .02, .92, { color: '#d2c184', pos: [-8.6, .505, -3.01], jitter: .3 }), N.cyl(.09, .09, .5, { color: '#7f8c9a', pos: [-9.5, .6, -3.02], rot: [PI / 2, 0, 0] }, 10)); G.add(mk(q)); w.box(-8.6, -3, 2.3, 1.05, 0, .6); w.deck({ x: -8.6, z: -3, w: 2.2, d: 1, y: .51, top: true }); }
      // 身上那床被子
      G.add(w.when('flag.tm_sleep && !flag.tm_woke', mk([N.ball(.5, { color: '#5f7f9a', pos: [-8.0, .6, -3.02], scale: [1.5, .72, .92], jitter: .2 }, 3), N.ball(.2, { color: '#d9cdb0', pos: [-8.68, .7, -3.02], scale: [.42, 1.1, 1.9] }, 2), ...[0, 1, 2, 3, 4].map((i) => N.box(.21, .34 + .05 * (i % 2), .035, { color: i % 2 ? '#5a7992' : '#6586a1', pos: [-8.36 + i * .19, .42 - .02 * (i % 2), -2.49 + .02 * (i % 2)], rot: [-.12, (i - 2) * .1, 0], jitter: .1 }))]), 746));
      // 包袱（三天了）、榻边的灯
      G.add(w.when('!flag.tm_done', mk([N.ball(.24, { color: '#6f7f9c', pos: [-7.25, .2, -3.05], scale: [1.2, .8, 1] }, 2), N.ball(.07, { color: '#5b6a86', pos: [-7.25, .42, -3.05] }, 1), N.tube([[-7.25, .42, -3.05], [-7.1, .52, -3], [-7.02, .44, -2.94]], [.03, .04, .02], { color: '#5b6a86' }, 5)]), 746));
      k.put(K.candle({ h: .55 }), -10.4, -3.3, 0, { y: 0 });
      // 水缸：比人还高。旁边一块踩脚的石头，一棵柿子树
      { const c = '#8d9a92', q = [new T.LatheGeometry([[.02, 0], [.62, 0], [.86, .35], [1, .95], [.93, 1.45], [.82, 1.68], [.94, 1.78], [.94, 1.86], [.8, 1.86], [.76, 1.62], [.02, 1.6]].map((v) => new T.Vector2(...v)), 26)].map((g) => N.part(g, { color: c, jitter: .2 })); for (const y of [.75, 1.2]) q.push(N.cyl(1.012 - Math.abs(y - .95) * .12, 1.012 - Math.abs(y - .95) * .12, .05, { color: '#77857f', pos: [0, y, 0] }, 26)); q.push(N.cyl(.78, .78, .02, { color: '#2a3450', pos: [0, 1.63, 0] }, 20)); G.add(at(mk(q), JAR[0], 0, JAR[1])); w.circle(...JAR, 1.02, 2);
        G.add(at(mk([N.cyl(.42, .5, .5, { color: '#a89f8c', pos: [0, .24, 0], jitter: .3 }, 8)]), JAR[0] - .35, 0, JAR[1] - 1.42)); w.circle(JAR[0] - .35, JAR[1] - 1.42, .42, .6);
        const lid = new T.Group(), rings = [...Array(7)].map((_, i) => N.cyl(.16 + i * .13, .16 + i * .13, .05 - i * .003, { color: i % 2 ? '#d8bc74' : '#bd9f58', pos: [0, .055 - i * .004, 0] }, 24)); rings.push(N.cyl(.07, .1, .1, { color: '#b0904c', pos: [0, .1, 0] }, 8)); lid.add(mk(rings)); lid.position.set(JAR[0], 1.86, JAR[1]); G.add(lid); lidY = lid;
        const glow = K.haloMesh([[JAR[0], 1.8, JAR[1], 1.9, '#dfe9ff']], .8); G.add(w.when('flag.m_moon && !flag.tm_woke', glow, 746)); G.add(w.when('flag.m_moon && !flag.tm_woke', at(new T.Mesh(new T.CircleGeometry(.36, 28).rotateX(-PI / 2), new T.MeshBasicMaterial({ color: '#fff8dc', fog: false })), JAR[0] + .12, 1.65, JAR[1] - .1), 746)); }
      { const t = N.mesh(N.tree('leaf', 5, { color: '#c08a48', h: 5.6 }), N.foliageMat()); G.add(at(t, -4.6, 0, 8.3, 1.1)); w.circle(-4.6, 8.3, .3); const r = N.mulberry(5), q = []; for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = .7 + r() * 1.9; q.push(N.ball(.085, { color: i % 4 ? '#e8762c' : '#d9592a', pos: [Math.cos(a) * d, 3 + r() * 1.9, Math.sin(a) * d] }, 1)); } for (let i = 0; i < 7; i++) q.push(N.ball(.08, { color: '#d9592a', pos: [-1.6 + r() * 3.6, .1, -1.8 + r() * 3] }, 1)); G.add(at(mk(q), -4.6, 0, 8.3)); }
      // 梯子靠着楼檐，当中一根横档朽了；檐上一只鸡
      { const q = [], c = '#8f7350', y0 = .02, z0 = -5.3, y1 = 3.55, z1 = -7.35, V = (t) => [lerp(z0, z1, t), lerp(y0, y1, t)], ang = Math.atan2(z1 - z0, y1 - y0); for (const s of [-1, 1]) q.push(N.box(.09, Math.hypot(y1 - y0, z1 - z0), .07, { color: c, pos: [LADX + s * .33, (y0 + y1) / 2, (z0 + z1) / 2], rot: [ang, 0, 0] })); for (let i = 1; i < 11; i++) if (i !== 5) { const [z, y] = V(i / 11); q.push(N.cyl(.03, .03, .7, { color: '#a58a62', pos: [LADX, y, z], rot: [0, 0, PI / 2] }, 6)); } G.add(mk(q)); w.box(LADX, -6.3, .9, 2.2, 0, 3);
        const [z, y] = V(5 / 11); G.add(w.when('!flag.m_stair', mk([N.cyl(.03, .02, .5, { color: '#5f4a38', pos: [LADX - .1, y - .05, z], rot: [.3, 0, PI / 2 + .35] }, 6)]), 746), w.when('flag.m_stair', mk([N.cyl(.035, .026, .98, { color: '#7a4a30', pos: [LADX + .04, y, z + .05], rot: [0, 0, PI / 2 + .1] }, 6), ...[-1, 1].flatMap((s) => [0, 1, 2].map((i) => N.cyl(.075, .075, .025, { color: '#cbb06a', pos: [LADX + s * .33 + (i - 1) * .035, y + s * -.03, z + .03], rot: [0, 0, PI / 2 + .3 * (i - 1)] }, 8)))]), 746)); }
      { const hen = w.app.book?.props?.hen?.(T, N, w.app); if (hen) { const g = new T.Group(); g.add(hen.isObject3D ? hen : N.mesh(hen, S)); g.position.set(LADX + 1.25, 3.42, -7.55); g.rotation.y = -.5; g.scale.setScalar(1.25); G.add(g); w.hen = g; } }
      // 灶棚、灶、药罐
      k.put(K.hut({ w: 5, d: 3.4, h: 2.35, open: true, seed: 8, straw: '#a98f58' }), 10.8, -1.3, -90, { y: 0, col: false }); w.box(12.6, -1.3, .3, 5, 0, 3);
      { const g = [N.box(1, .62, 1.5, { color: '#a88866', pos: [0, .31, 0], jitter: .3 }), N.box(.06, .3, .4, { color: '#2a1a14', pos: [-.5, .22, 0] }), N.cyl(.24, .24, .06, { color: '#3a302a', pos: [0, .64, .38] }, 12), N.ball(.2, { color: '#7d4b34', pos: [0, .8, -.28], scale: [1, .85, 1] }, 2), N.cyl(.1, .14, .07, { color: '#6d3f2c', pos: [0, .97, -.28] }, 10), N.cyl(.02, .025, .22, { color: '#7d4b34', pos: [-.24, .84, -.28], rot: [0, 0, PI / 2 - .5] }, 6)]; for (let i = 0; i < 5; i++) g.push(N.cyl(.035, .03, .5, { color: '#7a5a40', pos: [-.72, .05 + i % 2 * .05, -.2 + i * .1], rot: [0, .2 * (i - 2), PI / 2] }, 5)); G.add(at(mk(g), 11.8, 0, -2)); w.box(11.8, -2, 1, 1.5, 0, .7); G.add(K.haloMesh([[11.24, .24, -2, .75, '#ff8a3c']], .7)); }
      k.put(K.mat({ color: '#c3a868', edge: '#6b5a48' }), 10.7, -1.6, 0, { y: 0 }); k.put(K.jars(4, 6), 12.2, .2, 0, { y: 0 });
      { const steam = N.puffs({ n: 9, at: [11.8, 1.25, -2.28], spread: [.08, .2, .08], size: [.25, .6], rise: .5, color: '#f4efe2', alpha: .5, seed: 4, life: 3 }); G.add(w.when('!flag.tm_stovedone && !flag.tm_potoff', steam, 746)); }
      // 柴堆
      { const q = [], r = N.mulberry(7); for (let j = 0; j < 4; j++) for (let i = 0; i < 9 - j; i++) q.push(N.cyl(.1 + r() * .02, .1, 1.5, { color: ['#8a6a4e', '#9c7a58', '#75583f'][(i + j) % 3], pos: [10.42 + j * .1 + i * .21, .1 + j * .185, 4.9 + (r() - .5) * .16], rot: [PI / 2, 0, 0], jitter: .3 }, 7)); for (let i = 0; i < 4; i++) q.push(N.cyl(.05, .04, .9, { color: '#8a6a4e', pos: [9.9 + i * .1, .05, 6.7 + i * .12], rot: [PI / 2, 0, .4 * i] }, 5)); G.add(mk(q)); w.box(11.3, 4.9, 1.8, 1.55, 0, .8); w.deck({ x: 11.3, z: 4.9, w: 1.5, d: 1.4, y: .8, top: true, stand: true }); }
      // 院门：两扇，往里开
      { const q = [], wd = '#7a5c44'; for (const s of [-1, 1]) q.push(N.box(.26, 2.7, .26, { color: wd, pos: [8 + s * 1.3, 1.35, 13] })); q.push(N.box(3.1, .22, .3, { color: wd, pos: [8, 2.62, 13] }), N.box(2.4, .12, .3, { color: wd, pos: [8, .06, 13] })); for (const s of [-1, 1]) for (let i = 0; i < 7; i++) q.push(N.kind(N.box(.5, .1, 1, { color: i % 2 ? '#b89c62' : '#9c8250', pos: [6.55 + i * .485, 2.98, 13 + s * .42], rot: [s * .55, 0, 0], jitter: .4 }), 'thatch')); G.add(mk(q)); for (const s of [-1, 1]) w.circle(8 + s * 1.3, 13, .2);
        for (const s of [-1, 1]) { const g = new T.Group(); g.add(mk([0, 1, 2, 3].map((i) => N.box(.29, 2.25, .06, { color: i % 2 ? '#8f6d4e' : '#80603f', pos: [-s * (.15 + i * .295), 1.2, 0], jitter: .3 })).concat([.6, 1.85].map((y) => N.box(1.16, .1, .1, { color: '#6d5038', pos: [-s * .6, y, -.05] }))))); g.position.set(8 + s * 1.19, 0, 12.95); G.add(g); leavesY.push([g, s]); } const bar = mk([N.box(1.7, .13, .12, { color: '#5f4632', pos: [8, 1.22, 12.8] })]); G.add(w.when('!flag.m_gate && !flag.tm_bolt', bar, 746), w.when('!flag.m_gate', new T.Group(), 746, { x: 8, z: 13, r: .9 })); }
      G.add(w.when('flag.m_gate && !flag.tm_woke', K.haloMesh([[7.2, 1.7, 14, 1.5, '#ff9a4c'], [9, 1.6, 14.6, 1.5, '#ffb060']], .7), 746));
      // 东鲁诸公：提着灯笼等在门外
      { const wy = { __proto__: w, add: (...o) => { G.add(...o); return o[0]; } }, c = crowd(wy, { seed: 9, lanterns: 0, people: [[7.1, 14.3, 172, 'worker', 'look', 31], [8.7, 14.5, 190, 'elder', 'chat', 0], [7.8, 15.5, 180, 'gent', 'look', 31], [9.1, 15.9, 200, 'scholar', 'fold', 0], [6.9, 16.3, 165, 'worker', 'laugh', 31]].map(([x, z, deg, type, act, prop]) => ({ x, z, deg, type, act, prop, name: '来送行的', say: ['酒带了，人呢？', '说好了天亮走。', '小声点，还没醒。'] })) }); c.set(false); w.guests = c; }
      // 酒坛、琴（开门以后）
      { const kk = new T.Group(); const kq = kit(kk); kq.put(K.jar({ s: 1 }), 9.7, 10.4, 0, { y: 0, col: false }); kq.put(K.jar({ s: .85, color: '#6d5a4a' }), 10.1, 10.8, 0, { y: 0, col: false }); kq.flush({ halos: false }); kk.add(mk([N.box(1.22, .07, .24, { color: '#33231b', pos: [6.55, .16, 10.75], rot: [0, .5, 0] }), ...[0, 1].map((i) => N.box(.08, .13, .2, { color: '#57402f', pos: [6.55 + (i ? .42 : -.42) * .88, .065, 10.75 - (i ? .42 : -.42) * .48], rot: [0, .5, 0] })), ...[...Array(5)].map((_, i) => N.box(1.16, .006, .006, { color: '#e8dcc0', pos: [6.55 + (i - 2) * .018, .2, 10.75 + (i - 2) * .033], rot: [0, .5, 0] }))])); G.add(w.when('flag.m_gate', kk, 746)); }
      // 桃树苗：先靠在灶棚北头，后来种下
      const sap = (h) => mk([N.tube([[0, 0, 0], [.02, h * .5, .02], [-.02, h, 0]], [.022, .018, .008], { color: '#7d5a44' }, 6), ...[...Array(11)].map((_, i) => N.ball(.09, { color: i % 3 ? '#8fae5a' : '#a9c274', pos: [Math.sin(i * 2.4) * .16, h * (.45 + i * .055), Math.cos(i * 2.4) * .16], scale: [1.3, .35, .7], rot: [.3 * (i % 3 - 1), i, .2] }, 1))]);
      { const g = new T.Group(); g.add(sap(.86), mk([N.ball(.13, { color: '#6b4d38', pos: [0, .06, 0] }, 1)])); g.position.set(12.1, .02, -6.5); G.add(w.when('!flag.leave_peach', g, 746)); const m = new T.Group(); m.add(sap(.86), mk([N.ball(.42, { color: '#7a5a40', pos: [0, -.02, 0], scale: [1, .25, 1] }, 2)])); m.position.set(10.3, .02, -7.2); G.add(w.when('flag.leave_peach', m, 746)); w.sap = m; }
      // 石板路：门到榻，榻到楼
      G.add(N.pavers([[8, 11.8], [6.4, 7.6], [2.2, 3], [-2.4, 0], [-6.4, -.6]], hy, { width: 1.5, seed: 5, colors: ['#b0a48c', '#a2967f', '#beb196'] }), N.pavers([[1.4, 1.6], [2.4, -2.6], [2.6, -4.6]], hy, { width: 1.2, seed: 9, colors: ['#b0a48c', '#a2967f'] }));
      w.scatter(N.grassGeo('#a9a86a', .34), N.foliageMat(), w.places(300, 4, 13, (x, z) => (box(x, z, -12.4, 12.4, -8, 12.4) > -1.6 || fbm(x * .4, z * .4 + 3, 2) > .62 ? .6 : 0), { s: [.5, 1.1], keep: .7, gap: .2 }), { cast: false });
      { const pl = []; for (let i = 0; i < 26; i++) { const a = i / 26 * 6.28 + .1, r = 20 + (i * 7 % 5) * 2.4, x = Math.cos(a) * r, z = 2 + Math.sin(a) * r; if (Math.abs(x - 8) > 3 || z < 0) pl.push([x, hy(x, z) - .3, z, i, .8 + (i * 5 % 4) * .15]); } G.add(N.scatter(N.tree('leaf', 3, { color: '#b08a50', h: 7 }), N.foliageMat(), pl)); }
      G.add(N.farHills({ layers: 2, r0: 70, r1: 150, h: 14, seed: 6, color: '#6f7f96', y: -3 }));
      k.flush({ haloK: .4 }); w.lamp(-10.2, .9, -2.6, 5.5, '#ffb765', 1); w.lamp(11, .6, -1.9, 5, '#ff8a45', 1.1); const lg = w.lamp(8, 1.7, 13.6, 7, '#ffab58', 1.1, false), lm = w.lamp(JAR[0], 2.3, JAR[1], 6.5, '#cfdcff', 1.2, false);
      w.onUpdate(() => { const n = w.isNight ? 1 : .15; lg.on = has('flag.m_gate && !flag.tm_woke') ? n : 0; lm.on = has('flag.m_moon && !flag.tm_woke') ? n : 0; });
    });
    w.ceils.push({ x: -8.6, z: -2.4, hw: 3.2, hd: 1.4, y: 2.4 });
    // ================= 梦 =================
    let gate = [], M = null, X = null;
    w.inEra(1, (G) => {
      G.add(N.terrain({ size: 46, seg: 150, cx: 0, cz: -1, height: (x, z) => hd(x, z), color: (x, z, h, sl) => { const n = fbm(x * .3 + 5, z * .3, 3), n2 = fbm(x * .9, z * .9, 2); const c = N.mixc('#5f9088', '#4a7a92', n * 1.5 - .25); c.lerp(N.mixc('#8fc0a4', '#a9cfa8', n2), smooth(.1, .5, h) * smooth(.35, .1, sl) * .5); c.lerp(N.mixc('#5a6fa0', '#7f86b4', n2), smooth(.22, .5, sl)); if (h < .06) c.lerp(new T.Color('#c9c7d0'), smooth(.1, -.12, h) * .5); return '#' + c.getHexString(); } }));
      const wt = N.water({ w: 420, d: 420, x: 0, z: 0, y: 0, seg: 90, depth: (x, z) => Math.abs(x) < 22 && Math.abs(z) < 22 ? Math.min(2.4, Math.max(-.3, -hd(x, z)) * 2.4) : 2.4, flow: [.05, .12], deep: '#101a3a', shallow: '#33456e', foam: '#b9c8ea', lines: .5, alpha: .96, rough: .5 }); G.add(wt); M = wt.material.uniforms;
      // 远处的越地群山，从水里、雾里长出来；最高那一座是天姥
      for (const [x, z, h, r, s, c1, c2] of [[46, -40, 74, 24, 3, '#4f86a0', '#3f5f9a'], [22, -66, 44, 20, 5, '#5f9a9a', '#4a6fa4'], [78, -14, 58, 24, 7, '#4f7f9a', '#4a5f98'], [64, 30, 40, 18, 9, '#5f8f9a', '#5068a0'], [-52, -46, 30, 17, 11, '#6a93a8', '#5a70a8'], [36, 58, 34, 17, 13, '#5f8a9a', '#50649a']]) G.add(at(N.mesh(N.peak({ h, r, seed: s, foot: '#7f9ab0', mid: c1, top: c2, seg: 56, rows: 30 }), RM, { cast: false }), x, -3, z));
      G.add(N.farHills({ layers: 2, r0: 130, r1: 200, h: 17, seed: 8, color: '#5f76ae', y: -4 }));
      // 云海：北边崖外、群山脚下
      G.add(N.puffs({ n: 46, at: [2, 2.4, -29], spread: [32, .7, 7], size: [5, 11], rise: .06, color: '#dfe6f8', alpha: .5, seed: 13, life: 15, drift: [.35, 0] }), N.puffs({ n: 60, at: [6, 1.6, -52], spread: [70, 1.8, 18], size: [10, 24], rise: .1, color: '#d3dbf2', alpha: .5, seed: 3, life: 16, drift: [.5, 0] }), N.puffs({ n: 26, at: [40, 2, 4], spread: [16, 2, 40], size: [8, 18], rise: .1, color: '#bccaea', alpha: .3, seed: 6, life: 15, drift: [.3, .1] }));
      // 崖：青云梯两边、坡道底下、西岸和东岸之间的石梁
      const rk = (s, x, y, z, a, b = a, o = {}) => { const m = N.mesh(N.rock(s, { top: '#7fb0a4', mid: '#5f78a4', base: '#4f5f8a', ...o }), RM); m.scale.set(a, b, a); return G.add(at(m, x, y, z, s * 1.7, 1)), m.scale.set(a, b, a), m; };
      for (const [s, x, y, z, a, b] of [[1, .9, .8, -7.6, 1.5, 2.8], [2, -1.2, .6, -8.8, 1.7, 3.2], [3, 5.2, .9, -8.2, 1.5, 2.6], [4, 6.6, .4, -7.8, 1.1, 2], [5, 1.2, .2, -5.4, .75, 1.3], [6, 4.7, .3, -6, .8, 1.5], [7, 10.4, .3, -8.2, 1.6, 2.9], [8, 9.9, .2, -5.9, .8, 1.3], [9, -1.6, 3.6, -13, 1.5, 1.8], [10, 9.4, 3.4, -12.8, 1.6, 2]]) { rk(s, x, y, z, a, b); if (y < 2) w.circle(x, z, a * .75, 5); }
      for (const [s, x, z, a, b] of [[21, -.5, -6.6, 1.5, 3], [22, -.2, -4.2, 1.3, 2.4], [23, -.6, -2, 1.35, 3.1], [24, -.1, .1, 1.2, 2], [25, -.5, 1.9, .9, 1.1], [26, -12.6, -5, 1.6, 2.4], [27, -12.8, -1, 1.3, 1.5], [28, -8.6, -8.4, 1.9, 2.6], [29, -5, -8.6, 1.7, 3.2]]) { rk(s, x, .2, z, a, b); w.circle(x, z, a * .8, 5); }
      for (const [s, x, y, z] of [[2, -1.9, 1.6, -7.8], [5, -.4, 1.7, -2.2], [7, 9.7, 5.6, -12], [9, -.6, 5.2, -12.2], [4, -11.8, 1, -5.4]]) G.add(at(N.mesh(N.tree('pine', s, { h: 4.6, color: '#3f7f78' }), N.foliageMat()), x, y, z, s));
      // 青云梯：一级一级的青石，当中有一级是柴火棍
      { const n = 20, q = [], h0 = H / n, d = 6.1 / n; for (let i = 0; i < n; i++) if (i !== 9) q.push(N.box(1.86 - (i % 3) * .06, .24, d + .1, { color: ['#a9b8d0', '#97a8c6', '#b8c4d6'][i % 3], pos: [LADX + (i * 7 % 5 - 2) * .02, (i + 1) * h0 - .1, -2.6 - d * (i + .5)], jitter: .25 })); G.add(mk(q)); G.add(w.when('flag.m_stair', mk([N.cyl(.1, .075, 2.1, { color: '#8a5636', pos: [LADX, 10 * h0 - .05, -2.6 - d * 9.5], rot: [0, 0, PI / 2 + .06] }, 8), ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => N.cyl(.14, .14, .05, { color: '#d6bc74', pos: [LADX + s * .72 + (i - 1.5) * .06, 10 * h0 - .05, -2.6 - d * 9.5], rot: [0, 0, PI / 2 + .2 * (i - 1.5)] }, 9)))]), 1));
        G.add(w.when('!flag.m_stair', N.puffs({ n: 26, at: [LADX, 2.1, -5.7], spread: [1.3, .7, .8], size: [1.4, 2.6], rise: .05, color: '#e4e9f8', alpha: .62, seed: 9, life: 9, drift: [.05, 0] }), 1, { x: LADX, z: -5.6, r: 1.1 })); G.add(N.puffs({ n: 12, at: [LADX, 3.1, -7], spread: [2.6, .6, .8], size: [1.2, 2.4], rise: .08, color: '#dfe6f8', alpha: .2, seed: 12, life: 10, drift: [.12, 0] })); }
      // 谢公宿处：一间旧屋，门口一双木屐
      { const k = kit(G); k.put(K.hut({ w: 2.3, d: 1.7, h: 1.85, seed: 6, ruin: .22, straw: '#7f8a7a', lit: false }), 5.5, -4.5, 0, { y: .05 }); k.flush({ halos: false }); const clog = () => mk([N.box(.115, .025, .27, { color: '#a8744c', pos: [0, .085, 0] }), N.box(.11, .075, .03, { color: '#7d5238', pos: [0, .04, .075] }), N.box(.11, .075, .03, { color: '#7d5238', pos: [0, .04, -.075] }), N.tube([[-.045, .1, -.01], [0, .13, .06], [.045, .1, -.01]], [.008, .008, .008], { color: '#c9553a' }, 5)]); const g = new T.Group(); g.add(at(clog(), -.09, 0, 0, .12), at(clog(), .1, 0, .03, -.2)); g.position.set(5.15, .12, -2.95); G.add(w.when('!flag.tm_shoes', g, 1)); }
      // 小船：钓月亮的人
      { const g = new T.Group(), kk = kit(g); kk.put(K.boat({ l: 4.2, canopy: false, lit: false, color: '#5d4a4a' }), 0, 0, 0, { y: .12, col: false }); kk.flush({ halos: false }); g.position.set(2.45, 0, 4.8); g.rotation.y = -.42; G.add(w.when('flag.m_flew && !flag.tm_he_seen', g, 1)); w.boat = g; }
      // 林子：花靠着石头；熊蹲的石头，龙翻身的泉
      { const r = N.mulberry(17), pl = [], fl = []; const clear = (x, z, R) => Object.values(w.points).every((q) => (q.x - x) ** 2 + (q.z - z) ** 2 > R * R); let g = 0; const eye = [[6.6, 7, 3.7, 4.75], [5.8, 1.2, 11, 4.6], [7, 6.6, 8, 13], [7.6, 3, 11.3, 5], [7.9, 7, 10.8, 5], [8.3, 8, 8, 13], [5.6, 8.6, 8.1, 12.3], [6, 7.6, 8.2, 12.6]], see = (x, z) => eye.some(([a, b, c, d]) => { const t = Math.max(-.1, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / ((c - a) ** 2 + (d - b) ** 2))); return Math.hypot(x - a - (c - a) * t, z - b - (d - b) * t) < 1.45 || (z > 8.2 && Math.abs(x - 8) < 3.6); }); while (pl.length < 13 && g++ < 1500) { const x = 5 + r() * 8, z = 1.4 + r() * 10; if (shore(x, z) < .6 || !clear(x, z, 1.25) || pl.some((q) => Math.hypot(q[0] - x, q[2] - z) < 1.15) || see(x, z) || Math.abs(x - (7.6 + Math.sin(z * .7) * .9)) < .95) continue; pl.push([x, -.1, z, g, .62 + r() * .3]); w.circle(x, z, .26); } G.add(N.scatter(N.tree('pine', 6, { h: 7.4, color: '#2f6f72' }), N.foliageMat(), pl.filter((_, i) => i % 3)), N.scatter(N.tree('leaf', 4, { h: 6.4, color: '#4f8f8a' }), N.foliageMat(), pl.filter((_, i) => i % 3 === 0)));
        for (let i = 0; i < 70; i++) { const x = 4.6 + r() * 8.2, z = -.5 + r() * 12; if (shore(x, z) > .4 && clear(x, z, .7)) fl.push([x, 0, z, i, .28 + r() * .3]); } G.add(N.scatter(N.tree('bush', 5, { color: '#e79ac0', cell: 'blossom' }), N.foliageMat(), fl.filter((_, i) => i % 2)), N.scatter(N.tree('bush', 7, { color: '#8fd0d8', cell: 'blossom' }), N.foliageMat(), fl.filter((_, i) => i % 2 === 0))); }
      { rk(31, 11.4, .5, 5, 1.25, 1.5, { top: '#4f4a62', mid: '#3a3550', base: '#2c2840' }); rk(32, 10.9, 1.75, 4.6, .62, .6, { top: '#4f4a62', mid: '#3a3550', base: '#2c2840' }); for (const s of [-1, 1]) rk(33 + s, 10.8 + s * .1, 2.25, 4.6 + s * .4, .2, .24, { top: '#4f4a62', mid: '#3a3550', base: '#2c2840' }); w.circle(11.4, 5, 1.1); G.add(w.when('!flag.m_beast', K.haloMesh([[10.28, 1.86, 4.42, .22, '#ffd27a'], [10.24, 1.86, 4.78, .22, '#ffd27a']], 1.3), 1)); }
      { const m = N.water({ w: 3, d: 3, x: 11.8, z: -2, y: .14, seg: 14, depth: (x, z) => .7 - Math.hypot(x - 11.8, z + 2) * .55, flow: [.3, .3], deep: '#2f8f9a', shallow: '#8fd8cc', rough: 1.6 }); G.add(m); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; rk(40 + i, 11.8 + Math.cos(a) * 1.35, .05, -2 + Math.sin(a) * 1.35, .38 + i % 3 * .1, .35); } w.circle(11.8, -2, 1.3); G.add(w.when('!flag.m_beast', N.puffs({ n: 40, at: [11.8, 1.6, -2], spread: [.7, 1.4, .7], size: [.5, 1.3], rise: .7, color: '#d9f0ea', alpha: .5, seed: 7, life: 4 }), 1)); }
      // 石壁、石门
      for (const [s, x, a, b] of [[51, 4.4, 1.6, 3.8], [52, 6, 1.35, 4.8], [53, 10.1, 1.4, 4.9], [54, 11.7, 1.7, 5.6], [55, 13.4, 1.8, 4.6], [56, 3.2, 1.1, 1.9]]) { rk(s, x, 1.2, 13.4, a, b); w.circle(x, 13.4, a * .8, 6); } rk(57, 8, 6.4, 13.5, 2.9, 2.2); rk(58, 13.6, .6, 9.6, 1.4, 4); rk(59, 13.7, .6, 7, 1.5, 3.2); rk(60, 13.6, .5, 1.4, 1.3, 3.6);
      for (const s of [-1, 1]) { const g = new T.Group(), q = [N.box(1.62, 4.7, .5, { color: '#8fa0c0', pos: [-s * .81, 2.35, 0], jitter: .15 }), N.box(1.3, 4.2, .06, { color: '#7488b0', pos: [-s * .81, 2.35, -.27] }), N.cyl(.24, .24, .06, { color: '#5f7098', pos: [-s * .3, 2.1, -.31], rot: [PI / 2, 0, 0] }, 14), N.cyl(.14, .14, .1, { color: '#8fa0c0', pos: [-s * .3, 2.1, -.32], rot: [PI / 2, 0, 0] }, 12)]; for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) q.push(N.ball(.07, { color: '#a9b8d4', pos: [-s * (.36 + j * .42), .7 + i * .8 + (i > 1 ? .3 : 0), -.29] }, 1)); g.add(mk(q)); g.position.set(8 + s * 1.65, 0, 13.1); G.add(g); gate.push([g, s]); }
      const slit = K.haloMesh([[8, 1.2, 12.7, 1.1, '#bff0ff'], [8, 2.4, 12.7, 1.3, '#d8f6ff'], [8, 3.6, 12.7, 1, '#bff0ff']], .75); G.add(w.when('!flag.tm_gateopen', slit, 1)); w.box(8, 13, 3.4, .5, 0, 5);
      // 门里头：没有顶，也没有底。只有云和人
      X = new T.Group(); X.visible = false; G.add(X); { const cg = N.merge([[0, 0, 0, .62], [.52, -.05, .1, .42], [-.5, -.06, -.05, .45], [.2, -.08, .4, .36], [-.2, -.05, -.38, .38]].map(([x, y, z, r]) => N.ball(r, { color: '#f2f6fb', pos: [x, y - .28, z], scale: [1.2, .5, 1.1] }, 2)));
        const C = ['#e86f6a', '#f0a05a', '#f2d06a', '#8fc87a', '#6ab8c8', '#7f8fe0', '#b98ad8'], r = N.mulberry(23), ty = ['lady', 'maid', 'veil', 'scholar', 'elder', 'lady', 'gent'], P = []; for (let i = 0; i < 40; i++) { const row = i / 40, z = 21 + row * 26 + r() * 2.5, x = 8 + (r() - .5) * (9 + row * 26), y1 = .9 + row * 5.5 + r() * 1.6; P.push({ x, z, deg: 180 + (8 - x) * 2.5, type: ty[i % 7], act: ['fold', 'dance', 'look', 'bow', 'clap', 'fold'][i % 6], prop: 0, ca: C[i % 7], mute: 1, noblob: 1, y0: y1, _y: y1, _d: row * 5 + r() * 3 }); }
        const CM = N.solidMat({ tex: 'none', emissive: .28 }), cl = new T.InstancedMesh(cg, CM, P.length + 6), O = new T.Object3D(); cl.castShadow = false; cl.frustumCulled = false; X.add(cl); const wx = { __proto__: w, add: (...o) => { X.add(...o); return o[0]; } }; const cr = crowd(wx, { seed: 4, lanterns: 0, people: P, real: 2 }); cr.set(false); X.userData = { t: -1, cr };
        const still = ['xian_lu', 'xian_du', 'xian_he', 'xian_bird', 'xian_xm', 'xian_old'].map((n) => w.points[n]);
        w.onUpdate((t, dt) => { const U = X.userData; if (!X.visible) return; U.t += dt; cr.people.forEach((q, i) => { const k = Math.min(1, Math.max(0, (U.t - q._d) / 6)), e = 1 - (1 - k) ** 3; q.y0 = q._y + (1 - e) * 15 + Math.sin(t * .8 + i) * .08; O.position.set(q.x, q.y0, q.z); O.rotation.y = i; O.scale.setScalar(1.05); O.updateMatrix(); cl.setMatrixAt(i, O.matrix); }); still.forEach((q, i) => { O.position.set(q.x, q.y, q.z); O.rotation.y = i * 2; O.scale.setScalar(i === 2 || i === 3 ? 1.9 : 1.25); O.updateMatrix(); cl.setMatrixAt(cr.people.length + i, O.matrix); }); cl.instanceMatrix.needsUpdate = true; });
        X.add(N.puffs({ n: 60, at: [8, -1.4, 34], spread: [26, 1.2, 17], size: [6, 13], rise: .1, color: '#e9f6f4', alpha: .4, seed: 5, life: 14, drift: [.3, 0] }));
        // 老虎弹瑟，只会一个音
        const tg = new T.Group(); loadModel('tiger').then((m) => { if (m.missing) return; const mx = new T.AnimationMixer(m.root), A = Object.fromEntries(m.clips.map((c) => [c.name, mx.clipAction(c)])); A.pluck.setLoop(T.LoopOnce); A.pluck.clampWhenFinished = true; A.idle.play(); tg.add(m.root); X.userData.tiger = { mx, A, t: -1 }; }); tg.position.set(11.6, 1.1, 17.4); tg.rotation.y = PI + .5; tg.scale.setScalar(1.15); X.add(tg); const cg2 = N.mesh(cg, CM, { cast: false }); cg2.scale.setScalar(1.7); cg2.position.set(11.6, 1.12, 17.4); X.add(cg2); }
      const lb = w.lamp(LADX, 5.6, -10.6, 9, '#ffcf9a', .9, false), lk = w.lamp(-5, 2.6, 1.4, 9, '#9fb8f0', 1, false), lw = w.lamp(8, 3, 4.6, 9, '#a9d8e0', .8, false), lx = w.lamp(8, 3, 16.5, 12, '#e8fbff', .8, false), lh = w.lamp(3.6, 1.6, 5.4, 6, '#cfdcff', .8, false);
      w.onUpdate(() => { lb.on = w.timeName === 'dawn' ? 1 : .3; lk.on = lw.on = lh.on = 1; lx.on = X.visible ? 2 : .8; });
    });
    // ================= 会动的 =================
    let gk = 0, gt = 0, yk = 0, mk0 = -1, fw = null, sh = 0, fl = null; const V = (a) => new T.Vector3(...a);
    w.onUpdate((t, dt) => {
      // 月亮：缸盖一挪，梦里的水面跟着亮
      const mo = has('flag.m_moon') ? 1 : 0; if (mo !== mk0) { mk0 = mo; dreamNight.moon = mo ? .085 : 0; w._lit = null; } if (M) { const k = Math.min(1, dt * .9); M.uDeep.value.lerp(new T.Color(mo ? '#23407c' : '#0b1026'), k); M.uShal.value.lerp(new T.Color(mo ? '#6f94cc' : '#222e54'), k); }
      const f = flew(); if (f !== fw) { fw = f; w.navDirty = true; }
      if (lidY) { const on = mo && !has('flag.tm_woke'), k = Math.min(1, dt * 2.4); lidY.position.x += ((on ? JAR[0] + 1.28 : JAR[0]) - lidY.position.x) * k; lidY.position.y += ((on ? 1.05 : 1.86) - lidY.position.y) * k; lidY.rotation.z += ((on ? -1.2 : 0) - lidY.rotation.z) * k; }
      const g = has('flag.m_gate') ? 1 : 0; yk += (g - yk) * Math.min(1, dt * 1.6); for (const [o, s] of leavesY) o.rotation.y = -s * yk * 1.9;   // 往里开
      const xo = has('flag.tm_gateopen') && !has('flag.tm_woke'); if (xo && !gt) gt = 1; if (!xo) { gt = 0; if (X.visible) { X.visible = false; X.userData.cr.set(false); } } else if (!X.visible) { X.visible = true; X.userData.t = 0; X.userData.cr.set(true); }
      gk += ((gt ? 1 : 0) - gk) * Math.min(1, dt * 1.3); for (const [o, s] of gate) o.rotation.y = s * gk * 1.95; if (sh > 0) { sh -= dt; w.shake = Math.max(w.shake || 0, .3); }
      if (w.guests) { const v = !!has('flag.m_gate && !flag.tm_done'); if (w.guests.on !== v) w.guests.set(v); }
      if (w.hen) { const c = !!has('flag.tm_cock'); if (c && w.henT === undefined && w.app.runner?.busy) w.henT = 0; if (!c) w.henT = undefined; if (w.henT < 1.6) { w.henT += dt; w.hen.position.y = 3.42 + Math.abs(Math.sin(w.henT * 5.5)) * .42 * Math.max(0, 1 - w.henT / 1.6); } }
      if (w.boat) { w.boat.position.y = .03 * Math.sin(t * 1.1); w.boat.rotation.z = .02 * Math.sin(t * .9); }
      if (w.hen) w.hen.rotation.z = .03 * Math.sin(t * .7); { const G = X.visible && X.userData.tiger; if (G) { if (G.t >= 0) { const b = G.t; G.t += dt; if (b < .72 && G.t >= .72) w.app.audio?.sfx?.('pluck', .8); if (G.t >= 3) { G.t = -1; G.A.idle.reset().play(); G.A.idle.crossFadeFrom(G.A.pluck, .3); } } G.mx.update(dt); } }
      // 贴着水面朝月亮飞：D 是月亮的方向，R 是右手边。镜头三个角度：front 迎面偏侧，back 跟在后头看月亮，low 贴水仰看
      if (fl) { const L = fl; L.t += dt; const up = Math.min(1, L.t / 2.4), e = up * up * (3 - 2 * up), D = [-.465, .885], R = [-.885, -.465]; L.s += dt * 5.2 * e * Math.max(.12, 1 - L.s / 105); const P = (f, r, h) => [L.o[0] + D[0] * (L.s + f) + R[0] * r, h, L.o[2] + D[1] * (L.s + f) + R[1] * r], sway = (k) => .5 * Math.sin(L.t * .8 + k);
        L.e = e; for (const [o, f, r, h, tilt, k] of [[L.li, .5, sway(0), 1.05, 1.05, 0], [L.me, -1.5, 1.5 + sway(2), .75, .9, 2]]) if (o) { const q = P(f, r, h + .16 * Math.sin(L.t * 1.3 + k)); o.fly = true; o.path = null; o.pos.set(lerp(o._f0.x, q[0], e), q[1] * e, lerp(o._f0.z, q[2], e)); o.yaw = o.targetYaw = Math.atan2(D[0], D[1]) - .16 * Math.cos(L.t * .8 + k); o.g.rotation.order = 'YXZ'; o.g.rotation.x = tilt * e; o.g.rotation.z = -.16 * e * Math.cos(L.t * .8 + k); }
        const c = w.cam, [cp, lk, fv] = L.view === 'back' ? [P(-5.6, .2, 2.2), P(3, .7, 1.75), 50] : L.view === 'low' ? [P(2.2, -3.1, .55), P(-.35, .9, 1.4), 46] : [P(4.6, -1.9, 1.15), P(.2, .7, 1.3), 42]; c.mode = 'shot'; c.hold = 1; c.sp = V(cp); c.sl = V(lk); c.fov = fv; c.k = 40; if (L.cut) { L.cut = 0; w.cut(); } }
    });
    // 滑翔：抬头看前面，两条胳膊往后张着、不一样高，慢慢扇；一只脚拖在后头。叠在站姿上，骨头照身子的方向转
    const glide = (o, k) => { if (!o || o._wing) return; o._wing = 1; const u = o.update.bind(o), ax = new T.Vector3(), q0 = new T.Quaternion(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), B = (n) => o.bone(n), turn = (b, x, y, z, r) => { if (!b) return; ax.set(x, y, z).applyQuaternion(q2); q0.setFromAxisAngle(ax, r); b.parent.getWorldQuaternion(q1); b.quaternion.premultiply(q1.clone().invert().multiply(q0).multiply(q1)); b.updateWorldMatrix(false, true); };
      o.update = (dt, W) => { u(dt, W); const e = o.fly && fl ? fl.e || 0 : 0; if (e < .01) return; o.g.updateWorldMatrix(true, true); o.g.getWorldQuaternion(q2); const s = Math.sin(fl.t * 1.15 + k); turn(B('neck'), 1, 0, 0, -.34 * e); turn(B('head'), 1, 0, 0, -.42 * e); turn(B('chest'), 1, 0, 0, -.14 * e);
        for (const [n, d, r, back] of [['L', 1, .98 + .16 * s, .5], ['R', -1, .74 - .16 * s, .72]]) { turn(B('upperarm_' + n), 0, 0, 1, d * r * e); turn(B('upperarm_' + n), 0, 1, 0, d * back * e * .6); } turn(B('thigh_R'), 1, 0, 0, .2 * e); turn(B('shin_R'), 1, 0, 0, (.34 + .08 * s) * e); }; };
    const drop = () => { if (!fl) return; for (const o of [fl.li, fl.me]) if (o) { o.fly = false; o.g.rotation.x = o.g.rotation.z = 0; o.pos.y = 0; } fl = null; };
    w.api = { ...w.api,
      /** 梦里那头老虎拨一下弦，低头听 */ tiger() { const G = X.userData.tiger; if (!G) return; G.t = 0; G.A.pluck.reset().play(); G.A.pluck.crossFadeFrom(G.A.idle, .2); return new Promise((r) => setTimeout(r, 1500)); },
      // 一夜飞度镜湖月：两个人贴着水面绕湖飞，念多久飞多久；land 落到对岸
      fly(g) { const li = w.actors.get('libai'), me = g.pl; for (const o of [li, me]) if (o) { o._f0 = o.pos.clone(); o.path = null; } li?.setPose?.('idle'); me.setPose('idle'); glide(li, 0); glide(me, 1.9); fl = { t: 0, s: 0, li, me, o: li ? li.pos.toArray() : me.pos.toArray(), view: 'front', cut: 1 }; }, look(g, v) { if (fl) { fl.view = v; fl.cut = 1; } },
      land(g) { const L = fl; drop(); for (const o of [L?.li, g.pl]) o?.setPose?.('idle'); },
      rumble() { sh = 1.4; },
      sync(f) { if (!f.m_flew || f.tm_woke) { if (f.tm_woke) drop(); } },
    };
    // ---------- 机位 ----------
    Object.assign(w.shots, {
      'start wide': [[7.6, 3.4, 11], [-4.6, .9, -1.6], 46], 'stair wide': [[1, 1.9, 3.8], [3.5, 3, -9.5], 50], 'boqin mid': [[-4.6, 1.5, 2.6], [-2.5, 2, 6], 34], 'jar mid': [[-5.4, 1.75, 2.2], [-2.5, 1.55, 6], 40], 'jar top': [[-5.3, 1.7, 1.7], [-2.1, 1.75, 5.8], 46], 'bed pair': [[-5.2, 1.5, -1], [-8.4, .95, -1.5], 48], 'jar near': [[-3.6, 2.7, 4], [-2.3, 1.7, 6], 44], 'bed mid': [[-7, 1.5, -.6], [-8.6, .75, -3], 40], 'bed near': [[-7.4, 1.6, -1.6], [-8.75, .75, -3], 36], 'bed wide': [[-6.2, 1.5, .6], [-8.6, .8, -2.7], 40],
      'lake wide': [[-3.4, 1.9, -4.4], [-6.6, 2.1, 5], 50], 'shore mid': [[6.6, 1.6, 7], [3.7, .95, 4.75], 46], 'he mid': [[4.4, 1.2, 7.4], [2.7, 1, 5.5], 36], 'he near': [[4.1, 1.35, 6.3], [2.7, 1.12, 5.5], 30], 'stair mid': [[6.7, 1.2, -.8], [5.1, .45, -3.1], 38], 'sea wide': [[4.9, H + 1.75, -8.2], [2, H + 1.35, -16], 48], 'sea near': [[1, H + 1.5, -13.2], [3, H + 1.4, -11.6], 38],
      'ladder mid': [[5.9, 1.8, -2.4], [3, 2, -6.6], 46], 'pile wide': [[7.6, 1.5, 3], [11.3, 1, 5], 42], 'pile mid': [[7.9, 1.5, 7], [10.8, .95, 5], 40], 'stove mid': [[8.7, 1.4, -2.9], [11, .72, -1.1], 46], 'wood wide': [[5.8, 1.7, 1.2], [11, 1.3, 4.6], 52],
      'gate wide': [[7, 1.75, 6.6], [8, 2.6, 13], 50], 'ygate mid': [[5.6, 1.6, 8.6], [8.1, 1.1, 12.3], 42], 'ygate open': [[6, 1.7, 7.6], [8.2, 1.2, 12.6], 42], 'gate out': [[6.6, 1.7, 7.8], [8.1, 1.1, 14], 40], 'peach mid': [[8.2, 1.4, -4.3], [10.6, .75, -7.4], 44], 'peach wide': [[7.7, 1.55, -4.4], [10.7, .9, -7.4], 50], 'sap near': [[10.2, 1.1, -5], [11.9, .55, -6.4], 38], 'xian wide': [[8, 1.9, 12.3], [8, 4.2, 26], 60], 'xian face': [[8.2, 1.7, 13.8], [8.1, 2.1, 20], 40],
    });
  },
};
