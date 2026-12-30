// 手里的东西怎么拿（有指骨的人物用；老模型照 manifest 里的挂法，不走这里）。
// 一件东西记三样：在手里放哪儿、朝哪儿（手的坐标：F 指尖、N 掌心、T 拇指侧，米，大人的手）；什么形状（手指照着弯，见 fingers.js wrap）；拿着它时胳膊该在哪儿。
// 动作集是照老的平板手编的，东西的世界朝向是对的，手的朝向不一定握得住。所以这里不转东西，转手腕：东西照旧，手换成握得住的样子。
import * as THREE from 'three';
import { SHAPE, HAND_POSE as H, wrap, finger } from './fingers.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), Q = () => new THREE.Quaternion(), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), ss = (a, b, x) => { const t = clamp(0, 1, (x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const CUP = { r: .0425, h: .054 }; const BOWL = [[0, 0], [.017, 0], [.016, .006], [.012, .01], [.03, .026], [.041, .05], [.0425, .054], [0, .054]], GOURD = [[0, 0], [.04, .012], [.061, .05], [.058, .085], [.03, .112], [.034, .13], [.04, .15], [.033, .178], [.014, .19], [.01, .212], [0, .213]];
// at 握点在手里的位置；grip 握点在东西上的位置；y、z 东西的这两根轴在手里朝哪儿。aim：level 东西要正着，手腕跟着转；keep 照动作里东西的朝向。
// arm 没有专门动作时胳膊放哪儿：手腕离肩多远（人的左、上、前，米），f 指尖朝哪、t 拇指侧朝哪（人的左、上、前）
const GRIPS = {
  cup: { at: [.078, .054, .022], grip: [0, .02, 0], y: [-.284, -.242, .928], z: [.575, .731, .367], sd: SHAPE.lathe(BOWL), on: [0, 1, 2, 4], op: [.7, 1.7], aim: 'level', arm: { p: [.1, -.27, .27], f: [.5, .12, .86], t: [-.1, 1, -.05] } },
  gourd: { at: [.07, .055, 0], grip: [0, .125, 0], y: [-.1, 0, 1], z: [0, 1, 0], sd: SHAPE.lathe(GOURD), op: [.6, 1.7], aim: 'level', arm: { p: [.06, -.3, .25], f: [.45, .05, .9], t: [-.1, 1, 0] } },
  brush: { at: [.086, .044, .02], grip: [0, .088, 0], y: [-.18, -.2, .95], z: [.3, .95, .2], sd: SHAPE.rod([0, 1, 0], .0052), on: [0, 1, 2, 4], idle: H.string, op: [.5, 1.5], aim: 'level', arm: { p: [.08, -.3, .27], f: [.5, 0, .86], t: [-.1, 1, 0] }, face: { write: { f: [.62, -.2, .76], t: [-.1, 1, .1] } } },
  sword: { at: [.064, .033, 0], grip: [0, -.045, 0], y: [.42, .05, .9], x: [.75, .55, -.35], sd: SHAPE.rod([0, 1, 0], .0125), op: [.8, 1.7], aim: 'keep' },
  umbrella: { at: [.064, .03, 0], grip: [0, -.05, 0], y: [.12, 0, .99], z: [.9, .4, -.1], sd: SHAPE.rod([0, 1, 0], .0095), op: [.8, 1.7], aim: 'level', arm: { p: [.05, -.2, .24], f: [.42, -.1, .9], t: [0, 1, .1] } },
  lantern: { at: [.064, .028, 0], grip: [0, .001, -.36], z: [.1, 0, 1], y: [-.95, -.3, .1], sd: SHAPE.rod([0, 0, 1], .0066), op: [.8, 1.7], aim: 'level', arm: { p: [.02, -.36, .24], f: [.25, -.75, .6], t: [0, .16, 1] } },
  fishrod: { at: [.064, .033, 0], grip: [0, .04, .09], z: [.32, .05, .92], y: [-.92, -.2, .36], sd: SHAPE.rod([0, .42, .9], .014), op: [.8, 1.7], aim: 'keep' },
  broom: { at: [.064, .031, 0], grip: [0, 1.05, 0], y: [.1, 0, 1], z: [.9, .4, 0], sd: SHAPE.rod([0, 1, 0], .0112), op: [.8, 1.7], aim: 'level', arm: { p: [.1, -.24, .27], f: [.5, 0, .86], t: [0, 1, 0] }, two: { grip: [0, .72, 0], f: [.4, 0, .9], same: true } },
  oar_old: { at: [.066, .046, 0], grip: [0, 1.12, 0], y: [.1, 0, 1], z: [.9, .4, 0], sd: SHAPE.rod([0, 1, 0], .03), op: [.8, 1.7], aim: 'level', arm: { p: [.1, -.24, .27], f: [.5, 0, .86], t: [0, 1, 0] }, two: { grip: [0, .72, 0], f: [.4, 0, .9], same: true } },
  oar_broken: { at: [.066, .046, 0], grip: [0, .3, 0], y: [.1, 0, 1], z: [.9, .4, 0], sd: SHAPE.rod([0, 1, 0], .029), op: [.8, 1.7], aim: 'level', arm: { p: [.08, -.2, .3], f: [.4, .1, .9], t: [0, 1, 0] } },
  // 弓：左手推弓弣，右手三指扣弦。放在左手上用（@prop 弓 at 人/L model=jiaogong）
  jiaogong: { at: [.064, .034, 0], grip: [0, 0, 0], y: [0, 0, 1], z: [1, .1, 0], sd: SHAPE.rod([0, 1, 0], .0145), op: [.8, 1.7], aim: 'level', arm: { p: [-.24, -.02, .44], f: [-.12, 0, 1], t: [0, 1, 0] }, two: { grip: [0, 0, -.155], f: [.55, .05, .85], same: true } },
  basket: { at: [.066, .027, 0], grip: [0, .372, 0], x: [0, 0, 1], y: [-1, -.1, 0], sd: SHAPE.rod([1, 0, 0], .0078, [0, .372, 0]), op: [.8, 1.7], aim: 'level' },
  scroll: { at: [.068, .042, 0], grip: [0, 0, 0], x: [0, 0, 1], y: [-1, -.2, 0], sd: SHAPE.rod([1, 0, 0], .0225), op: [.6, 1.7], aim: 'keep' },
  flute: { at: [.066, .03, 0], grip: [-.2, 0, 0], x: [.1, 0, 1], y: [-1, -.2, 0], sd: SHAPE.rod([1, 0, 0], .0104), op: [.8, 1.7], aim: 'keep' },
  letter: { at: [.092, .012, .012], grip: [.052, -.085, 0], z: [0, 1, 0], y: [.5, 0, .86], sd: SHAPE.box(.075, .13, .006, [0, 0, .004]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] }, two: { grip: [-.052, -.085, 0], mirror: true } },
  // 纸、本子、手机：正面朝自己，拇指压在上头
  sheet: { at: [.092, .012, .012], grip: [0.06, 0, 0.1], z: [-.5, 0, -.86], y: [0, 1, 0], sd: SHAPE.box(0.1, 0.007, 0.14, [0, 0, 0]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] }, two: { grip: [-0.06, 0, 0.1], mirror: true } },
  draft: { at: [.092, .012, .012], grip: [0.055, 0, 0.09], z: [-.5, 0, -.86], y: [0, 1, 0], sd: SHAPE.box(0.098, 0.012, 0.138, [0, 0, 0]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] }, two: { grip: [-0.055, 0, 0.09], mirror: true } },
  note: { at: [.092, .012, .012], grip: [0.07, 0, 0.105], z: [-.5, 0, -.86], y: [0, 1, 0], sd: SHAPE.box(0.12, 0.004, 0.15, [0, 0, 0]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] }, two: { grip: [-0.07, 0, 0.105], mirror: true } },
  book: { at: [.092, .012, .012], grip: [0.05, 0, 0.085], z: [-.5, 0, -.86], y: [0, 1, 0], sd: SHAPE.box(0.088, 0.02, 0.123, [0, 0, 0]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] } },
  benzi: { at: [.092, .012, .012], grip: [0.05, 0, 0.085], z: [-.5, 0, -.86], y: [0, 1, 0], sd: SHAPE.box(0.08, 0.01, 0.112, [0, 0, 0]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] } },
  ledger: { at: [.092, .012, .012], grip: [0.115, 0, 0.06], z: [-.5, 0, -.86], y: [0, 1, 0], sd: SHAPE.box(0.152, 0.016, 0.116, [0, 0, 0]), op: [.5, 1.4], idle: H.cover, arm: { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.3, .85, .2] }, two: { grip: [-0.115, 0, 0.06], mirror: true } },
  phone: { at: [.075, .02, .012], grip: [.008, 0, .035], z: [-.42, 0, -.9], y: [0, 1, 0], sd: SHAPE.box(.037, .005, .076, [0, 0, 0]), op: [.6, 1.6], arm: { p: [.1, -.2, .27], f: [.7, .35, .55], t: [-.3, .85, .2] } },
  bowl: { at: [.094, .066, .012], grip: [0, -.012, 0], y: [-.284, -.242, .928], z: [.575, .731, .367], sd: SHAPE.lathe([[0, -.034], [.04, -.034], [.037, -.026], [.071, .026], [0, .026]]), on: [0, 1, 2, 3, 4], op: [.5, 1.6], aim: 'level', arm: { p: [.13, -.28, .28], f: [.5, .12, .86], t: [-.1, 1, -.05] }, two: { grip: [0, -.012, 0], z: [-.575, -.731, -.367], mirror: true } },
  mug: { at: [.076, .05, .02], grip: [0, .045, 0], y: [-.2, -.1, .97], z: [.575, .731, .367], sd: SHAPE.lathe([[0, 0], [.036, 0], [.038, .09], [0, .09]]), op: [.7, 1.7], aim: 'level', arm: { p: [.1, -.27, .27], f: [.5, .12, .86], t: [-.1, 1, -.05] } },
  wjug: { at: [.068, .05, 0], grip: [0, .095, 0], y: [-.1, 0, 1], z: [0, 1, 0], sd: SHAPE.lathe([[0, -.1], [.055, -.1], [.09, -.05], [.095, 0], [.06, .065], [.032, .085], [.032, .12], [.044, .14], [0, .15]]), op: [.6, 1.7], aim: 'level', arm: { p: [.06, -.36, .22], f: [.45, .05, .9], t: [-.1, 1, 0] } },
  knife: { at: [.064, .034, 0], grip: [0, 0, 0], z: [.42, .05, .9], y: [-.75, -.55, .35], sd: SHAPE.rod([0, 0, 1], .014), op: [.8, 1.7], aim: 'keep' },
  inkstick: { at: [.088, .046, .02], grip: [0, 0, -.022], z: [-.18, -.2, .95], y: [.3, .95, .2], sd: SHAPE.box(.014, .007, .042, [0, 0, 0]), on: [0, 1, 2, 4], idle: H.string, op: [.5, 1.5] },
  bo: { at: [.078, .012, .035], grip: [0, .08, 0], y: [-.15, -.98, .05], x: [.35, -.1, -.93], sd: SHAPE.box(.003, .07, .014, [0, .07, 0]), on: [4], idle: H.pick, op: [-.4, .8] },
};
for (const [a, b] of [['phone_on', 'phone'], ['phone_off', 'phone'], ['phone_rec', 'phone'], ['dengchuan', 'lantern'], ['ricebowl', 'bowl'], ['jiuzhan', 'cup'], ['pardon', 'sheet'], ['poem_luzhai', 'sheet']]) GRIPS[a] ||= GRIPS[b];
/** 没写拿法的东西：量一量长短厚薄，照样子猜一个。细长的攥、扁的捏边、小的托在掌心、大的提着顶。衣裳、娃娃、要背要扛的不猜 */
const NOT = /^(jacket|cape|puffer|babe|timber|bookbox|firewood|qin)$/, bx = new THREE.Box3(), mr = new THREE.Matrix4(), SHEET = { p: [.1, -.2, .27], f: [.78, .3, .5], t: [-.35, .9, .1] }, UPARM = { p: [.08, -.25, .28], f: [.38, .06, .92], t: [-.92, .12, .38] };
export function guess(id, o) {
  if (id in GRIPS) return true; if (NOT.test(id) || !o) return false; const B = new THREE.Box3(); o.updateWorldMatrix(true, true); mr.copy(o.matrixWorld).invert(); o.traverse((c) => { const m = [c.material].flat()[0]; if (!c.isMesh || !c.geometry || m?.blending === THREE.AdditiveBlending || m?.opacity < .5) return; if (!c.geometry.boundingBox) c.geometry.computeBoundingBox(); B.union(bx.copy(c.geometry.boundingBox).applyMatrix4(m4.multiplyMatrices(mr, c.matrixWorld))); }); if (B.isEmpty()) return false;
  const S = B.getSize(V()), C = B.getCenter(V()), n = 'xyz', [a, b, c] = [...n].sort((i, j) => S[i] - S[j]), k = o.scale.x, A = S[a] * k, M = S[b] * k, L = S[c] * k, g = { op: [.6, 1.7] }, P = C.clone(), box = SHAPE.box(S.x / 2, S.y / 2, S.z / 2, C.toArray());
  if (L > .11 && M < .13 && L > 2.2 * M) { // 细长：短的像拿笔，长的攥着
    const small = L < .22 && M < .05, ax = [0, 0, 0]; ax[n.indexOf(c)] = 1; const r = Math.min(.03 / k, Math.max(.0045 / k, (S[a] + S[b]) / 4)), up = c === 'y'; P[c] = B.min[c] + S[c] * (small ? .3 : L > 1 ? .5 : .22); g.sd = SHAPE.rod(ax, r, C.toArray()); g.grip = P.toArray();
    if (small) Object.assign(g, { at: [.086, .044, .02], on: [0, 1, 2, 4], idle: H.string, op: [.5, 1.5], [c]: [.5, .1, .86], [a]: [.1, .98, -.1], arm: { p: [.08, -.24, .28], f: [.55, .1, .83], t: [-.2, .9, .3] } }); else Object.assign(g, { at: [.064, .018 + r * k * .9, 0], [c]: [.1, 0, 1], [a]: [.9, .4, -.09], aim: up ? 'level' : undefined, arm: up ? { p: [.06, -.28, .26], f: [.42, 0, .9], t: [0, 1, 0] } : { p: [.02, -.36, .2], f: [.2, -.45, .87], t: [-.1, .75, .65] } });
  } else if (A < .034 && M > .055) { P[b] += S[b] * .3; P[c] += S[c] * .28; Object.assign(g, { at: [.092, .012, .012], grip: P.toArray(), [a]: [0, 1, 0], [c]: [-.5, 0, -.86], sd: box, op: [.5, 1.4], idle: H.cover, arm: SHEET }); // 扁：捏着边
  } else if (M < .135 && L < .3) { const y = S.y * k / 2; P.y = C.y; Object.assign(g, { at: [L < .06 ? .088 : .076, .014 + y, .008], grip: P.toArray(), y: [0, 1, 0], z: [.5, 0, .86], sd: SHAPE.lathe([[0, B.min.y], [Math.min(S.x, S.z) * .3, B.min.y], [Math.min(S.x, S.z) * .5, C.y], [Math.min(S.x, S.z) * .3, B.max.y], [0, B.max.y]]), aim: 'level', arm: UPARM }); // 小：托在掌心
  } else { P.y = B.max.y - .006 / k; Object.assign(g, { at: [.066, .027, 0], grip: P.toArray(), x: [0, 0, 1], y: [-1, -.1, 0], sd: SHAPE.rod([1, 0, 0], .008 / k, P.toArray()), op: [.8, 1.7], aim: 'level', arm: { p: [-.02, -.4, .14], f: [.05, -.96, .28], t: [.05, .28, .96] } }); /* 灯要举着给人看 */ if (/^lamp/.test(id)) Object.assign(g, { at: [.066, .031, 0], y: [0, -1, 0], arm: { p: [.07, -.17, .3], f: [.3, -.12, .95], t: [.95, 0, -.3] } }); } // 大：提着顶
  GRIPS[id] = g; return true;
}
/** 这件东西归手指来握？横笛吹的时候挂在嘴边，不归手 */
export const gripped = (id, clip) => id in GRIPS && !(id === 'flute' && /^flute/.test(clip || ''));
const m4 = new THREE.Matrix4();
const axes = (g) => { const X = g.x && V(...g.x).normalize(), Y = g.y && V(...g.y).normalize(), Z = g.z && V(...g.z).normalize(); if (Y && Z) { Z.addScaledVector(Y, -Z.dot(Y)).normalize(); return [V().crossVectors(Y, Z), Y, Z]; } if (X && Y) { Y.addScaledVector(X, -Y.dot(X)).normalize(); return [X, Y, V().crossVectors(X, Y)]; } if (X && Z) { Z.addScaledVector(X, -Z.dot(X)).normalize(); return [X, V().crossVectors(Z, X), Z]; } return [V().crossVectors(Y, Z), Y, Z]; };
/** 东西放大缩小了（小孩手里拿大人的碗：骨头小一号，碗不小） */
const sized = (sd, k) => k === 1 ? sd : (p) => sd(tq.copy(p).divideScalar(k)) * k, tq = V();
/** 东西 id 在这只手里的位置、朝向和手指的弯法；按手的大小记住，全场通用 */
const MEM = new Map();
export function gripOf(h, id, sc = 1) {
  const G = GRIPS[id]; if (!G) return null; sc = Math.round(sc * 20) / 20 || 1; const key = h.key + id + sc; let r = MEM.get(key); if (r) return r; const A = axes(G), side = h.side === 'L' ? -1 : 1, k = h.k, toHand = (v) => V().addScaledVector(h.F, v.x).addScaledVector(h.N, v.y).addScaledVector(h.T, v.z);
  // 左手是镜像：轴照样对到 F N T 上，右手系由第三根轴补齐
  const [X, Y, Z] = A.map(toHand); if (side < 0) (G.y && G.z ? X.crossVectors(Y, Z) : G.x && G.z ? Y.crossVectors(Z, X) : Z.crossVectors(X, Y)); const quat = Q().setFromRotationMatrix(m4.makeBasis(X, Y, Z)), at = V(G.at[0] * k, 0, G.at[2] * k); const palm = .013 * k; at.y = (G.at[1] - .013) * sc + palm; const pos = toHand(at).sub(V(...G.grip).multiplyScalar(sc).applyQuaternion(quat)), sd = sized(G.sd, sc);
  r = { id, G, sc, sd, pos, quat, up: V(0, 1, 0).applyQuaternion(quat), curl: wrap(h, { pos, quat, sd, on: G.on, op: G.op, idle: G.idle, fan: G.fan }) }; MEM.set(key, r); return r;
}
/** 手里剩下的老挂法：同一件东西在那段动作里的世界朝向不变，手腕得转多少（手骨自己的坐标里，右乘） */
function twist(g, at, clip) { const o = at?.[clip]; if (!o || !g.G.aim || g.G.aim !== 'keep') return null; const q = Q().fromArray(o.quat).multiply(g.quat.clone().invert()); if (q.w < 0) q.set(-q.x, -q.y, -q.z, -q.w); const a = 2 * Math.acos(Math.min(1, q.w)), lim = 1.25; return a > lim ? Q().slerp(q, lim / a) : q; }
/** 把 o 放进 a 的手里。返回 false = 不归这里管 */
export function place(a, o, id, side = 'R', clip = a.clip) {
  const h = a.hands?.[side], g = h && gripOf(h, id, o.scale.x); if (!g) return false; o.position.copy(g.pos); o.quaternion.copy(g.quat); if (o.parent !== h.hand) h.hand.add(o); o.userData.grip = id; o.userData.q0 = g.quat; h.item = g; h.want = g.curl; h.obj = o; h.twist = twist(g, a.man?.props?.[id]?.attach, clip); if (g.G.aim === 'level') o.userData.level = g.quat.toArray(); return true;
}
/** 手里的东西拿走了 */
export function empty(h) { h.item = h.want = h.obj = h.twist = null; }
// ---------- 胳膊 ----------
const A = V(), B = V(), C = V(), T = V(), D = V(), E = V(), N = V(), W = V(), X = V(), qa = Q(), qb = Q(), qc = Q(), q1 = Q(), q2 = Q(), qy = Q(), UP = V(0, 1, 0);
/** 一只胳膊的三节；量一次 */
export const armFor = (a, h) => { if (h.up) return h; const b = (n) => a.bone(n + h.side); h.up = b('upperarm_'); h.fo = b('forearm_'); a.g.updateMatrixWorld(true); h.up.getWorldPosition(A); h.fo.getWorldPosition(B); h.hand.getWorldPosition(C); h.l1 = A.distanceTo(B); h.l2 = B.distanceTo(C); h.out = h.side === 'L' ? 1 : -1; return h; };
/** 手腕到 t（世界坐标），k 份；肘朝下略朝外，原来肘在哪儿照顾一半 */
export function bend(a, h, t, k, down = .5) {
  h.up.getWorldPosition(A); h.fo.getWorldPosition(B); h.hand.getWorldPosition(C); T.copy(C).lerp(t, k); D.subVectors(T, A); const L = clamp(Math.abs(h.l1 - h.l2) + .05, (h.l1 + h.l2) * .985, D.length()); D.normalize(); T.copy(A).addScaledVector(D, L);
  N.subVectors(B, A); N.addScaledVector(D, -N.dot(D)); if (N.lengthSq() > 1e-7) N.normalize(); const s = Math.sin(a.yaw), c = Math.cos(a.yaw); W.set(c * h.out * .5 - s * .25, -1, -s * h.out * .5 - c * .25); W.addScaledVector(D, -W.dot(D)).normalize(); N.lerp(W, down * k).normalize();
  const x = (h.l1 * h.l1 - h.l2 * h.l2 + L * L) / (2 * L), y = Math.sqrt(Math.max(0, h.l1 * h.l1 - x * x)); E.copy(A).addScaledVector(D, x).addScaledVector(N, y);
  q1.setFromUnitVectors(W.subVectors(B, A).normalize(), X.subVectors(E, A).normalize()); W.subVectors(C, B).applyQuaternion(q1).normalize(); q2.setFromUnitVectors(W, X.subVectors(T, E).normalize()); h.up.parent.getWorldQuaternion(qa); h.up.getWorldQuaternion(qb).premultiply(q1); h.fo.getWorldQuaternion(qc).premultiply(q1).premultiply(q2); h.up.quaternion.copy(qa.invert().multiply(qb)); h.fo.quaternion.copy(qb.invert().multiply(qc)); h.up.updateWorldMatrix(false, true);
}
/** 手朝向 q（世界），k 份 */
export const turnTo = (h, q, k) => { h.fo.getWorldQuaternion(qa).invert(); qa.multiply(q); h.hand.quaternion.slerp(qa, k); h.hand.updateWorldMatrix(false, true); };
/** 人的坐标里“指尖朝 f、拇指侧朝 t” → 手骨的朝向（未乘人的转身） */
export const facing = (h, f, t) => { const F = V(...f).normalize(), T = V(...t); T.addScaledVector(F, -T.dot(F)).normalize(); const N = h.side === 'R' ? V().crossVectors(T, F) : V().crossVectors(F, T); return Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(F, N, V().crossVectors(F, N))).multiply(Q().setFromRotationMatrix(h.basis).invert()); };
/** 嘴在头骨坐标里的位置：说话那个形态键动得最厉害的地方。没有就按老模型的 */
export function mouthOf(root) { let r = null; root.traverse((o) => { const d = o.isSkinnedMesh && o.morphTargetDictionary; if (r || !d || !('Speak' in d)) return; const G = o.geometry; if (G.userData.mouth) { r = G.userData.mouth; return; } const M = G.morphAttributes.position?.[d.Speak], P = G.attributes.position, i0 = o.skeleton.bones.findIndex((b) => b.name === 'head'); if (!M || i0 < 0) return; const s = V(); let w = 0, z = -9; m4.multiplyMatrices(o.skeleton.boneInverses[i0], o.bindMatrix); for (let i = 0; i < M.count; i++) { const e = M.getX(i) ** 2 + M.getY(i) ** 2 + M.getZ(i) ** 2; if (e < 1e-6) continue; A.fromBufferAttribute(P, i).applyMatrix4(m4); s.addScaledVector(A, e); w += e; z = Math.max(z, A.z); } if (w) { s.multiplyScalar(1 / w); s.z = Math.max(s.z, z - .012); r = G.userData.mouth = s; } }); return r || V(0, .03, .112); }
/** 这张脸的嘴比老模型的嘴偏了多少（笛子跟着挪） */
export const lipShift = (root) => mouthOf(root).clone().sub(X.set(0, .026, .106));
// 胳膊自己有事做的动作：不去管它拿东西的位置
const BUSY = /^(point|pointup|give|take|wave|beckon|pat|throw|toast|drink|write|bow|clap|cheer|hug|push|knock|draw|swordform|reach|pickup|climb|fall|stumble|startle|scold|wipe|cough|dance|recite|fish|play|pipa|flute|sleep|lie|hold|haul|dust|carry|ride_think|think|crouch|warm)/, SEAT = /^(sit|kneel|drink|write|play|warm)/;
/** 每帧：动作、转头之后，手指之前 */
export function holds(a, dt) {
  const F = a.hands; if (!F.R.up) { armFor(a, F.R); armFor(a, F.L); } let any = playing(a, F, dt); for (let i = 0; i < 2; i++) { const h = i ? F.L : F.R; if (h.obj && h.obj.parent !== h.hand) empty(h); if (h.item || h.two?.on) any = true; else h.kk = 0; } if (!any) return;
  const clip = a.clip || '', soft = 1 - Math.exp(-dt * 9), busy = BUSY.test(clip) || a.grip || a._arm, tip = /^(sleep|lie|throw|fall)/.test(clip); a.g.updateMatrixWorld(true); qy.setFromAxisAngle(UP, a.yaw);
  for (let i = 0; i < 2; i++) {
    const h = i ? F.L : F.R, it = h.item; if (!it) continue; const G = it.G, want = G.arm && !busy ? 1 : 0; h.kk = h.kk === undefined || h.kid !== it.id ? want : h.kk + (want - h.kk) * soft; h.kid = it.id; if (h.kk < .003) h.kk = 0;
    if (h.kk && G.arm) { const q = h.arm ||= {}; if (q.g !== G) { q.g = G; const m = (v) => i ? [-v[0], v[1], v[2]] : v; q.q = facing(h, m(G.arm.f), m(G.arm.t)); q.p = V(...m(G.arm.p)); } h.up.getWorldPosition(X); tv.copy(q.p).multiplyScalar((h.l1 + h.l2) / .486).applyQuaternion(qy).add(X); bend(a, h, tv, h.kk); qw.multiplyQuaternions(qy, q.q); turnTo(h, qw, h.kk); }
    const fc = G.face?.[clip]; if (fc) { const q = fc[h.side] ||= facing(h, i ? [-fc.f[0], fc.f[1], fc.f[2]] : fc.f, i ? [-fc.t[0], fc.t[1], fc.t[2]] : fc.t); qw.multiplyQuaternions(qy, q); turnTo(h, qw, 1); }
    if (h.twist) { h.hand.quaternion.multiply(h.twist); h.hand.updateWorldMatrix(false, true); }
    const near = it.id === 'cup' && /^drink/.test(clip) ? sip(a, F, h, false) : -1, lv = near >= 0 ? 1 - near : tip ? 0 : 1; h.obj.userData.lv = lv;
    if (G.aim === 'level' && lv > .01) { /* 东西要正着：手腕尽量转过去，转不到的交给 cups */ h.hand.getWorldQuaternion(qb); W.copy(it.up).applyQuaternion(qb); q1.setFromUnitVectors(W, UP); const g = 2 * Math.acos(Math.min(1, Math.abs(q1.w))); if (g > 1.1) q1.slerp(qi, 1 - 1.1 / g); qb.premultiply(q1); turnTo(h, qb, lv); }
    if (near > 0) sip(a, F, h, true); const lift = it.id === 'cup' && !i && !F.L.item && /^(drink|toast)/.test(clip) && !a.grip; F.sup = (F.sup || 0) + ((lift ? 1 : 0) - (F.sup || 0)) * soft; if (F.sup > .02 && it.id === 'cup') under(F, h, a, F.sup);
    const o = i ? F.R : F.L; if (G.two && !o.item) { if (h.kk > .01) other(a, h, o, it, h.kk); else if (o.two?.on) { o.two.on = false; o.want = null; } }
    else if (G.arm && !o.item && !lift && !(F.sup > .02)) aside(a, h, o, i, soft);
  }
}
// ---------- 弹、吹：指尖落在弦上、孔上 ----------
// 每只手：f 指尖朝哪、t 拇指侧朝哪、p 哪一点（都在乐器自己的坐标里），d 用第几指去碰。y:1 = 沿琴颈的位置听动作的（左手换把）
const PLAYS = {
  pipa: { L: { f: [-.2, .08, .97], t: [0, 1, 0], p: [.002, .33, .028], d: 1, y: 1 } },
  flute: { R: { f: [.1, .62, .78], t: [1, 0, 0], p: [-.255, .018, 0], d: 1, down: 1 }, L: { f: [.1, .45, -.89], t: [1, 0, 0], p: [-.135, .018, 0], d: 1, down: 1 } },
  play: { R: { f: [.34, -.4, .85], t: [1, 0, 0], p: [-.41, .083, -.005], d: 0, live: (p, u) => { p.x += .012 * Math.sin(u * 1.047); p.z += .03 * Math.sin(u * 2.094 + .6); p.y += .02 * Math.max(0, Math.sin(u * 6.283)) ** 2; } }, L: { f: [-.3, -.34, .89], t: [-1, 0, 0], p: [-.02, .08, .01], d: 1, live: (p, u) => { p.x += .11 * Math.sin(u * 1.047 + .6) + .006 * Math.sin(u * 4.19); p.y += .016 * Math.max(0, Math.sin(u * 2.094 + 1.9)); } } },
}, FP = [V(), V(), V(), V()];
/** 乐器上的一件事；返回 true = 有手在忙 */
function playing(a, F, dt) {
  const clip = a.clip || '', key = clip.startsWith('pipa') && !/hold|veil/.test(clip) ? 'pipa' : clip === 'flute' || clip === 'play' ? clip : null, o = key === 'pipa' ? a.held?.many?.[0]?.[1] : a.held?.isObject3D ? a.held : null, P = key && o && (key !== 'play' || o.userData.qin) ? PLAYS[key] : null; let any = false; const soft = 1 - Math.exp(-dt * 8);
  for (let i = 0; i < 2; i++) {
    const h = i ? F.L : F.R, w = P?.[h.side], q = h.pl ||= { k: 0, w: null, p: V() }; if (w) { if (q.w !== w) { q.w = w; q.q = facing(h, w.f, w.t); } } q.k += ((w ? 1 : 0) - q.k) * soft; if (!w || q.k < .01) { if (!w) q.k = 0; continue; } any = true; a.g.updateMatrixWorld(true);
    q.p.copy(w.v ||= V(...w.p)); if (w.live) w.live(q.p, a.act?.time || 0); if (w.y) { h.hand.getWorldPosition(X); q.p.y = o.worldToLocal(X).y; } finger(h, h.cur || H.press, w.d, FP); o.getWorldQuaternion(qb); qw.multiplyQuaternions(qb, q.q); tv.copy(q.p); o.localToWorld(tv); W.copy(FP[3]).multiplyScalar(h.hand.getWorldScale(X).x).applyQuaternion(qw); tv.sub(W); bend(a, h, tv, q.k, w.down ?? .5); turnTo(h, qw, q.k);
  }
  return any;
}
const tv = V(), qw = Q(), qi = Q(), rim = V(), lip = V(), up = V();
/** 喝：杯沿最近嘴唇的那一点，靠近时贴到嘴唇上。返回有多近 0..1；go = false 只量不动 */
function sip(a, F, R, go) { const head = a.head; if (!head) return 0; F.mouth ||= mouthOf(a.root); lip.copy(F.mouth); head.localToWorld(lip); const s = head.getWorldScale(X).x; const c = R.obj.getWorldScale(X).x; R.obj.getWorldQuaternion(qb); up.set(0, 1, 0).applyQuaternion(qb); R.obj.getWorldPosition(rim).addScaledVector(up, CUP.h * c); W.subVectors(lip, rim); W.addScaledVector(up, -W.dot(up)); if (W.lengthSq() > 1e-8) rim.addScaledVector(W.normalize(), CUP.r * .96 * c); W.subVectors(lip, rim); const d = W.length(), k = ss(.24, .1, d / s); if (!go) return k; if (k < .01) return k; R.hand.getWorldPosition(tv).addScaledVector(W, k); R.hand.getWorldQuaternion(qw); bend(a, R, tv, 1, 0); turnTo(R, qw, 1); return k; }
/** 敬酒、喝酒：左手平着托住杯底 */
function under(F, h, a, k) { const L = F.L; F.palm ||= facing(L, [-.86, .12, .5], [.5, 0, .86]); h.obj.getWorldPosition(tv); finger(L, L.cur || H.cover, 1, FP); qw.multiplyQuaternions(qy, F.palm); W.lerpVectors(FP[2], FP[3], .6).addScaledVector(L.N, L.r).multiplyScalar(L.hand.getWorldScale(X).x).applyQuaternion(qw); tv.sub(W); bend(a, L, tv, k); turnTo(L, qw, k); }
/** 另一只手也搭上来 */
function other(a, R, L, it, k) { const o = R.obj, h = L; if (!o) return; const q = h.two ||= {}; if (q.it !== it) { q.it = it; q.g = twoGrip(h, it); } o.updateWorldMatrix(true, false); o.getWorldQuaternion(qb); /* 手骨朝向 = 东西的世界朝向 × 东西在手里朝向的逆 */ qw.copy(qb).multiply(q.g.inv); tv.copy(q.g.on); o.localToWorld(tv); W.copy(q.g.at).applyQuaternion(qw).multiplyScalar(o.getWorldScale(X).x); tv.sub(W); bend(a, L, tv, k); turnTo(L, qw, k); q.on = true; h.want = k > .4 ? q.g.curl : null; }
function twoGrip(h, it) { const G = it.G, g = { ...G, ...G.two }; const A = axes(g), toHand = (v) => V().addScaledVector(h.F, v.x).addScaledVector(h.N, v.y).addScaledVector(h.T, v.z), k = h.k, sc = it.sc, at = V(G.at[0] * k, (G.at[1] - .013) * sc + .013 * k, G.at[2] * k); let [X1, Y1, Z1] = A.map(toHand); if (G.two.mirror) { X1.negate(); X1.crossVectors(Y1, Z1); } else Z1.crossVectors(X1, Y1); const quat = Q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(X1, Y1, Z1)), pos = toHand(at).sub(V(...g.grip).multiplyScalar(sc).applyQuaternion(quat)); return { on: V(...g.grip), at: toHand(at), inv: quat.clone().invert(), curl: wrap(h, { pos, quat, sd: it.sd, on: G.on, op: G.op, idle: G.idle }) }; }
/** 空着的那只手：离端着的东西太近（要戳进杯子里了）就放回身侧 */
function aside(a, h, o, i, soft) { const q = o.away ||= { k: 0 }; o.hand.getWorldPosition(tv); h.hand.getWorldPosition(W); const d = tv.distanceTo(W); if (!h.kk) q.on = false; else if (d < .3) q.on = true; else if (d > .42) q.on = false; q.k += ((q.on ? h.kk : 0) - q.k) * soft; if (q.k < .01) return; const m = (x) => i ? -x : x; if (!q.q) q.q = facing(o, [m(.02), -1, .22], [m(.12), .2, .98]); o.up.getWorldPosition(X); tv.set(m(o.side === 'L' ? .07 : -.07) * (i ? -1 : 1), -.455, .07).multiplyScalar((o.l1 + o.l2) / .486).applyQuaternion(qy).add(X); bend(a, o, tv, q.k); qw.multiplyQuaternions(qy, q.q); turnTo(o, qw, q.k); }
/** 端着的东西手腕没能转正的那一点，让东西自己找平（绕它自己立着的轴不转）。喝的时候不找平，杯子得斜得过来 */
export function plumb(h, o, out) { const lv = o.userData.lv ?? 1; if (lv < .01) return out.copy(o.userData.q0); h.getWorldQuaternion(qb); out.copy(o.userData.q0); qw.multiplyQuaternions(qb, out); up.set(0, 1, 0).applyQuaternion(qw); q1.setFromUnitVectors(up, UP); out.copy(qb.invert()).multiply(q1).multiply(qw); return lv < 1 ? out.slerp(o.userData.q0, 1 - lv) : out; }
