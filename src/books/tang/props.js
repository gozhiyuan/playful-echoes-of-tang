// 程序化小道具：id → (THREE, N) => Object3D。单位米，y 向上，握点在原点。模型库里有同名 prop_*.glb 时不必写在这里。
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
const col = (T, g, c) => { g = g.index ? g.toNonIndexed() : g; const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); for (const x of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(x)) g.deleteAttribute(x); return g; };
const mesh = (T, N, parts, o = {}) => { const m = new T.Mesh(mergeGeometries(parts.map(([g, c]) => col(T, g, c))), N.solidMat({ side: T.DoubleSide, line: .4, ...o })); m.castShadow = true; return m; };
export default {
  // 布鞋：软底、鞋口、翘头
  shoe: (T, N) => { const s = new T.SphereGeometry(1, 16, 8).scale(.05, .034, .135).translate(0, .03, 0), p = s.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i); if (p.getY(i) < .012) p.setY(i, .008); if (z > .09) p.setY(i, p.getY(i) + (z - .09) * .55); if (z < .03 && p.getY(i) > .045) p.setY(i, .034); } s.computeVertexNormals(); return mesh(T, N, [[s, '#3b4656'], [new T.CylinderGeometry(1, 1, .012, 18).scale(.054, 1, .138).translate(0, .006, 0), '#d9ccb0'], [new T.TorusGeometry(1, .13, 5, 18).rotateX(Math.PI / 2).scale(.036, .05, .062).translate(0, .05, -.045), '#e9dfc8']]); },
  // 折好的信
  letter: (T, N) => mesh(T, N, [[new T.BoxGeometry(.095, .006, .19), '#efe4c8'], [new T.BoxGeometry(.03, .008, .15), '#f7efdc'], [new T.BoxGeometry(.018, .009, .018).translate(.02, 0, .05), '#b2402e']]),
  // 一叠诗稿
  draft: (T, N) => mesh(T, N, [0, 1, 2, 3].map((i) => [new T.BoxGeometry(.19, .004, .27).rotateY(i * .13 - .2).translate(i * .006, i * .006, 0), i % 2 ? '#efe6cf' : '#e4d8bb'])),
  // 胡饼
  bread: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.075, .08, .022, 18), '#c98f4e'], [new T.CylinderGeometry(.045, .05, .026, 16), '#ddb06c'], ...[0, 1, 2, 3, 4, 5].map((i) => [new T.IcosahedronGeometry(.006, 0).translate(Math.cos(i * 1.05) * .035, .014, Math.sin(i * 1.05) * .035), '#f3e6c4'])]),
  // 金龟（佩饰）
  turtle: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 14, 8, 0, 7, 0, 1.6).scale(.034, .022, .042), '#dba93c'], [new T.CylinderGeometry(.034, .034, .006, 14).scale(1, 1, 1.24), '#a97822'], [new T.IcosahedronGeometry(.012, 1).translate(0, .006, .05), '#e6bb55'], ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [new T.IcosahedronGeometry(.01, 0).scale(1, .6, 1.3).translate(x * .03, 0, z * .028), '#c8952f'])], { line: .2 }),
  // 木炭一捆
  charcoal: (T, N) => mesh(T, N, [...Array.from({ length: 9 }, (_, i) => [new T.CylinderGeometry(.024, .02, .36, 6).rotateX(Math.PI / 2).translate((i % 3 - 1) * .048, (i / 3 | 0) * .042, (i * 7 % 5) * .008), i % 2 ? '#2b2826' : '#39332f']), [new T.TorusGeometry(.085, .007, 5, 14).translate(0, .042, .05), '#b99a62']]),
};
