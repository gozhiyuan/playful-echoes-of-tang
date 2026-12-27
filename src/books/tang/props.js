// 程序化小道具：id → (THREE, N) => Object3D。单位米，y 向上，握点在原点。模型库里有同名 prop_*.glb 时不必写在这里。
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintMat } from '../../engine/paint.js';
import { FONT } from '../../engine/cinema.js';
const col = (T, g, c) => { g = g.index ? g.toNonIndexed() : g; const k = new T.Color(c), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([k.r, k.g, k.b], i * 3); g.setAttribute('color', new T.BufferAttribute(a, 3)); for (const x of Object.keys(g.attributes)) if (!['position', 'normal', 'uv', 'color'].includes(x)) g.deleteAttribute(x); return g; };
const mesh = (T, N, parts, o = {}) => { const m = new T.Mesh(mergeGeometries(parts.map(([g, c]) => col(T, g, c))), N.solidMat({ side: T.DoubleSide, line: .4, ...o })); m.castShadow = true; return m; };
const cy = (T, a, b, h, n = 10, open = false) => new T.CylinderGeometry(a, b, h, n, 1, !!open), bx = (T, x, y, z) => new T.BoxGeometry(x, y, z), ball = (T, r, x = 1, y = 1, z = 1) => new T.SphereGeometry(r, 14, 10).scale(x, y, z);
// 写了字的纸/绢/木牌：贴图平面，正反都看得见
const page = (T, N, w, h, draw, { bg = '#efe4c8', k = 700, flat = true, curl = 0 } = {}) => { const c = document.createElement('canvas'); c.width = w * k; c.height = h * k; const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.textAlign = 'center'; x.textBaseline = 'middle'; draw(x, c.width, c.height); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.anisotropy = 4; const g = new T.PlaneGeometry(w, h, 6, 6), p = g.attributes.position; if (curl) { for (let i = 0; i < p.count; i++) p.setZ(i, curl * ((p.getX(i) / w * 2) ** 2 + .3 * Math.sin(p.getY(i) * 20))); g.computeVertexNormals(); } if (flat) g.rotateX(-Math.PI / 2).translate(0, .004, 0); const m = new T.Mesh(g, paintMat({ map: t, side: T.DoubleSide, line: .3, wash: .3 })); m.castShadow = true; return m; };
const vtext = (x, s, cx, y0, f, d, col = 'rgba(38,30,26,.92)', font = FONT.brush) => { x.font = `${f}px ${font}`; x.fillStyle = col; [...s].forEach((c, i) => x.fillText(c, cx, y0 + i * d)); };
const lines = (x, w, h, n, col = 'rgba(38,30,26,.8)', r = 5) => { x.strokeStyle = col; x.lineCap = 'round'; for (let i = 0; i < n; i++) { const cx = w * (1 - (i + .8) / (n + .6)); let y = h * .1; const e = h * (i === n - 1 ? .5 : .88); while (y < e) { const L = h * (.02 + ((i * 7 + y | 0) % r) * .008); x.lineWidth = w * .016; x.beginPath(); x.moveTo(cx - w * .02, y); x.lineTo(cx + w * .02, y + L * .3); x.moveTo(cx, y); x.lineTo(cx + w * .008, y + L); x.stroke(); y += L + h * .025; } } };
// 第一人称的手：羽绒服袖口 + 右手，拿着 tool。原点在工具尖端，手臂伸向 +z（朝玩家）
const myHand = (T, N, tool) => {
  const S = '#e6b795', P = [], seg = (a, b, r0, r1) => { const A = new T.Vector3(...a), B = new T.Vector3(...b), d = B.clone().sub(A), g = new T.CylinderGeometry(r1, r0, d.length(), 10).applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), d.normalize())).translate((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2); P.push([g, S], [ball(T, r0).translate(...a), S], [ball(T, r1).translate(...b), S]); };
  P.push([ball(T, .037, 1.05, .62, 1.25).rotateX(-.35).translate(.012, .083, .092), S]);
  for (let i = 0; i < 4; i++) { const u = (i - 1.2) * .0165 + .012; seg([u, .093, .062], [u * .8, .088 - i * .004, .024 + i * .008], .0095, .0088); seg([u * .8, .088 - i * .004, .024 + i * .008], [u * .45, .055 - i * .001, .014 + i * .012], .0088, .0068); }
  seg([-.022, .078, .088], [-.026, .064, .05], .0125, .0105); seg([-.026, .064, .05], [-.007, .05, .022], .0102, .008); seg([.013, .087, .115], [.022, .102, .17], .024, .025);
  for (let i = 0; i < 4; i++) P.push([ball(T, .05 + i * .006, 1, .92, .62).rotateX(-.3).translate(.024 + i * .006, .108 + i * .017, .19 + i * .052), i % 2 ? '#c4ccd2' : '#d3dadf']); P.push([new T.TorusGeometry(.034, .011, 8, 18).rotateX(-.3).translate(.022, .1, .162), '#9aa6b0'], ...tool); return mesh(T, N, P, { line: .55 });
};
const tilt = (g, y) => g.translate(0, y, 0).rotateX(.42).rotateZ(-.12);
// 纸灯：竹骨、暖光，一面写字（单字最后一笔戳破，漏一点光）
const wordLamp = (T, N, s, { r = .13, h = .22, c = '#ffd9a0' } = {}) => {
  const g = new T.Group(), B = '#8a4b32'; g.add(mesh(T, N, [[cy(T, r * .7, r * .7, .016, 6).translate(0, h / 2, 0), B], [cy(T, r * .7, r * .7, .016, 6).translate(0, -h / 2, 0), B], ...[0, 1, 2, 3, 4, 5].map((i) => [cy(T, .004, .004, h, 5).translate(Math.sin(i * 1.047) * r * .7, 0, Math.cos(i * 1.047) * r * .7), B]), [cy(T, .003, .003, .16, 4).translate(0, h / 2 + .08, 0), '#6d5240'], [cy(T, .003, .009, .1, 5).translate(0, -h / 2 - .05, 0), '#c0452f']])); g.add(mesh(T, N, [[cy(T, r * .68, r * .68, h * .97, 6, true), c]], { emissive: .85, line: .1 }));
  if (s) for (const q of [1, -1]) { const f = page(T, N, r * .66, h * .86, (x, w, H) => { const L = [...s], n = L.length, fz = n > 1 ? H * .235 : w * .86; x.fillStyle = '#3a1d14'; x.font = `${fz}px ${FONT.kai}`; L.forEach((ch, i) => x.fillText(ch, w / 2, n > 1 ? H * (.14 + i * .24) : H * .5)); if (n === 1) { x.fillStyle = '#fff6d8'; x.beginPath(); x.ellipse(w * .74, H * .7, w * .05, H * .03, .6, 0, 7); x.fill(); } }, { bg: c, k: 1100, flat: false }); f.position.z = q * r * .605; if (q < 0) f.rotation.y = Math.PI; f.castShadow = false; g.add(f); } return g;
};
const P = {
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
  // ---- E2：第四至八章 ----
  // 穿在身上的旧羽绒服（挂 人/B：胸骨后 .16，几何往前补回来）
  puffer: (T, N) => { const P = []; for (let i = 0; i < 6; i++) { const y = .13 - i * .085, k = [.8, 1, 1.02, 1.0, .98, 1.0][i]; P.push([new T.TorusGeometry(1, .24, 7, 22).rotateX(Math.PI / 2).scale(.168 * k, .175, .128 * k).translate(0, y, .165), i % 2 ? '#6f7c8a' : '#677482']); } for (const s of [-1, 1]) P.push([new T.SphereGeometry(1, 10, 7).scale(.085, .075, .085).translate(s * .185, .105, .165), '#6a7785']); P.push([new T.BoxGeometry(.075, .055, .1).rotateZ(-.35).translate(.185, .165, .175), '#c9964a']); for (let i = 0; i < 5; i++) P.push([new T.BoxGeometry(.07, .014, .02).translate(0, .1 - i * .085, .33), '#e6dcc4'], [new T.IcosahedronGeometry(.013, 0).translate(.03, .1 - i * .085, .335), '#e6dcc4']); return mesh(T, N, P); },
  // 羽毛 / 一根白发 / 石子 / 单张纸 / 小票
  feather: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 8, 4).scale(.022, .004, .07), '#fbfaf4'], [new T.CylinderGeometry(.002, .003, .17, 4).rotateX(Math.PI / 2), '#e4dcc8']]),
  whitehair: (T, N) => mesh(T, N, [[new T.TorusGeometry(.12, .0035, 4, 14, 1.9), '#ffffff']]),
  pebble: (T, N) => mesh(T, N, [[new T.IcosahedronGeometry(.035, 1).scale(1.2, .7, 1), '#8d8778']]),
  sheet: (T, N) => { const g = new T.PlaneGeometry(.2, .28, 4, 6).rotateX(-Math.PI / 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(p.getZ(i) * 9) * .012); g.computeVertexNormals(); return mesh(T, N, [[g, '#f3ead3'], ...[-2, -1, 0, 1, 2].map((i) => [new T.BoxGeometry(.008, .002, .19).translate(i * .032, .015, 0), '#4a4440'])]); },
  receipt: (T, N) => mesh(T, N, [[new T.BoxGeometry(.055, .003, .11), '#f7f5ee'], [new T.BoxGeometry(.056, .004, .002), '#d8d3c6']]),
  // 账本（摊开）/ 合上的本子
  ledger: (T, N) => mesh(T, N, [...[-1, 1].map((s) => [new T.BoxGeometry(.15, .014, .23).rotateZ(s * .12).translate(s * .076, .01, 0), '#f1e7cf']), [new T.BoxGeometry(.02, .02, .235), '#3f5566'], ...[-1, 1].flatMap((s) => [0, 1, 2, 3].map((i) => [new T.BoxGeometry(.006, .003, .15 + (i * 7 % 3) * .015).rotateZ(s * .12).translate(s * (.03 + i * .03), .019 + i * .003, 0), '#4a4440']))]),
  book: (T, N) => mesh(T, N, [[new T.BoxGeometry(.17, .03, .24), '#efe4c8'], [new T.BoxGeometry(.176, .006, .246).translate(0, .016, 0), '#3f5566'], [new T.BoxGeometry(.176, .006, .246).translate(0, -.016, 0), '#3f5566'], [new T.BoxGeometry(.03, .004, .13).translate(-.055, .02, -.04), '#efe4c8']]),
  // 包袱 / 布袋 / 篓子
  bundle: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 14, 9).scale(.17, .13, .14), '#8a6f54'], [new T.ConeGeometry(.05, .09, 6).rotateZ(.9).translate(.05, .15, 0), '#7a6149'], [new T.ConeGeometry(.05, .09, 6).rotateZ(-.9).translate(-.05, .15, 0), '#7a6149'], [new T.IcosahedronGeometry(.035, 0).translate(0, .13, 0), '#6b543f']]),
  letterbag: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 12, 8).scale(.13, .16, .09).translate(0, .02, 0), '#9a8a68'], [new T.TorusGeometry(.05, .012, 5, 12).rotateX(Math.PI / 2).translate(0, .16, 0), '#6b4e3a'], [new T.BoxGeometry(.05, .1, .02).rotateZ(.3).translate(.02, .2, 0), '#efe4c8']]),
  basket: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.2, .15, .26, 14, 1, true).translate(0, .13, 0), '#a98a56'], ...[.02, .13, .25].map((y) => [new T.TorusGeometry(.155 + y * .19, .012, 5, 16).rotateX(Math.PI / 2).translate(0, y, 0), '#7c6238']), ...Array.from({ length: 9 }, (_, i) => [new T.CylinderGeometry(.026, .022, .2, 6).rotateX(1.2 + i % 3 * .3).rotateY(i * 1.4).translate(Math.cos(i * 2.4) * .09, .2, Math.sin(i * 2.4) * .09), i % 2 ? '#2b2826' : '#3a3430'])]),
  // 蒲扇 / 锅盖 / 带骨羊腿 / 五只杯与酒坛由模型库出
  fan: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.13, .13, .008, 16).rotateX(Math.PI / 2).scale(1, 1.1, 1).translate(0, .2, 0), '#d2b476'], [new T.CylinderGeometry(.011, .014, .2, 6).translate(0, .0, 0), '#8a6a45'], ...[-1, 0, 1].map((i) => [new T.CylinderGeometry(.004, .004, .26, 4).rotateZ(i * .5).translate(-i * .045, .19, .006), '#a98a4e'])]),
  lid: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 18, 6, 0, 7, 0, 1.57).scale(.36, .14, .36), '#8d7440'], [new T.CylinderGeometry(.03, .04, .07, 8).translate(0, .16, 0), '#6b5630']]),
  lambleg: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 12, 8).scale(.085, .075, .14).translate(0, .05, .06), '#a9672f'], [new T.CylinderGeometry(.014, .018, .2, 7).rotateX(Math.PI / 2).translate(0, .05, -.15), '#efe3c8'], [new T.IcosahedronGeometry(.026, 0).translate(0, .05, -.25), '#efe3c8']]),
  // 短刀 / 簪子 / 泥哨 / 柴枝 / 老姜 / 硬币
  knife: (T, N) => mesh(T, N, [[new T.BoxGeometry(.006, .026, .19).translate(0, 0, .15), '#cdd5d4'], [new T.CylinderGeometry(.013, .015, .11, 7).rotateX(Math.PI / 2), '#5a4032']]),
  hairpin: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.003, .005, .15, 6).rotateX(Math.PI / 2), '#b98d45'], [new T.IcosahedronGeometry(.011, 0).translate(0, 0, .078), '#c9a05a']]),
  whistle: (T, N) => mesh(T, N, [[new T.SphereGeometry(1, 10, 7).scale(.024, .024, .038), '#b98a63'], [new T.IcosahedronGeometry(.017, 1).translate(0, .024, .03), '#b98a63'], [new T.ConeGeometry(.012, .04, 6).rotateX(-1.9).translate(0, .012, -.045), '#a07450'], [new T.ConeGeometry(.005, .014, 5).rotateX(Math.PI / 2).translate(0, .024, .052), '#6b4e3a']]),
  stick: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.018, .026, .5, 6).rotateX(Math.PI / 2), '#7a5b42'], [new T.CylinderGeometry(.008, .012, .16, 5).rotateX(.8).translate(.01, .05, .08), '#7a5b42']]),
  timber: (T, N) => mesh(T, N, [0, 1, 2, 3, 4, 5, 6].map((i) => [new T.BoxGeometry(.055, .055, .9 - (i % 3) * .06).translate((i % 3 - 1) * .065, (i / 3 | 0) * .06, 0), i % 2 ? '#8a6238' : '#4a3a30'])),
  ginger: (T, N) => mesh(T, N, [[new T.IcosahedronGeometry(.032, 1).scale(1.4, .8, .9), '#c9a063'], [new T.IcosahedronGeometry(.02, 1).translate(.035, .015, .01), '#d3ad70'], [new T.IcosahedronGeometry(.016, 1).translate(-.03, .012, -.012), '#bd9457']]),
  coin: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.0165, .0165, .003, 18), '#dfe3e6'], [new T.CylinderGeometry(.011, .011, .004, 8), '#c3c9ce']], { line: .15 }),
  // 被子/外衣：披在 人/B
  cape: (T, N) => { const g = new T.CylinderGeometry(.17, .3, .62, 18, 5, true, Math.PI * .56, Math.PI * .88).translate(0, -.16, .13), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i) - .13), k = (.16 - p.getY(i)) * .06; p.setX(i, p.getX(i) + Math.sin(a * 9) * k); p.setZ(i, p.getZ(i) + Math.cos(a * 9) * k); } g.computeVertexNormals(); return mesh(T, N, [[g, '#6b7f86'], [new T.TorusGeometry(.17, .03, 6, 16, Math.PI * .88).rotateX(Math.PI / 2).rotateY(Math.PI * -.06 + Math.PI).scale(1, 1, .8).translate(0, .15, .13), '#7d9096']]); },
  quilt: (T, N) => { const g = new T.SphereGeometry(1, 16, 8, 0, 7, 0, 1.6).scale(.34, .4, .32), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getX(i), p.getZ(i)), k = 1 + Math.sin(a * 7) * .06 * (1 - p.getY(i) / .4); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); return mesh(T, N, [[g, '#9a5a46']]); },
  // 扫帚 / 砚 / 墨 / 笛 / 马克杯 / 镊子 / 赦书
  broom: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.013, .015, 1.25, 7).translate(0, .1, 0), '#9a7a4e'], [new T.ConeGeometry(.12, .42, 9).translate(0, -.66, 0), '#c2a35e'], [new T.TorusGeometry(.045, .01, 5, 10).rotateX(Math.PI / 2).translate(0, -.5, 0), '#7c5a40']]),
  inkstone: (T, N) => mesh(T, N, [[new T.BoxGeometry(.13, .028, .19), '#3d3f45'], [new T.CylinderGeometry(.045, .045, .004, 16).scale(1, 1, 1.4).translate(0, .015, .012), '#17171a']]),
  inkstick: (T, N) => mesh(T, N, [[new T.BoxGeometry(.028, .014, .085), '#1e1d20'], [new T.BoxGeometry(.029, .015, .012).translate(0, 0, -.02), '#c9a24a']]),
  flute: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.012, .013, .44, 8).rotateX(Math.PI / 2), '#a98f4e'], ...[0, 1, 2, 3, 4].map((i) => [new T.IcosahedronGeometry(.0045, 0).translate(0, .012, .02 + i * .032), '#2b2622']), ...[-.2, .2, -.06].map((z) => [new T.TorusGeometry(.013, .003, 4, 10).translate(0, 0, z), '#7a2f24'])]),
  mug: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.038, .036, .09, 16, 1, true).translate(0, .045, 0), '#e8e4da'], [new T.CylinderGeometry(.035, .035, .004, 16).translate(0, .07, 0), '#b9c8cc'], [new T.CylinderGeometry(.036, .036, .004, 16), '#e8e4da'], [new T.TorusGeometry(.024, .006, 5, 12).translate(.052, .045, 0), '#e8e4da']]),
  pardon: (T, N) => mesh(T, N, [[new T.BoxGeometry(.19, .004, .24).rotateX(.08), '#e9d9a8'], ...[-1, 0, 1].map((i) => [new T.BoxGeometry(.012, .003, .15).translate(i * .045, .004, -.01), '#3f3a36']), [new T.BoxGeometry(.045, .004, .045).translate(-.05, .006, .07), '#b2402e']]),
  // ---- 序章：我的手（第一人称特写） ----
  hand_brush: (T, N) => myHand(T, N, [[tilt(cy(T, .0065, .0065, .2), .13), '#b98b56'], [tilt(cy(T, .011, .003, .04), .018), '#efe6d6']]),
  hand_tweezers: (T, N) => myHand(T, N, [-1, 1].map((q) => [cy(T, .0045, .0016, .13, 6).rotateZ(q * .05).translate(q * .004, .064, 0).rotateX(.42), '#c9cdcd'])),
  hand_pen: (T, N) => myHand(T, N, [[tilt(cy(T, .0058, .0062, .13), .088), '#23211f'], [tilt(cy(T, .004, .0012, .022), .011), '#d9b458']]),
  hand_bone: (T, N) => myHand(T, N, [[tilt(bx(T, .022, .16, .005), .08), '#ece2c8']]),
  // ---- 庐山 ----
  sword_flat: (T, N) => mesh(T, N, [[bx(T, .055, .035, .82), '#4d3a34'], [bx(T, .06, .04, .05).translate(0, 0, .16), '#b99544'], [bx(T, .15, .045, .035).translate(0, 0, .43), '#b99544'], [cy(T, .017, .017, .17).rotateX(Math.PI / 2).translate(0, 0, .53), '#7a3528'], [ball(T, .024).translate(0, 0, .62), '#b99544'], [cy(T, .006, .022, .16, 6).rotateX(Math.PI / 2).translate(.03, 0, .72), '#b8432f']]),
  bowl: (T, N) => mesh(T, N, [[cy(T, .062, .032, .048, 16, true), '#dfe3d6'], [cy(T, .034, .036, .012, 14).translate(0, -.026, 0), '#c9ccb9'], [cy(T, .056, .056, .003, 16).translate(0, .012, 0), '#a5793f']]),
  teapot: (T, N) => mesh(T, N, [[ball(T, .1, 1, .8, 1), '#6d5a4a'], [cy(T, .014, .022, .12, 8).rotateZ(-.9).translate(.115, .035, 0), '#6d5a4a'], [new T.TorusGeometry(.062, .009, 6, 14, 3.14).translate(0, .06, 0), '#4f4037'], [ball(T, .022).translate(0, .082, 0), '#4f4037']]),
  eggs: (T, N) => mesh(T, N, [[ball(T, .024, 1, 1.28, 1).rotateZ(.5).translate(-.024, 0, 0), '#efdcc0'], [ball(T, .024, 1, 1.28, 1).rotateZ(-.6).translate(.024, .004, .012), '#e3c9a4']], { line: .25 }),
  egg: (T, N) => mesh(T, N, [[ball(T, .024, 1, 1.28, 1), '#efdcc0']], { line: .25 }),
  shoes: (T, N) => { const g = new T.Group(); for (const q of [-1, 1]) { const o = P.shoe(T, N); o.position.set(q * .07, 0, q * .03); o.rotation.y = q * .12; g.add(o); } return g; },
  iou: (T, N) => page(T, N, .44, .56, (x, w, h) => { x.strokeStyle = '#c9b88e'; x.strokeRect(6, 6, w - 12, h - 12); vtext(x, '欠酒三壶', w * .8, h * .16, w * .2, h * .2); vtext(x, '来日还以金樽', w * .5, h * .12, w * .15, h * .145); vtext(x, '李白', w * .2, h * .55, w * .22, h * .23); }, { flat: false, curl: .02, bg: '#efe6cf' }),
  teapaper: (T, N) => page(T, N, .2, .27, () => { }, { curl: .006, bg: '#d9c39a' }),
  granny_letter: (T, N) => page(T, N, .2, .27, (x, w, h) => lines(x, w, h, 5), { curl: .006, bg: '#d9c39a' }),
  firewood: (T, N) => mesh(T, N, [...Array.from({ length: 11 }, (_, i) => [cy(T, .028, .024, .62, 6).rotateZ(Math.PI / 2 + (i % 3 - 1) * .05).translate((i % 3) * .02, (i / 4 | 0) * .05, (i % 4 - 1.5) * .055), i % 2 ? '#8a6a4c' : '#735640']), ...[-.16, .18].map((x) => [new T.TorusGeometry(.12, .01, 5, 14).rotateY(Math.PI / 2).translate(x, .05, 0), '#c9ab6b'])]),
  // ---- 长安 ----
  lamp_: (T, N) => wordLamp(T, N, ''), torch: (T, N) => { const g = new T.Group(); g.add(mesh(T, N, [[cy(T, .016, .022, .6), '#6d4d36'], [cy(T, .034, .024, .1).translate(0, .32, 0), '#4a3428']]), mesh(T, N, [[ball(T, .05, 1, 1.7, 1).translate(0, .43, 0), '#ffb14a'], [ball(T, .028, 1, 1.8, 1).translate(.02, .5, 0), '#ffe08a']], { emissive: 1, line: 0 })); return g; },
  lamp_wrong: (T, N) => wordLamp(T, N, '大下大平', { r: .19, h: .38 }), lamp_right: (T, N) => wordLamp(T, N, '天下太平', { r: .19, h: .38 }),
  ...Object.fromEntries([...'人月家'].flatMap((c) => [['lamp_' + c, (T, N) => wordLamp(T, N, c)], ['word_' + c, (T, N) => page(T, N, .26, .26, (x, w, h) => vtext(x, c, w / 2, h * .52, w * .8, 0))]])),
  word_blank: (T, N) => page(T, N, .26, .26, () => { }),
  sign: (T, N) => page(T, N, .34, .6, (x, w, h) => vtext(x, '卖灯', w / 2, h * .28, w * .7, h * .42, '#2a1a14', FONT.kai), { bg: '#e9cf9c', flat: false, k: 500 }),
  lampstring: (T, N) => { const g = new T.Group(); [[-.02, -.1, .03, '#ffd9a0'], [.12, -.2, -.02, '#ffb48a'], [-.13, -.26, 0, '#ffc97a'], [.03, -.38, .04, '#ffd9a0'], [-.05, -.52, -.03, '#ffae90']].forEach(([x, y, z, c]) => { const l = wordLamp(T, N, '', { r: .085, h: .14, c }); l.position.set(x, y, z); g.add(l); }); return g; },
  halfbread: (T, N) => mesh(T, N, [[new T.CylinderGeometry(.075, .08, .024, 14, 1, false, 0, Math.PI), '#c98f4e'], [new T.CylinderGeometry(.05, .055, .028, 12, 1, false, 0, Math.PI), '#ddb06c']]),
  leafbread: (T, N) => mesh(T, N, [[ball(T, .085, 1, .42, 1), '#7f8f5a'], [new T.TorusGeometry(.082, .005, 5, 16).scale(1, .45, 1), '#c9ab6b']]),
  boot: (T, N) => mesh(T, N, [[cy(T, .052, .046, .24).translate(0, .15, -.03), '#2f2c30'], [ball(T, .05, .95, .72, 2).translate(0, .038, .035), '#2f2c30'], [bx(T, .085, .018, .22).translate(0, .009, .03), '#d9ccb0']]),
  note: (T, N) => page(T, N, .24, .3, (x, w, h) => lines(x, w, h, 7), { bg: '#f1ead8' }),
  tissue: (T, N) => mesh(T, N, [[bx(T, .1, .025, .055), '#dfe8ec'], [bx(T, .05, .027, .03), '#8fb4c4']]),
  tongs: (T, N) => mesh(T, N, [-1, 1].map((q) => [cy(T, .006, .008, .5, 6).rotateZ(q * .06).translate(q * .014, 0, 0), '#3a3836'])),
  // ---- 辋川 ----
  ink: (T, N) => mesh(T, N, [[bx(T, .032, .075, .014), '#24221f'], [bx(T, .02, .03, .016).translate(0, .012, 0), '#b9964a']], { line: .25 }),
  poem_luzhai: (T, N) => page(T, N, .2, .3, (x, w, h) => ['空山不见人', '但闻人语响', '返景入深林', '复照青苔上'].forEach((s, i) => vtext(x, s, w * (.83 - i * .22), h * .16, w * .15, h * .165)), { bg: '#f1ead8', k: 900 }),
  purse: (T, N) => mesh(T, N, [[ball(T, .05, 1, .95, .8), '#8a5a3c'], [cy(T, .034, .018, .035).translate(0, .055, 0), '#8a5a3c'], [new T.TorusGeometry(.02, .005, 5, 12).rotateX(Math.PI / 2).translate(0, .044, 0), '#c9ab6b']]),
  stool: (T, N) => mesh(T, N, [[new T.BoxGeometry(.42, .05, .34).translate(0, .31, 0), '#6d4333'], ...[[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([x, z]) => [new T.CylinderGeometry(.022, .026, .3, 6).translate(x * .16, .15, z * .12), '#5a3a2c'])]),
};
export default P;
