// 夜雨寄北的布景：城头院子里一座漏雨的四柱亭子，一方池水，一口倒扣的缸；将来的那扇西窗也藏在这里。
import { THREE } from '../_kit.js';
import { paintMat } from '../../../../engine/paint.js';
/** 把一个人变成没画完的纸人：没有五官，没有颜色；warm 时衣裳有一点灯色 */
let paper = null; export const blank = (a, warm) => { paper ||= ['#f0e6d0', '#d9a878'].map((color) => paintMat({ color, side: THREE.DoubleSide, line: .5, wash: .3, soft: .35 })); a?.g.traverse((m) => { if (m.isMesh) m.material = paper[warm ? 1 : 0]; }); };
export const P0 = [-13.4, 34.2], POOL = [-8.6, 31.4], DESK = [-13.4, 34.1], LIFT = .35;
export function room(w) {
  if (w._yy) return w._yy; const N = w.N, A = w.arch, Y = 17, y = Y + LIFT, kit = new A.Kit(w), [px, pz] = P0;
  kit.put(A.pavilion({ n: 4, r: 2.75, h: 2.7, podium: LIFT, rail: false }), px, pz, 0, { y: Y }); kit.put(A.table({ w: 1.5, d: .72 }), px, pz - .1, 0, { y, col: false }); for (const s of [-1, 1]) kit.put(A.mat({}), px + s * 1.28, pz, 90, { y, col: false });
  kit.put(A.bookshelf({ w: 1.5, h: 1.25, seed: 4 }), px - 1.9, pz - 1.9, 0, { y }); kit.put(A.jars(3, 5), px + 3.3, pz + 2.7, 0, { y: Y }); kit.flush({});
  w.circle(px, pz - .1, .62, .5);
  // 倒扣的缸
  const vat = N.mesh([N.cyl(.36, .62, .78, { color: '#6b4d3c', pos: [0, .39, 0], jitter: .3 }, 18), N.cyl(.64, .64, .07, { color: '#5a4032', pos: [0, .05, 0] }, 18), N.cyl(.3, .36, .05, { color: '#7c5b47', pos: [0, .8, 0] }, 18)]); vat.position.set(-17, Y, 36.6); w.add(vat); w.circle(-17, 36.6, .7, 1);
  // 池子：一圈石头，四级石阶，水会涨
  const [qx, qz] = POOL, S = [], r = N.mulberry(77); for (let i = 0; i < 22; i++) { const a = i / 22 * 6.283; if (Math.abs(Math.atan2(Math.sin(a - 3.5), Math.cos(a - 3.5))) < .42) continue; S.push(N.box(.62 + r() * .2, .62 + r() * .24, .5, { color: ['#8f958f', '#7d857f', '#a09d90'][i % 3], pos: [Math.sin(a) * 2.35, .24, Math.cos(a) * 2.2], rot: [0, a + (r() - .5) * .3, (r() - .5) * .12], jitter: .4 })); }
  const g = new THREE.Group(); for (let i = 0; i < 4; i++) S.push(N.box(1.5, .7, .44, { color: i % 2 ? '#b7b2a2' : '#a5a091', pos: [Math.sin(3.5) * (2.34 - i * .4), .295 - i * .15, Math.cos(3.5) * (2.2 - i * .4)], rot: [0, 3.5, 0], jitter: .3 })); g.add(N.mesh(S)); g.position.set(qx, Y, qz); w.add(g); w.circle(qx, qz, 2.3, .6);
  const wat = N.water({ w: 4.5, d: 4.2, x: qx, z: qz, y: 0, seg: 16, depth: (x, z) => Math.hypot((x - qx) / 2.3, (z - qz) / 2.15) < 1 ? 1.4 : -1, flow: [.05, .03], deep: '#3b4f5c', shallow: '#6e8488', lines: .5, rough: .4 }); w.add(wat);
  // 将来：一扇落地的西窗，墙没有来；两只杯子
  const F = new THREE.Group(), W = [], cw = '#6f4334'; W.push(N.box(2.5, .1, .12, { color: cw, pos: [0, 2.15, 0] }), N.box(2.5, .12, .16, { color: cw, pos: [0, .72, 0] }), N.box(.12, 1.5, .12, { color: cw, pos: [-1.2, 1.43, 0] }), N.box(.12, 1.5, .12, { color: cw, pos: [1.2, 1.43, 0] }), N.box(.09, 1.5, .1, { color: cw, pos: [0, 1.43, 0] })); for (let i = 1; i < 12; i++) if (i !== 6) W.push(N.box(.035, 1.4, .05, { color: cw, pos: [-1.2 + i * .2, 1.43, 0] })); for (let i = 1; i < 6; i++) W.push(N.box(2.4, .03, .05, { color: cw, pos: [0, .78 + i * .23, 0] }));
  F.add(N.mesh(W), N.mesh([N.box(2.34, 1.38, .012, { color: '#f4e6c4', pos: [0, 1.43, -.04] })], N.solidMat({ emissive: .5 }))); F.position.set(px, y, pz - 1.9); F.visible = false; w.add(F);
  const st = w._yy = { F, wat, vat, lv: 0, to: 0 }; w.onUpdate((t, dt) => { st.lv += Math.max(-dt * .05, Math.min(dt * .05, st.to - st.lv)); wat.position.y = Y + .2 + st.lv; }); return st;
}
