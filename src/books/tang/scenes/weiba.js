// 卫八家：路边一棵槐树、一道土墙、一畦韭菜、三间草堂。另有秦州客舍、枫林（梦），各在一角，去到那儿才显形。
// 两层：759 春雨夜 ｜ 739 二十年前，同一个院子。墙、门、井、檐柱两层位置一样；树粗了，墙塌了一角，屋顶补过。
// 北是 -z。路从南边来（z 大），门在 z=9，堂屋在 z=-3.5 以北。
import * as K from '../../../engine/arch.js';
import * as F from './_flora.js';
import * as T from 'three';
import { rawMat, STDVERT } from '../../../engine/paint.js';
const IN = [44, -30], DR = [-44, -34], Y0 = .32;   // 客舍、枫林的中心；堂屋地面高
const night = { sun: [.35, .62, .5], fog: [16, 74, 5, .42], shade: '#46536f', sunCol: '#8fa3c4', mist: '#6f7f92', top: '#3a475e', low: '#6b7888', cloud: 1, moon: 0, stars: 0 };
export default {
  id: 'weiba', grade: [1.12, 1.08], eraNames: { 759: '乾元二年', 739: '二十年前' }, panels: { inn: 'inn_me', dream: 'dream_me', yard: 'bed_me', hall: 't_me', gate: 'start' },
  times: {
    night, dawn: { sun: [.7, .3, .45], sunCol: '#f3e3cf', shade: '#8f9bb0', fog: [14, 90, 5, .45], mist: '#d3d8d6', top: '#93a4b2', low: '#dfd9cc', cloud: .9 },
    day: { sun: [.4, .7, .5], fog: [30, 140, 5, .3], mist: '#e2ddcc', top: '#a9bcc0', low: '#e8dfca' },
  },
  // 二十年前也是春天，没有雨：月亮大，灯多，什么都是暖的
  eraTimes: { 739: { night: { sun: [-.45, .55, .55], sunCol: '#ffe2b4', shade: '#5a5a80', fog: [26, 120, 5, .22], mist: '#c79f86', top: '#4b5480', low: '#c98f74', cloud: .25, moon: .06, moonDir: [-.4, .42, -.8], stars: 1 }, dawn: { sun: [.7, .35, .4], sunCol: '#ffe7c2', shade: '#9a92ad', fog: [26, 130, 5, .25], mist: '#f0dcc4', top: '#a9b9cc', low: '#f6dcbc' } } },
  build(w) {
    const { N } = w, { fbm, smooth, lerp } = N, S = N.sharedMat(), mk = (p, o) => N.mesh(p, S, o), has = (c) => w.app.has(c), add = (...o) => { for (const m of o.flat()) w.add(m); };
    const at = (m, x, z, y = null, ry = 0, s = 1) => { m.position.set(x, y ?? w.heightAt(x, z), z); m.rotation.y = ry; m.scale.setScalar(s); return m; };
    w.stepUp = .55; w.navC = .5; w.shots = {};
    // ---------- 地 ----------
    const road = F.curve([[2.5, 40], [1.8, 27], [.6, 18], [0, 10], [0, 4], [.6, -2]]), rd = (x, z) => road.dist(x, z) + (fbm(x * .5, z * .5, 2) - .5) * .9, box = (x, z, a, b, c, d) => Math.max(a - x, x - b, c - z, z - d);
    const height = (x, z) => {
      let h = (fbm(x * .12 + 4, z * .12, 3) - .5) * .7; const court = smooth(3, -1, box(x, z, -11, 11, -11, 9)); h *= 1 - court * .85; h += smooth(9, 26, z) * -.75 * smooth(16, 6, Math.abs(x)); h -= smooth(1.5, .5, rd(x, z)) * .09;
      h += smooth(17, 34, Math.hypot(x, (z - 8) * .82)) * (1.6 + 6 * fbm(x * .05 + 1, z * .05, 3)) * smooth(2, 9, road.dist(x, z));
      const bd = box(x, z, -8.6, -3.9, -.6, 4.4); h += smooth(.35, -.1, bd) * .1;   // 菜畦微微高一点
      return h; };
    const hIn = () => 0, hDr = (x, z) => (fbm(x * .16, z * .16, 3) - .5) * 1.1 * smooth(3, 8, Math.hypot(x - DR[0], z - DR[1])) + smooth(8, 17, Math.hypot(x - DR[0], z - DR[1])) * -2.6;
    const zone = (x, z) => (x > 26 && z < -14 ? 1 : x < -26 && z < -14 ? 2 : 0); w.navR = 60; w.hf = (x, z) => { const k = zone(x, z); return k === 1 ? hIn(x, z) : k === 2 ? hDr(x, z) : height(x, z); };
    const Y = new T.Group(), I = new T.Group(), D = new T.Group(); for (const g of [Y, I, D]) w.scene.add(g); I.visible = D.visible = false;
    const into = (g, fn) => { const a = w.add; w.add = (...o) => { g.add(...o); return o[0]; }; try { fn(); } finally { w.add = a; } }, kit = (g) => new K.Kit({ __proto__: w, add: (...o) => { g.add(...o); return o[0]; } });
    Y.add(N.terrain({ size: 116, seg: 116, cx: 0, cz: 8, height, color: (x, z, h) => {
      const n = fbm(x * .16 + 9, z * .16, 3), n2 = fbm(x * .6, z * .6, 2); let c = N.mixc('#a9b184', '#c2b47f', n * 1.4 - .2); c.lerp(N.mixc('#d2b98c', '#bfa57c', n2), smooth(1.9, .7, rd(x, z)) * .95); c.lerp(N.mixc('#c9b08a', '#b59c7a', n2), smooth(1, -1.5, box(x, z, -10.6, 10.6, -10.6, 8.6)) * .62);
      c.lerp(N.mixc('#8a6d52', '#75593f', n2), smooth(.25, -.1, box(x, z, -8.6, -3.9, -.6, 4.4))); return '#' + c.getHexString(); } }));
    w.bounds((x, z) => { const k = zone(x, z); if (k === 1) return Math.abs(x - IN[0]) < 3.3 && z > IN[1] - 2.7 && z < IN[1] + 6.4; if (k === 2) return Math.hypot(x - DR[0], z - DR[1]) < 9.5; return z < 9.4 ? box(x, z, -10.5, 10.5, -3.4, 9.6) < 0 || box(x, z, -5.7, 5.7, -10.2, -3.2) < 0 : box(x, z, -9.5, 10, 9, 31) < 0; });
    // ---------- 点位 ----------
    const p = (n, x, z, d, y) => w.point(n, x, z, d, y);
    p('start', 2.3, 25, 190); p('road', 2, 28, 0); p('tree', -3.9, 15.6, 145); p('door', 0, 10.4, 180); p('door_me', .85, 11.4, 188); p('door_du', -1, 11, 172); p('door_in', 0, 8.1, 0); p('wall', 5.6, 10.3, -100);
    p('eaves', 4.4, -2.75, 90); p('eaves_me', 6, -2.3, -95); p('well', 6.6, 2.4, 60); p('bed', -3.1, 2.9, -90); p('bed_me', -3.4, 1.3, -95); p('bed_kid', -5.2, .1, 35); p('bed_du', -7.6, 3.1, 110);
    p('post', .75, -4.7, -40); p('post_b', .3, -3.95, 90); p('post_me', 1.7, -4.5, -80); p('table', -2.8, -7.4, 0); p('t_wei', -1.35, -7.5, -90); p('t_du', -4.3, -7.5, 90); p('t_me', -2.75, -6.1, 180);
    p('line1', 1.1, -7.6, -85); p('line2', 1.95, -7.9, -85); p('line3', 2.75, -8.1, -85); p('mat', 3.9, -6.6, -110); p('stove', 4.7, -9.3, 60);
    p('cot', IN[0] - 1.2, IN[1] - 1.5, 40, .52); p('inn_me', IN[0] + .7, IN[1] - .1, -130); p('inn_door', IN[0] + 1.6, IN[1] + 3.6, 180); p('paper', IN[0] + .1, IN[1] - 1.6, 180);
    p('maple', DR[0] + 1.6, DR[1] - 2.6, -65); p('dream_du', DR[0] - 1.7, DR[1] - .4, 100); p('dream_me', DR[0] - 2.3, DR[1] + 1.8, 125);
    // ---------- 两层共有：远处 ----------
    { const pl = []; for (let i = 0; i < 34; i++) { const a = i / 34 * 6.28 + Math.sin(i * 7) * .1, r = 27 + (i * 7 % 5) * 2.6, x = Math.cos(a) * r, z = 6 + Math.sin(a) * r * .95; if (road.dist(x, z) > 5) pl.push([x, height(x, z) - .3, z, i, .8 + (i * 5 % 4) * .16]); } Y.add(N.scatter(N.tree('leaf', 3, { color: '#7f9a72', h: 7 }), N.foliageMat(), pl.filter((_, i) => i % 3)), N.scatter(N.tree('willow', 2, { h: 6.4 }), N.foliageMat(), pl.filter((_, i) => i % 3 === 0))); }
    into(Y, () => { w.add(N.pavers([[1.4, 21], [.8, 16.6], [0, 11]], height, { width: 1.7, seed: 11, colors: ['#a89c86', '#968c7a', '#b3a78e'], skip: (x, z) => w.onDeck(x, z) })); w.add(N.pavers([[0, 8.4], [.2, 2.6], [.3, -2.2]], height, { width: 1.5, seed: 12, colors: ['#a89c86', '#968c7a', '#b3a78e'], skip: (x, z) => w.onDeck(x, z) })); return w.scatter(N.grassGeo('#a4aa6c', .32), N.foliageMat(), w.places(1100, 9, 26, (x, z) => (z < 30 && Math.abs(x) < 24 && box(x, z, -11.6, 11.6, -11.6, 9.6) > .2 && N.fbm(x * .3, z * .3 + 7, 2) > .5 && Math.abs(x - z * .06) > 1.3 ? .8 : 0), { s: [.5, 1.2], keep: .5, gap: .15, sink: .03 }), { cast: false }); });
    into(Y, () => w.scatter(N.grassGeo('#8da66a', .55), N.foliageMat(), w.places(420, 5, 26, (x, z) => (z > -3 && z < 30 && Math.abs(x) < 24 && rd(x, z) > 1.5 && (box(x, z, -11.6, 11.6, -11.6, 9.6) > 0 || Math.max(Math.abs(x) - 9.2, 7.6 - z) > 0) && box(x, z, -9, -3.4, -1, 5) > 0 ? .5 : 0), { s: [.6, 1.25], keep: .9 }), { cast: false }));
    // 井、磨盘
    { const k = kit(Y); k.put(K.well(), 7.8, 2.9, 20); k.flush({ halos: false }); }
    w.ceils.push({ x: 0, z: -7, hw: 6.9, hd: 4.5, y: Y0 + 2.25 }, { x: IN[0], z: IN[1], hw: 4.2, hd: 3.9, y: 2.3 });
    w.deck({ x: 0, z: -7, w: 12.4, d: 7.6, y: Y0 }); w.deck({ x: .9, z: -2.95, w: 3.4, d: .55, y: Y0 * .5 }); w.box(-3.65, -3.5, 4.7, .24, 0, 2.4); w.box(4.7, -3.5, 2.6, .24, 0, 2.4);
    // 一座院子，新旧两样
    const yard = (G, old) => {
      const k = kit(G), mud = old ? '#c6ac85' : '#e2cba2', wood = old ? '#6f5c4b' : '#a87c52', wd = old ? '#54463b' : '#8a6241', straw = old ? '#a5946c' : '#d9b96f', pal = { c: undefined, straw };
      // 前墙（门在当中）、侧墙；759 塌了一角，大郎翻的就是那儿
      const W = (l, x, z, d, o = {}) => k.put(K.wall({ l, h: 1.95, t: .42, color: mud, seed: 3 + x, ...o }), x, z, d, { y: height(x, z) - .1 });
      W(9.4, -6.2, 9, 0, { ruin: old ? .12 : 0 }); W(9.4, 6.2, 9, 0, { ruin: old ? .34 : 0, seed: 9 }); W(20, -10.9, -1, 90, { ruin: old ? .16 : 0, seed: 5 }); W(20, 10.9, -1, 90, { ruin: old ? .2 : 0, seed: 6 });
      // 门：两根柱、一道檐
      const gy = height(0, 9) - .05, q = []; for (const s of [-1, 1]) q.push(N.box(.24, 2.5, .24, { color: wd, pos: [s * 1.4, gy + 1.25, 9], jitter: .3 }), N.box(.42, .3, .46, { color: '#a9a18f', pos: [s * 1.4, gy + .12, 9] })); q.push(N.box(3.3, .22, .24, { color: wood, pos: [0, gy + 2.42, 9] }), N.box(2.6, .14, .34, { color: wd, pos: [0, gy + .08, 9] }));
      for (const s of [-1, 1]) for (let i = 0; i < 9; i++) q.push(N.kind(N.box(.46, .1, 1.15, { color: i % 2 ? straw : N.mixc(straw, '#6b5b40', .3).getStyle(), pos: [-1.8 + i * .45, gy + 2.95 - .02 * (i * 7 % 3), 9 + s * .5], rot: [s * .62, 0, ((i * 5) % 3 - 1) * .05], jitter: .4 }), 'thatch')); q.push(N.kind(N.box(4.1, .2, .24, { color: straw, pos: [0, gy + 3.28, 9], jitter: .4 }), 'thatch')); G.add(mk(q));
      const leaf = (a) => { const g = new T.Group(); for (const s of [-1, 1]) { const m = mk([...Array(4)].map((_, i) => N.box(.3, 2.05, .07, { color: i % 2 ? wood : N.mixc(wood, '#2b211b', .2).getStyle(), pos: [-s * (.16 + i * .31), 1.1, 0], jitter: .35 })).concat([N.box(1.22, .1, .1, { color: wd, pos: [-s * .63, .55, .03] }), N.box(1.22, .1, .1, { color: wd, pos: [-s * .63, 1.7, .03] })])); m.position.set(s * 1.28, gy + .05, 9); m.rotation.y = s * a; g.add(m); } return g; };
      if (old) { G.add(w.when('!flag.w8_in', leaf(0), 759, { x: 0, z: 9, r: 1.05 }), w.when('flag.w8_in', leaf(1.75), 759)); } else G.add(leaf(1.75));
      // 堂屋
      k.put(K.hut({ w: 12, d: 7, h: 2.7, open: true, seed: 4, ruin: old ? .1 : 0, straw, ...(old ? { c: undefined } : {}) }), 0, -7, 0, { y: Y0 - .02, col: false });
      const f = [N.box(12.5, Y0 + .3, 7.6, { color: old ? '#b8a37f' : '#d3b98c', pos: [0, (Y0 - .3) / 2 - .01, -7], jitter: .2 }), N.box(3.4, Y0 * .5 + .2, .6, { color: '#aaa18e', pos: [.9, Y0 * .25 - .1, -2.95], jitter: .3 })];
      f.push(N.box(4.7, .92, .2, { color: mud, pos: [-3.65, Y0 + .46, -3.5], jitter: .25 }), N.box(4.7, .5, .2, { color: mud, pos: [-3.65, Y0 + 2.45, -3.5], jitter: .25 }), N.box(.9, 2.7, .2, { color: mud, pos: [-5.55, Y0 + 1.35, -3.5], jitter: .2 }), N.box(.5, 2.7, .2, { color: mud, pos: [-1.55, Y0 + 1.35, -3.5], jitter: .2 }), N.box(2.6, 2.7, .2, { color: mud, pos: [4.7, Y0 + 1.35, -3.5], jitter: .25 }));
      for (let i = 0; i < 8; i++) f.push(N.box(.06, 1.24, .08, { color: wd, pos: [-5.1 + i * .47, Y0 + 1.55, -3.4] })); for (const y of [.94, 1.55, 2.17]) f.push(N.box(3.4, .07, .1, { color: wd, pos: [-3.45, Y0 + y, -3.38] }));
      G.add(mk(f)); if (old) for (const [x, z, r] of [[2.6, -5.4, .2], [-1.4, -9.4, .3]]) G.add(at(mk([N.cyl(.14, .1, .16, { color: '#8a6a52', pos: [0, .08, 0] }, 9), N.cyl(.12, .12, .01, { color: '#6d8087', pos: [0, .14, 0] }, 9)]), x, z, Y0, r));   // 接漏的碗
      // 食案、席、灶、坛
      k.put(K.table({ w: 1.7, d: 1, h: .36, color: old ? '#6d4a34' : '#a86a42' }), -2.8, -7.4, 0, { y: Y0 }); if (old) meal(w, G, -2.8, Y0 + .36, -7.4); for (const [x, z] of [[-1.35, -7.5], [-4.3, -7.5], [-2.75, -6.1]]) k.put(K.mat({ color: old ? '#b29a66' : '#d8bb78', edge: old ? '#6b5a48' : '#a8553c' }), x, z, 0, { y: Y0 });
      if (old) k.put(K.mat({ w: 1.7, d: 1.1, color: '#b8a474', edge: '#5f6f6a' }), 4, -6.7, 0, { y: Y0 });
      { const q = [], bx = (...a) => q.push(N.box(...a)); for (let i = 0; i < 5; i++) q.push(N.tube([[-5.3 + i * .42, 2.2, -10.28], [-5.3 + i * .42, 1.75, -10.24], [-5.28 + i * .42, 1.35 + (i % 2) * .15, -10.26]], [.03, .09, .05], { color: old ? ['#d9cfae', '#a4563c', '#cbbf98'][i % 3] : ['#efe6c4', '#c9553a', '#8fae5a'][i % 3], jitter: .6 }, 6)); bx(2.3, .05, .05, { color: wd, pos: [-4.45, 2.24, -10.3] });
        bx(2.2, .06, .34, { color: wood, pos: [.6, 1.62, -10.24] }); for (let i = 0; i < 6; i++) q.push(N.cyl(.1 + (i % 3) * .03, .07, .16 + (i % 2) * .1, { color: ['#8fa39a', '#a8744f', '#6b5a4c'][i % 3], pos: [-.25 + i * .34, 1.75, -10.22] }, 10));   // 搁板上的碗罐
        q.push(N.cyl(.02, .02, 1.7, { color: wood, pos: [2.5, .95, -10.2], rot: [0, 0, .12] }, 6)); bx(.26, .05, .14, { color: '#596064', pos: [2.61, 1.8, -10.15] }); q.push(N.cone?.(.34, .16, { color: '#c8ac6c', pos: [-1.7, 1.75, -10.2], rot: [Math.PI / 2, 0, 0] }) || N.cyl(.03, .34, .16, { color: '#c8ac6c', pos: [-1.7, 1.75, -10.2], rot: [Math.PI / 2, 0, 0] }, 14));   // 锄头、斗笠
        for (let i = 0; i < 5; i++) q.push(N.tube([[-5.9 + i * 2.95, 2.62, -10.4], [-5.9 + i * 2.95, 2.72, -7], [-5.9 + i * 2.95, 2.62, -3.6]], [.1, .11, .1], { color: wd }, 6)); G.add(at(mk(q), 0, 0, Y0)); }
      k.put(K.jars(old ? 3 : 7, 8), 3.4, -9.7, 0, { y: Y0 }); if (old) k.put(K.logs(9, { l: .8 }), 5.2, -7.9, 90, { y: Y0 });
      { const g = [N.box(1.5, .72, .9, { color: old ? '#8f7a62' : '#c9a57c', pos: [0, .36, 0], jitter: .3 }), N.box(.42, .36, .06, { color: '#2a1e18', pos: [-.2, .26, .46] }), N.cyl(.3, .22, .2, { color: '#33302f', pos: [-.2, .8, 0] }, 12), N.cyl(.24, .3, .12, { color: '#6f7f7a', pos: [.42, .78, 0] }, 12)]; G.add(at(mk(g), 5, -9.7, Y0, -.5)); w.box(5, -9.7, 1.6, 1, -28, .9); }
      k.flush({ halos: false });
    };
    // 窗纸：灯在里头，人影在纸上
    const win = (G, two) => { const m = new T.Mesh(new T.PlaneGeometry(3.35, 1.24), rawMat({ side: T.DoubleSide, uniforms: { uL: { value: 1 }, uT: { value: two } }, vert: STDVERT, frag: `uniform float uL,uT;
      float man(vec2 q,float s){q.x*=s;float h=length((q-vec2(0.,.47))*vec2(1.,.92))-.105;float bn=length(q-vec2(-.02,.6))-.045;float b=length((q-vec2(-.05,.04))*vec2(.78,.62))-.2;float nk=max(abs(q.x)-.05,abs(q.y-.33)-.1);return min(min(h,bn),min(b,nk));}
      void main(){vec2 q=vec2(vUv.x*2.7,vUv.y);float n=texture2D(uNoise,vUv*vec2(1.4,.6)).r,f=1.+.05*sin(uTime*9.)*sin(uTime*3.7);vec3 c=mix(vec3(.30,.33,.38),vec3(1.,.74,.40)*(.72+.42*exp(-3.*length(q-vec2(1.35,.35))))*f,uL);c*=.86+.24*n;
      float sw=.02*sin(uTime*.6),a=man(q-vec2(.92+sw,0.),1.),b=man(q-vec2(1.82-sw*.7,-.03),-1.);float d=min(a,b);c=mix(c,vec3(.26,.16,.12)*(.6+.8*uL),smoothstep(.022,-.012,d)*.82*uT*uL);gl_FragColor=vec4(c,.5);}` })); m.position.set(-3.45, Y0 + 1.55, -3.46); G.add(m); return m; };
    let lamp1, wins = [];
    w.inEra(759, (G) => {
      yard(G, true); wins[0] = win(G, 0);
      // 老槐：两人合抱，枝子压着路
      { const t = N.mesh(N.tree('leaf', 8, { color: '#8aa06a', h: 7.6 }), N.foliageMat(), { scale: 1.35 }); G.add(at(t, -6.3, 14.6, null, .6, 1.35)); w.circle(-6.3, 14.6, .7); }
      lamp1 = w.lamp(-2.8, Y0 + 1.15, -7.4, 8.5, '#ffb765', 1.25, false); const l2 = w.lamp(-3.4, Y0 + 1.5, -2.4, 6, '#ffb35c', .8, false), l3 = w.lamp(-5, .95, .35, 5.2, '#ffbe6e', 1.15, false), l4 = w.lamp(4.7, Y0 + .5, -9, 4.2, '#ff8a45', .9, false); l3.on = 0;
      G.add(at(mk([N.cyl(.07, .1, .1, { color: '#8a6a4a', pos: [0, .05, 0] }, 10), N.cyl(.02, .03, .2, { color: '#6d5238', pos: [0, .16, 0] }, 6), N.cyl(.09, .05, .05, { color: '#8a6a4a', pos: [0, .28, 0] }, 10)]), -2.8, -7.75, Y0 + .39)); const fl = K.haloMesh([[-2.8, Y0 + .78, -7.75, .9, '#ffbe62'], [4.55, Y0 + .3, -9.2, .8, '#ff8a3c']], .55); G.add(fl);
      const kidLamp = K.haloMesh([[-4.95, 1.02, .4, .8, '#ffc36e']], .6); G.add(kidLamp);
      // 菜畦：剪过，只剩一寸
      const rows = (g, h, n = 0) => { const o = []; for (let i = 0; i < 6; i++) for (let j = 0; j < 9; j++) o.push([-8.25 + i * .8 + Math.sin(j * 3 + i) * .06, height(-6, 2) + .0, -.25 + j * .52, i * 3 + j, h * (.85 + ((i * 7 + j * 5) % 5) * .07)]); return N.scatter(N.grassGeo(n ? '#9fb06a' : '#5f9a4e', .62), N.foliageMat(), o); };
      G.add(w.when('!flag.w8_cut', rows(0, 1), 759), w.when('flag.w8_cut', rows(0, .3), 759));
      // 花：是另一种二十年
      const flowers = (s, n) => { const o = [], g = new T.Group(); for (let i = 0; i < n; i++) o.push([2.2 + (i * 7 % 13) * .28, height(3, 6) - .02, 5.2 + (i * 5 % 9) * .3, i, s * (.8 + (i % 4) * .1)]); g.add(N.scatter(N.tree('bush', 5, { color: '#e2a3a0', cell: 'blossom' }), N.foliageMat(), o)); return g; };
      G.add(w.when("flag.leave_jiu=='hua'", flowers(.62, 12), 759));
      // 饭菜
      G.add(w.when(`flag.w8_cut && !flag.w8_autumn`, at(mk([[-.35, .1, .13], [.3, -.1, .15], [.05, .25, .1], [-.05, -.25, .11], [.55, .22, .09]].flatMap(([x, z, r], i) => [N.cyl(r, r * .6, .07, { color: ['#8fa39a', '#a8744f', '#c9b590'][i % 3], pos: [x, .05, z] }, 12), N.ball(r * .72, { color: i % 2 ? '#8db05a' : '#ead79a', pos: [x, .08, z], scale: [1, .35, 1] }, 1)])), -2.8, -7.4, Y0 + .38), 759));
      // 门框上一道一道的刻痕
      const notch = (n, c) => mk([...Array(n)].map((_, i) => N.box(.16, .022, .02, { color: c, pos: [(i % 2) * .02, .86 + i * .125, 0] }))); G.add(at(notch(7, '#d8c39a'), 0, -3.63, Y0));
      G.add(w.when('flag.leave_mark', at(mk([N.box(.2, .035, .025, { color: '#c0553a', pos: [0, 1.62, 0] })]), 0, -3.63, Y0), 759));
      // 檐前的雨帘
      const n = 120, g = new T.BufferGeometry(), a = [], b = []; for (let i = 0; i < n; i++) { const x = -6.6 + 13.2 * (i + .5) / n + Math.sin(i * 9) * .04, z = -2.36 + Math.sin(i * 5) * .05, k = (i * .618) % 1; for (const s of [0, 1]) { a.push(x, 0, z); b.push(k, s, i); } } g.setAttribute('position', new T.Float32BufferAttribute(a, 3)); g.setAttribute('aK', new T.Float32BufferAttribute(b, 3)); g.boundingSphere = new T.Sphere(new T.Vector3(0, 1.4, -2.4), 8);
      const eave = new T.LineSegments(g, rawMat({ transparent: true, uniforms: { uR: { value: 1 } }, vert: 'attribute vec3 aK;varying float vA;uniform float uR;void main(){float t=fract(aK.x+uTime*(.9+.4*fract(aK.z*.37)));float y=2.62-2.7*t*t;vec4 w=vec4(position.x,y-aK.y*(.05+.28*t),position.z,1.);vA=(1.-aK.y*.8)*uR;vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'varying float vA;void main(){gl_FragColor=vec4(vec3(.80,.86,.92),vA*.6);}' })); G.add(eave);
      // 院里的水洼
      const pud = []; for (const [x, z, s] of [[1.6, 5.6, 1], [-1, 1.7, .8], [3.2, .3, .7], [.7, 13.6, 1.1], [2.7, 20, 1.3], [-1.8, 18.4, .8]]) { const m = new T.Mesh(new T.CircleGeometry(.7, 22).rotateX(-Math.PI / 2), rawMat({ transparent: true, uniforms: { uSkyLow: w.G.uSkyLow, uR: eave.material.uniforms.uR }, vert: 'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;gl_Position.z-=.0008*gl_Position.w;}', frag: `uniform vec3 uSkyLow;uniform float uR;float rp(vec2 q,float s){vec2 c=floor(q),f=fract(q)-.5;float h=fract(sin(dot(c,vec2(12.9,78.2)))*43758.5),t=fract(uTime*.8+h);float d=length(f+vec2(h-.5,fract(h*7.)-.5)*.5);return smoothstep(.03,0.,abs(d-t*.42))*(1.-t);}
        void main(){float d=length(vUv-.5)*2.,n=texture2D(uNoise,vWP.xz*.13).r;float e=smoothstep(1.,.8,d+(n-.5)*.7);float r=(rp(vWP.xz*3.,0.)+rp(vWP.xz*4.3+3.,1.))*uR;gl_FragColor=vec4(uSkyLow*1.05+vec3(.35)*r+vec3(.06)*n,e*.72);}` })); m.scale.set(s * 1.3, 1, s * .8); m.position.set(x, height(x, z) + .035, z); m.rotation.y = x; G.add(m); pud.push(m); }
      // 他那匹瘦马的缰绳桩
      G.add(at(mk([N.cyl(.05, .06, 1.1, { color: '#6d5a49', pos: [0, .5, 0] }, 6)]), -7.8, 17)); w.circle(-7.8, 17, .15, .8);
      const wx = { cond: '', obj: null, era: 759, on: true, solid: null };
      w.onUpdate(() => { const st = w.app.state, rain = st.env?.weather === 'rain' ? 1 : 0, inn = !!has('flag.w8_in'), aut = !!has('flag.w8_autumn'); eave.material.uniforms.uR.value += (rain - eave.material.uniforms.uR.value) * .05; const lit = w.isNight ? 1 : .15; lamp1.k = 1.25 * lit; l2.k = .8 * lit; l4.k = .9 * (inn ? 1 : .3); l3.on = has('flag.w8_hall && !flag.w8_autumn') && w.isNight ? 1 : 0; kidLamp.visible = !!l3.on; wins[0].material.uniforms.uL.value = lit * (.55 + .45 * (w.litName ?? 1)); wins[0].material.uniforms.uT.value = inn && !aut ? 1 : 0;
        if (w.app.wx && w.app.wx !== wx.obj) { wx.obj = w.app.wx; wx.obj.visible = false; wx.obj.material.uniforms?.uC?.value.set?.('#b9c6d2'); if (!w.conds.includes(wx)) w.conds.push(wx); } else if (!w.app.wx && wx.obj) { w.conds.splice(w.conds.indexOf(wx), 1); wx.obj = null; }
        // 二十年前门是开的，揭回来时人不能留在门里头
        const pl = w.app.pl; if (pl && !inn && w.era === 759 && w.peel.k < .001 && !w.peel.anim && zone(pl.pos.x, pl.pos.z) === 0 && pl.pos.z < 9.6 && w.app.playing) { w.place(pl, 'door_me'); w.cam.snap = 1; } });
    }, Y);
    w.inEra(739, (G) => {
      yard(G, false); wins[1] = win(G, 0);
      { const t = N.mesh(N.tree('leaf', 8, { color: '#a9c274', h: 7.6 }), N.foliageMat(), { scale: .55 }); G.add(at(t, -6.3, 14.6, null, .6, .52)); w.circle(-6.3, 14.6, .2); }
      const k = kit(G); for (const x of [-4.6, 0, 4.6]) k.put(K.lantern('round', { s: .62, color: '#ff9a4c', lamp: true, r: 6.5, k: .7 }), x, -2.75, 0, { y: Y0 + 2.45 }); k.put(K.lantern('round', { s: .7, lamp: true, r: 7, k: .8 }), 0, 9.55, 0, { y: height(0, 9) + 2.3 }); k.put(K.candle({ h: .5 }), -2.8, -7.8, 0, { y: Y0 + .36 }); k.flush({ haloK: .4 });
      // 菜畦还是一块刚翻的空地：两把锄头、一筐土
      G.add(at(mk([N.cyl(.028, .032, 1.5, { color: '#a07a4e', pos: [0, .72, 0], rot: [0, 0, .22] }, 6), N.box(.24, .05, .16, { color: '#5e6468', pos: [.19, .05, .04], rot: [0, 0, .3] })]), -4.1, 4.2), at(mk([N.cyl(.3, .22, .3, { color: '#b3894f', pos: [0, .15, 0], jitter: .4 }, 12), N.ball(.26, { color: '#74573d', pos: [0, .28, 0], scale: [1, .4, 1] }, 2)]), -8.9, 4.6));
      const furrow = []; for (let i = 0; i < 6; i++) furrow.push(N.box(.4, .1, 4.6, { color: i % 2 ? '#8a6b4e' : '#7d5f44', pos: [-8.2 + i * .8, height(-6, 2) + .05, 1.9], jitter: .6 })); G.add(mk(furrow));
      G.add(w.when("flag.leave_jiu=='jiu'", N.scatter(N.grassGeo('#86b85c', .4), N.foliageMat(), Array.from({ length: 7 }, (_, i) => [-4.9 + (i % 4) * .22, height(-5, 1.5) + .06, 1.1 + (i / 4 | 0) * .3, i, .6])), 739), w.when("flag.leave_jiu=='hua'", N.scatter(N.grassGeo('#a7c47a', .4), N.foliageMat(), Array.from({ length: 5 }, (_, i) => [2.6 + i * .5, height(3, 6), 5.6 + (i % 2) * .3, i, .5])), 739));
      G.add(w.when('flag.leave_mark', at(mk([N.box(.2, .035, .025, { color: '#f0dcae', pos: [0, 1.62, 0] })]), 0, -3.63, Y0), 739));
      { const o = []; for (let i = 0; i < 9; i++) o.push([5.4 + Math.sin(i * 4) * 3.4, 0, 6 + Math.cos(i * 3) * 1.4, i, .7]); for (const q of o) q[1] = height(q[0], q[2]); G.add(N.scatter(N.grassGeo('#a7c06f', .5), N.foliageMat(), o)); }
      w.onUpdate(() => { wins[1].material.uniforms.uL.value = w.isNight ? 1 : .1; wins[1].material.uniforms.uT.value = 0; });
    }, Y);
    inn(w, I, kit); dream(w, D, hDr);
    // ---------- 换地方 ----------
    const show = (id) => { Y.visible = !/inn|dream/.test(id); I.visible = id === 'inn'; D.visible = id === 'dream'; w.zoneNow = id; if (w.app.wx) w.app.wx.position?.set(0, 0, 0); };
    w.api = { panel(id) { show(id); w.jump(id); } };
    w.onUpdate(() => { const q = w.app.pl?.pos; if (!q) return; const k = zone(q.x, q.z), id = k === 1 ? 'inn' : k === 2 ? 'dream' : 'yard'; if ((w.zoneNow || 'yard') !== id) show(id); });
    // ---------- 机位 ----------
    Object.assign(w.shots, {
      'start wide': [[5.6, 2.1, 27.5], [-1.6, 2.1, 12], 40], 'tree mid': [[1.6, 1.15, 18.6], [-4.6, 1.5, 15], 38], 'door near': [[1.75, 1.45, 11.35], [-.42, 1.3, 9.2], 46], 'door wide': [[4.6, 1.5, 16.6], [-.4, 1.6, 8.2], 40], 'wall mid': [[.8, 1.15, 12.6], [5.4, 1.5, 9.4], 38],
      'line2 wide': [[.2, Y0 + 1.5, -5.1], [2.4, Y0 + .9, -7.3], 50], 't_me wide': [[-2.8, Y0 + 1.65, -9.7], [-2.8, Y0 + .8, -6.9], 50],
      'table near': [[-1.5, Y0 + 1.15, -5.9], [-2.95, Y0 + .5, -7.5], 40], 'table wide': [[1.6, Y0 + 1.7, -4.9], [-3, Y0 + .62, -7.9], 46], 'bed wide': [[-1.1, 1.25, 5.8], [-5.6, 1.1, -2.6], 48], 'bed mid': [[-2.1, 1.1, 3.4], [-5.2, .8, .2], 40], 'post mid': [[2.7, Y0 + 1.35, -6.1], [.1, Y0 + 1.1, -3.6], 42], 'mat mid': [[1.6, Y0 + 1, -5], [4, Y0 + .5, -6.8], 38], 'eaves mid': [[7.4, Y0 + 1, -.6], [4.3, Y0 + .8, -3], 40],
      'cot wide': [[IN[0] + 2.7, 1.5, IN[1] + 3.6], [IN[0] - 1.1, 1.1, IN[1] - 1.8], 42], 'paper near': [[IN[0] + 1.55, 1.02, IN[1] - 2.4], [IN[0] - .02, .62, IN[1] - 1.82], 40], 'paper mid': [[IN[0] + 2.1, 1.25, IN[1] - 2.0], [IN[0] - .1, .72, IN[1] - 1.75], 40], 'maple feet': [[DR[0] + .35, .42, DR[1] - 1.95], [DR[0] + 1.5, .1, DR[1] - 2.55], 30], 'maple wide': [[DR[0] - 4.8, 1.5, DR[1] + 4.2], [DR[0] + 1.4, 1.7, DR[1] - 3], 44],
    });
  },
};
/** 夜雨剪春韭，新炊间黄粱：一大盆二米饭冒着热气，一碟韭菜，三只碗，一壶酒 */
function meal(w, G, X, Y, Z) {
  const { N } = w, T = w.THREE, g = new T.Group(), q = [], r = N.mulberry(23), clay = '#8a5b40', bow = '#c9c0a8';
  const bowl = (x, z, R, H, c, fill) => { q.push(N.tube([[x, 0, z], [x, H * .14, z], [x, H * .6, z], [x, H, z]], [R * .5, R * .56, R * .9, R], { color: c }, 16), N.cyl(R * .92, R * .92, .004, { color: '#4a3527', pos: [x, H + .001, z] }, 16)); if (fill) q.push(N.ball(R * .84, { color: fill, pos: [x, H * .8, z], scale: [1, .42, 1], jitter: .3 }, 2)); };
  bowl(0, 0, .2, .13, clay, '#efe3bd'); for (let i = 0; i < 90; i++) { const a = r() * 6.283, d = Math.sqrt(r()) * .15; q.push(N.ball(.009 + r() * .005, { color: r() < .62 ? '#e0b244' : '#fbf6e4', pos: [Math.cos(a) * d, .15 + .022 * (1 - d / .15) + r() * .008, Math.sin(a) * d] }, 0)); }
  bowl(.36, -.12, .12, .05, bow); for (let i = 0; i < 46; i++) q.push(N.box(.007, .006, .07 + r() * .06, { color: ['#4f8a3a', '#6ba348', '#3f7534'][i % 3], pos: [.36 + (r() - .5) * .13, .045 + r() * .035, -.12 + (r() - .5) * .1], rot: [0, r() * 3.14, (r() - .5) * .3] }));
  for (const [x, z] of [[.62, .08], [-.62, .02], [.05, .34]]) { bowl(x, z, .075, .055, bow, '#eedfa6'); q.push(N.cyl(.004, .003, .22, { color: '#6b4a34', pos: [x + .12, .008, z], rot: [1.57, 0, .12] }, 5), N.cyl(.004, .003, .22, { color: '#6b4a34', pos: [x + .14, .008, z + .01], rot: [1.57, 0, .05] }, 5)); }
  q.push(N.tube([[-.36, 0, -.2], [-.36, .07, -.2], [-.36, .13, -.2], [-.36, .19, -.2], [-.36, .24, -.2], [-.36, .26, -.2]], [.07, .105, .1, .045, .04, .056], { color: '#5f6f64' }, 14)); for (const [x, z] of [[.52, -.1], [-.5, -.12]]) bowl(x, z, .038, .04, '#8fa79a');
  g.add(N.mesh(q, N.sharedMat())); g.position.set(X, Y, Z); const on = 'flag.w8_ate && !flag.w8_morn && !flag.w8_autumn'; G.add(w.when(on, g, 759));
  const st = N.puffs({ n: 14, at: [X, Y + .24, Z], spread: [.16, .2, .16], size: [.3, .85], rise: .42, color: '#fbf4e4', alpha: .62, seed: 5 }); G.add(w.when(on + ' && !flag.w8_cold', st, 759));
}
/** 秦州客舍：一间土屋，南面敞着。月亮落到屋梁上 */
function inn(w, G, kit) {
  const { N } = w, S = N.sharedMat(), [X, Z] = IN, k = kit(G), mud = '#b89c78', wd = '#5c4a3c', q = [];
  q.push(N.box(9, .3, 13, { color: '#bda27c', pos: [X, -.16, Z + 1.6], jitter: .3 }), N.box(60, .2, 60, { color: '#8f8a78', pos: [X, -.32, Z + 16], jitter: .4 })); k.put(K.hut({ w: 7, d: 6, h: 2.5, open: true, seed: 12, ruin: .16, straw: '#8f8160' }), X, Z, 0, { y: 0, col: false }); w.box(X, Z - 3, 7, .3, 0, 3); w.box(X - 3.5, Z, .3, 6, 0, 3); w.box(X + 3.5, Z, .3, 6, 0, 3);
  k.put(K.bed({ w: 2.3, l: 1.3, color: '#6d5642', quilt: '#7d8487' }), X - 1.6, Z - 1.9, 0, { y: 0 }); k.put(K.table({ w: 1.1, d: .6, h: .34, color: '#6b4b38' }), X + .1, Z - 2.15, 0, { y: 0 });
  // 案上的纸；墙角的药草捆（他在秦州卖药）
  q.push(N.box(.5, .012, .32, { color: '#efe6cf', pos: [X + .02, .4, Z - 2.12], rot: [0, .2, 0] }), N.box(.4, .012, .3, { color: '#e6dcc2', pos: [X + .3, .405, Z - 2.2], rot: [0, -.3, 0] }), N.cyl(.05, .06, .07, { color: '#33333a', pos: [X + .5, .41, Z - 2.02] }, 8));
  for (let i = 0; i < 5; i++) q.push(N.tube([[X + 1.6 + i * .32, 2.35, Z - 2.7], [X + 1.62 + i * .32, 1.75, Z - 2.66], [X + 1.6 + i * .32, 1.45 - i % 2 * .1, Z - 2.62]], [.03, .13, .05], { color: ['#8a8c5a', '#a08a55', '#75805a'][i % 3], jitter: .5 }, 7)); q.push(N.box(2.2, .06, .06, { color: wd, pos: [X + 2.2, 2.38, Z - 2.7] }));
  { const g = [N.ball(.2, { color: '#3a3836', pos: [0, .28, 0], scale: [1, .85, 1] }, 2), N.cyl(.2, .16, .2, { color: '#8a6248', pos: [0, .1, 0] }, 10)]; const m = N.mesh(g, S); m.position.set(X + 2.3, 0, Z - 1); G.add(m); w.circle(X + 2.3, Z - 1, .3, .6); }
  // 案头一盏小油灯；靠门一道旧布帘（帘子那头有人补袜子）；左手地铺上两个孩子挤一头睡，中间一只空锅
  k.put(K.candle({ h: .1 }), X - .32, Z - 2.27, 0, { y: .37 });
  for (let i = 0; i < 13; i++) q.push(N.box(.135, 1.78, .014, { color: ['#7c8a90', '#74828a', '#84918f'][i % 3], pos: [X + 2.08 + i * .113, 1.0, Z + .55 + (i % 2) * .03], rot: [0, i % 2 ? .52 : -.52, 0], jitter: .4 })); q.push(N.box(1.6, .035, .035, { color: wd, pos: [X + 2.76, 1.92, Z + .56] }));
  { const kx = X - 2.35, kz = Z + 1.35, hair = '#2b2624'; q.push(N.box(1.7, .07, 1.5, { color: '#b9a468', pos: [kx, .035, kz], jitter: .6 }), N.ball(.3, { color: '#7a6f62', pos: [kx - .34, .13, kz + .1], scale: [.78, .62, 1.9] }, 3), N.ball(.28, { color: '#8a7a66', pos: [kx + .36, .12, kz + .02], scale: [.76, .6, 1.8] }, 3), N.box(.5, .09, .22, { color: '#c9b98a', pos: [kx, .11, kz - .58] }));
    for (const [x, z] of [[-.34, -.52], [.36, -.55]]) q.push(N.ball(.105, { color: hair, pos: [kx + x, .2, kz + z], scale: [1, .92, 1.05] }, 2), N.ball(.04, { color: hair, pos: [kx + x - .07, .27, kz + z - .05] }, 1), N.ball(.04, { color: hair, pos: [kx + x + .07, .27, kz + z - .05] }, 1));
    q.push(N.cyl(.15, .1, .13, { color: '#3d3a37', pos: [kx + .01, .14, kz - .18] }, 12), N.cyl(.125, .1, .02, { color: '#1c1a19', pos: [kx + .01, .2, kz - .18] }, 12)); w.box(kx, kz, 1.7, 1.5, 0, .5); }
  G.add(N.mesh(q, S)); k.flush({ halos: false });
  // 落月满屋梁：一道斜光穿进来
  const beam = new w.THREE.Mesh(new w.THREE.PlaneGeometry(1, 1), rawMat({ transparent: true, additive: true, side: 2, uniforms: { uK: { value: .34 } }, vert: 'void main(){vUv=uv;vec3 a=vec3(-2.6+uv.x*2.2,3.05-uv.y*0.,0.);vec3 p=mix(vec3(' + (X + 2.4).toFixed(2) + '+uv.x*1.5,3.6,' + (Z + 5.2).toFixed(2) + '),vec3(' + (X - 1.5).toFixed(2) + '+uv.x*1.4,.02,' + (Z - .5).toFixed(2) + '),uv.y);vWP=p;vec4 mv=viewMatrix*vec4(p,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform float uK;void main(){float n=texture2D(uNoise,vec2(vUv.x*1.3+uTime*.006,vUv.y*.4)).r;float e=smoothstep(0.,.18,vUv.x)*smoothstep(1.,.82,vUv.x)*smoothstep(0.,.25,vUv.y);gl_FragColor=vec4(vec3(.78,.86,1.)*e*(.45+.8*n)*uK,1.);}' })); beam.frustumCulled = false; G.add(beam);
  w.inEra(759, () => { const l = w.lamp(X - .32, .72, Z - 2.1, 4.6, '#ffb866', .8, false), m = w.lamp(X - .9, 1.7, Z - .2, 5, '#a9c0e6', 1.1, false); w.onUpdate(() => { l.on = m.on = G.visible ? 1 : 0; beam.visible = w.isNight; }); }, G);
}
/** 枫林青，关塞黑：他从那儿来，还要回那儿去 */
function dream(w, G, h) {
  const { N } = w, [X, Z] = DR, r = N.mulberry(11); G.add(N.terrain({ size: 46, seg: 46, cx: X, cz: Z, height: h, color: (x, z) => { const n = N.fbm(x * .3, z * .3, 3); return '#' + N.mixc('#5f6b66', '#8b5a48', n * 1.3 - .1).getHexString(); } }));
  const pl = [], far = []; for (let i = 0; i < 46; i++) { const a = r() * 6.28, d = 5.2 + r() * 13, x = X + Math.cos(a) * d, z = Z + Math.sin(a) * d; if (a > .9 && a < 2.7 && d < 11) continue; (d < 9.8 ? pl : far).push([x, h(x, z) - .2, z, i, .8 + r() * .5]); if (d < 9.8) w.circle(x, z, .35); }
  G.add(N.scatter(N.tree('maple', 3, { color: '#b9533a', h: 7 }), N.foliageMat(), pl), N.scatter(N.tree('maple', 6, { color: '#4f6f6a', h: 8 }), N.foliageMat(), far));
  // 没有屋子，只有一根梁，悬着；月亮就在它底下
  { const bm = new w.THREE.Group(), wd = '#6b5444'; bm.position.set(X + 2, 3.05, Z - 3.5); bm.rotation.y = -.7; bm.add(new w.THREE.Mesh(N.merge([N.box(5.4, .26, .22, { color: wd, jitter: .3 }), ...[-2.1, -1.1, 0, 1.2, 2.2].map((x, i) => N.box(.1, .09, 1.1 + i % 2 * .5, { color: '#7d6450', pos: [x, .16, .1 - i % 3 * .16], rot: [.12 * (i % 2 ? 1 : -1), 0, 0], jitter: .3 })), N.box(.2, .5, .18, { color: wd, pos: [-1.5, -.32, 0], jitter: .3 })]), N.sharedMat())); G.add(bm);
    const mo = new w.THREE.Mesh(new w.THREE.CircleGeometry(1.5, 48), new w.THREE.MeshBasicMaterial({ color: '#fff6da', fog: false })); mo.position.set(X + 7.4, 3.3, Z - 9.8); mo.lookAt(X - 4.8, 1.5, Z + 4.2); G.add(mo); }
  // 脚下是水：走一步，亮一圈
  const u = { uP: { value: new w.THREE.Vector3() } }, m = new w.THREE.Mesh(new w.THREE.CircleGeometry(24, 48).rotateX(-Math.PI / 2), rawMat({ transparent: true, uniforms: u, vert: STDVERT, frag: 'uniform vec3 uP;void main(){float n=texture2D(uNoise,vWP.xz*.05+uTime*.004).r,k=texture2D(uNoise,vWP.xz*.16-uTime*.006).r;float d=length(vWP.xz-uP.xz);float rg=smoothstep(.12,0.,abs(fract(d*.55-uTime*.35)-.5))*smoothstep(4.5,.4,d);vec3 c=mix(vec3(.07,.10,.14),vec3(.24,.30,.36),n*k*2.);c+=vec3(.55,.62,.70)*rg*.35;float q=length(vUv-.5)*2.;gl_FragColor=vec4(c,(.55+.3*n)*smoothstep(1.,.6,q));}' })); m.position.set(X, -.12, Z); G.add(m);
  w.inEra(759, () => { const a = w.lamp(X + 1.4, 3.4, Z - 1.6, 7, '#b9cdf0', 1.4, false), b = w.lamp(X - 2, 2, Z + 1.4, 5, '#ffcf9a', .5, false); w.onUpdate(() => { a.on = b.on = G.visible ? 1 : 0; const p = w.app.pl?.pos; if (p) u.uP.value.copy(p); }); }, G);
}
