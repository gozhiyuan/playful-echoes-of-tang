// 回乡偶书 —— 母题：水面。水上是八十六岁的人，水里还是当年离家的那个孩子。
// 倒影 = 整个布景上下翻一份，中间隔一层会动的水。
import * as THREE from 'three'; import * as N from '../../../engine/nature.js'; import * as A from '../../../engine/arch.js'; import { FX, C } from '../../../engine/cinefx.js'; import { mulberry } from '../../../engine/paint.js';
export default { id: 'x_huixiang', async create(S) {
  const fx = new FX(S), E = S.ease, L = S.lines, U = S.post.u, port = S.aspect < 1, D = S.dur, cl = (x) => Math.max(0, Math.min(1, x)), sg = (t, a, b) => cl((t - a) / (b - a)), io = (t, a, b) => E.inOut(sg(t, a, b)), mix = (a, b, k) => a + (b - a) * k;
  const s = L.map((l) => l.cut ?? l.start), e = L.map((l) => l.end), meet = S.cues.meet, laugh = S.cues.laugh, still = S.cues.still; S.subtitles.color = '#f6efdd'; S.subtitles.halo = '#1c2624'; S.titleColor = '#26302c'; S.titleEnd = s[0] - .2;
  if (S.F.c2_hz_home) { S.say(still + 1.6, still + 3.9, '贺知章：不认得才好。', 'He Zhizhang: Better that he does not know me.'); S.say(still + 4.1, still + 7.6, '贺知章：我就能从头，再给他讲一遍。', 'He Zhizhang: I can tell him all of it, from the start.'); }
  const c1 = e[0] + .9, c2 = s[1] - .5, c3 = meet - .3, c4 = s[3] - .7, c5 = still - .1, cF = s[3] + 2.5;
  // ---------- 岸上的一切（之后整份翻到水下） ----------
  const env = new THREE.Group(), fm = N.foliageMat(); const put = (p, x, z, deg = 0, y = 0, k = 1) => { const q = A.pc(); A.put(q, p, x, y, z, deg, k); if (q.s.length + q.g.length) env.add(N.mesh(A.geo(q))); if (q.f.length) env.add(N.mesh(N.merge(q.f), fm)); };
  const JN = { column: '#6b4a3c', beam: '#6b4a3c', beam2: '#7d6a58', plaster: '#f1ece0', door: '#6d4636', lattice: '#5d4438', tile: '#4d575c', ridge: '#353d42', gold: '#8d7a55', soffit: '#cdbf9f' };
  put(A.hall({ w: 9, d: 6, h: 3, colors: JN, lit: false, seed: 2, brackets: false }), -9, -15, 8, .5); put(A.hall({ w: 7, d: 5, h: 2.7, colors: JN, lit: false, seed: 4, brackets: false }), 1.5, -17, -4, .5); put(A.lou({ w: 8, d: 6, h: 2.8, colors: JN, lit: false, seed: 5 }), 11, -16, -10, .5); put(A.hut({ w: 5, d: 4, seed: 3, lit: false }), -17, -12, 24, .4); put(A.wall({ l: 9, h: 2, colors: JN }), -2.6, -13, 0, .5);
  put(A.bridge({ l: 12, w: 3, rise: 2.7, kind: 'stone' }), -3.6, -6.5, 90, .5); const st = '#aaa795';
  put(A.pc({ s: [N.box(60, 1.3, 12, { color: '#93907f', pos: [0, -.1, -17.8], jitter: .2 }), N.box(8.4, .56, 7, { color: st, pos: [7, .28, -1.6], jitter: .15 }), N.box(8.6, .12, 7.2, { color: '#c7c3b2', pos: [7, .56, -1.6], jitter: .2 }), N.box(5, 1.2, 4, { color: '#93907f', pos: [-11.8, -.1, -6.5], jitter: .2 })] }), 0, 0);
  { const r = mulberry(3), q = []; for (let i = 0; i < 40; i++) q.push(N.box(.5 + r() * .5, .22, .1, { color: r() > .5 ? '#8c8a79' : '#a29f8c', pos: [3.1 + r() * 7.8, .12 + (i % 2) * .22, 1.9] })); env.add(N.mesh(q)); }
  const wl = [1, 2, 3].map((k) => N.tree('willow', k + 6, { color: ['#a4bd6e', '#94b069', '#b3c57c'][k - 1], bark: '#5f5348', h: 6.6 })); env.add(N.mesh(wl[0], fm, { pos: [10.2, .5, -4.6], scale: 1.05 }), N.mesh(wl[1], fm, { pos: [-11.5, .4, -7.5], scale: 1.15, rotY: 1 }), N.mesh(wl[2], fm, { pos: [5, .5, -11.5], scale: .95, rotY: 2 })); const bl = N.tree('blossom', 5, { color: '#eec2c0', bark: '#4b3f3a', h: 5 }); env.add(N.mesh(bl, fm, { pos: [-5.6, .5, -11.6], scale: 1 }), N.mesh(bl, fm, { pos: [15, .5, -10], scale: 1.1, rotY: 2 }));
  put(A.jars(5, 3), 4.4, -4.3, 20, .6); put(A.crate(), 5.8, -4.4, 12, .6);
  S.scene.add(env); const hills = fx.peaks([[.1, .5, .4, 11, 2], [.88, .6, .4, 12, 2], [.42, .42, .34, 13, 2.2], [.65, .5, .3, 14, 2]], { w: 1536, h: 512, mist: .9 });
  const hk = { w: 260, h: 78, ink: '#3a4643', hi: '#6f9a94', lo: '#c2c49a', fog: .5, fogC: '#e9e8d6' }; const hl = fx.layer(hills, { ...hk, pos: [0, 24, -110], order: 2 });
  const mir = env.clone(true); mir.scale.y = -1; S.scene.add(mir); mir.traverse((o) => { o.castShadow = false; }); const hl2 = fx.layer(hills, { ...hk, pos: [0, -24, -110], order: 2 }); hl2.scale.y = -1;
  const skyM = fx.quad('float n=fb(p*vec2(.22,.4)+vec2(uTime*.002,0.));vec3 c=mix(vec3(.945,.93,.85),vec3(.66,.80,.80),smoothstep(-.1,1.1,abs(p.y-uH)+(n-.5)*.5));c=mix(c,vec3(.98,.965,.91),smoothstep(.5,.75,n)*.6);o=vec4(c,1.);', { uH: { value: 0 } }, { order: -900, head: 'uniform float uH;' }); S.sky.visible = false;
  fx.mist({ w: 200, h: 15, pos: [0, 5, -60], order: 3, color: '#eeeadb', a: .9, seed: 2 });
  // ---------- 水 ----------
  const uR = Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, -9, 0));
  const water = fx.plane('uniform vec4 uR[4];uniform float uK;void main(){vec2 q=vWP.xz;float d=vD;float n=fb(q*vec2(.035,.10)+vec2(uTime*.006,0.)),m=texture2D(uNoise,q*vec2(.05,.42)+vec2(uTime*.012,uTime*.02)).r,l=texture2D(uNoise,q*vec2(.11,1.1)-vec2(uTime*.015,.0)).r;vec3 c=mix(vec3(.50,.66,.62),vec3(.30,.47,.46),smoothstep(.3,.7,n));float a=mix(.36,.66,smoothstep(4.,40.,d));float ln=smoothstep(.60,.70,m*.6+l*.4);c=mix(c,vec3(.93,.95,.88),ln*.8);a=mix(a,.82,ln*.75);float dk=smoothstep(.40,.30,m*.5+l*.5);c=mix(c,vec3(.16,.28,.29),dk*.6);a=mix(a,.7,dk*.5);for(int i=0;i<4;i++){float t=uTime-uR[i].z;if(t>0.&&t<9.){float r=length(q-uR[i].xy);float w=0.;for(int k=0;k<4;k++){float R=t*1.15-float(k)*.34;if(R>0.)w+=smoothstep(.10+.02*R,0.,abs(r-R+(n-.5)*.12))*exp(-R*.32)*(1.-float(k)*.2);}w*=uR[i].w;c=mix(c,vec3(.97,.98,.93),min(w,1.));a=mix(a,.95,min(w,1.)*.85);}}a=mix(a,1.,uK);c=mix(c,vec3(.93,.94,.88),uK*.9);float f=smoothstep(30.,90.,d);c=mix(c,vec3(.90,.91,.83),f);a=mix(a,.96,f);gl_FragColor=vec4(c,a);}', { uR: { value: uR }, uK: { value: 0 } }, { w: 240, h: 130, rot: [-Math.PI / 2, 0, 0], pos: [0, 0, -35], order: 20, head: '' }); water.material.depthWrite = false;
  // ---------- 船 ----------
  const boatG = new THREE.Group(), bg = A.boat({ l: 6.4, lit: false }); { const q = A.pc(); A.put(q, bg); boatG.add(N.mesh(A.geo(q), N.solidMat({ side: THREE.DoubleSide }))); } S.scene.add(boatG); const boatR = boatG.clone(true); const bR = new THREE.Group(); bR.add(boatR); bR.scale.y = -1; S.scene.add(bR);
  // ---------- 人 ----------
  const he = await S.actor('hezhizhang', 'idle'), heR = await S.actor('hezhizhang', 'idle'), boy = await S.actor('child', 'idle'), man = await S.actor('boatman', 'row'), manR = await S.actor('boatman', 'row'), kids = []; for (let i = 0; i < 3; i++) kids.push(await S.actor('child', 'run')); const k0R = await S.actor('child', 'idle');
  const flip = [heR, boy, manR, k0R]; const rg = new THREE.Group(); rg.scale.y = -1; S.scene.add(rg); flip.forEach((a) => { rg.add(a.g); a.g.traverse((o) => { o.castShadow = false; }); });
  // 三个孩子：衣色分开
  kids.forEach((k, i) => k.g.traverse((o) => { if (o.isMesh && i) { const m = o.material, c = o.material = m.clone(); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; c.userData = m.userData; c.color?.set(['#fff', '#ffd9b0', '#d9c8ff'][i]); } }));
  const heT = [[0, 'idle'], [s[0] + 1.6, 'nod'], [e[0] + .2, 'idle'], [c2, 'talk2'], [s[1] + 1.9, 'think'], [c3, 'idle'], [s[2] + 1.8, 'bow'], [c4, 'idle'], [s[3] + 1.5, 'nod'], [cF, 'idle'], [c5, 'idle'], [c5 + 4.5, 'nod'], [c5 + 7, 'idle']]; S.poseAt(he, heT); S.poseAt(heR, heT); S.poseAt(boy, [[0, 'idle'], [3.2, 'wave'], [5.6, 'idle'], [c5, 'idle'], [c5 + 4.5, 'wave'], [c5 + 7, 'idle']]);
  const kt = [[c3, 'run'], [meet + 1.5, 'startle'], [s[2] + .4, 'idle'], [s[2] + 2, 'point'], [c4, 'idle'], [s[3] + .2, 'bow'], [s[3] + 1.9, 'pointup'], [laugh - .2, 'laugh'], [c5, 'idle']]; kids.forEach((k, i) => S.poseAt(k, i ? [[c3, 'run', i * .3], [meet + 1.7 + i * .35, ['', 'think', 'idle'][i]], [s[2] + 1 + i * .5, ['', 'idle', 'talk3'][i]], [c4, 'idle'], [s[3] + 1.2, ['', 'talk2', 'shake'][i]], [laugh - .1 + i * .2, ['', 'clap', 'laugh'][i]]] : kt)); S.poseAt(k0R, [[0, 'idle']]);
  const DAY = { sun: [-.5, .72, .5], sunCol: '#fff6de', shade: '#8ea6a4', mist: '#eae8d8', top: '#9fc0c0', low: '#efe9d4', fog: [40, 190, 0, 0], stars: 0, moon: 0, disc: 0, cloud: .4, ink: '#26302e', paper: '#efe8d4' };
  // ---------- 镜头 ----------
  let PK = 1; const cam0 = S.cam.bind(S); S.cam = (x, y, z, tx, ty, tz, f, r) => cam0(tx + (x - tx) * PK, ty + (y - ty) * PK, tz + (z - tz) * PK, tx, ty, tz, f, r);
  const bx = (t) => -9.5 + t * .55, B1 = S.path([[0, 2.0, 1.25, 4.6, 2.05, -1.0, 0, 21], [s[0] - 1.6, 2.0, 1.25, 4.7, 2.0, -1.0, 0, 23], [s[0] + 1.9, 1.9, 1.2, 5.4, 1.8, -.12, 0, 36], [c1, 1.6, 1.4, 7.4, .5, .8, -1, 39]]);
  const B2 = S.path([[c1, 9, 3.4, 15, 0, 1.6, -5, 34], [c2 + .1, 7.4, 2.9, 14, 1, 1.7, -5, 34]]);
  const B3 = S.path([[c2, 7.6, 1.75, 2.5, 5.5, 1.62, -1.1, 28], [c3 + .1, 7.0, 1.72, 1.9, 5.5, 1.66, -1.1, 27]]);
  const B4 = S.path([[c3, 11.2, 1.02, 1.1, 5.4, 1.2, -1.5, 38], [s[2] + .5, 10.9, 1.05, .9, 5.4, 1.2, -1.45, 36], [c4 + .1, 10.4, 1.1, .7, 5.4, 1.25, -1.35, 34]]);
  const B5 = S.path([[c4, 3.7, 1.75, .1, 8.0, .95, -1.05, 34], [e[3], 3.9, 1.65, .0, 8.0, 1.0, -1.05, 31], [laugh, 3.6, 1.6, .7, 7.4, 1.0, -1.0, 34], [c5 + .1, 3.2, 1.65, 1.2, 7.1, 1.0, -.95, 36]]);
  // 孩子问完，镜头给老人的脸：先是一愣，张了张嘴，没有声音；孩子笑起来，他也只好笑一下
  const BF = S.path([[cF, 7.35, 1.86, -.6, 5.5, port ? 1.72 : 1.7, -1.1, 29], [c5 + .1, 7.0, 1.88, -.7, 5.5, port ? 1.76 : 1.76, -1.1, 27]]); const FACE = [[0, 'normal'], [c2, 'smile'], [s[1] + 1.8, 'normal'], [c3, 'smile'], [c4, 'smile'], [cF, 'surprise'], [cF + .75, 'talk1'], [cF + 1.05, 'neutral'], [cF + 1.35, 'talk2'], [cF + 1.55, 'sad'], [cF + 2.55, 'smile'], [c5, 'normal']];
  const B6 = S.path([[c5, 5.4, 1.5, 8.4, 5.4, 1.35, 0, 30], [c5 + 2.2, 5.4, 1.4, 8.4, 5.4, .9, 0, 30], [c5 + 4.4, 5.4, 1.9, 8.0, 5.4, -.6, 1.2, 29], [D - 1, 5.4, 1.9, 7.6, 5.4, -1.0, 1.2, 21]]);
  const hx = 5.5, hz = -1.1;
  return { dispose: () => fx.dispose(), update(t) {
    S.time(DAY); S.shadowR = 16; S.shadowAt.set(t < c1 ? 0 : 5, 0, -3); U.uLine.value = .62; U.uBloom.value = .16; U.uVig.value = .7; U.uSat.value = 1.05; U.uFade.value.set(.945, .93, .87, 0);
    PK = port ? t < c1 ? 1.05 : t < c2 ? 1.25 : t < c3 ? 1.35 : t < c4 ? 1.15 : t < c5 ? 1.2 : 1.12 : 1;
    if (t < c1) S.camAt(B1, t); else if (t < c2) S.camAt(B2, t); else if (t < c3) S.camAt(B3, t); else if (t < c4) S.camAt(B4, t); else if (t < cF) S.camAt(B5, t); else if (t < c5) S.camAt(BF, t); else S.camAt(B6, t);
    { const d = S.camera.getWorldDirection(new THREE.Vector3()); skyM.u.uH.value = -d.y / Math.tan(S.camera.fov * Math.PI / 360); }
    // 船：第一场镜头跟着船（船不动，水和岸动）；第二场靠岸
    const A1 = t < c1, bob = Math.sin(t * 1.5) * .03; let X = 0, Z = 0; if (A1) { X = 0; Z = -.55; env.position.x = mir.position.x = 6 - t * .32; env.position.z = mir.position.z = -4; } else { env.position.set(0, 0, 0); mir.position.set(0, 0, 0); X = mix(-6.5, 1.2, E.out(sg(t, c1 - 1.5, c2 + .8))); Z = 1.1; }
    boatG.position.set(X, bob, Z); boatG.rotation.set(Math.sin(t * 1.2) * .012, Math.PI / 2, Math.sin(t * 1.5) * .02); boatR.position.copy(boatG.position); boatR.rotation.copy(boatG.rotation); const onB = t < c2; boatG.visible = bR.visible = t < c4 || t >= c5;
    he.g.rotation.order = 'YXZ'; if (onB) { he.g.position.set(X + 1.95, .16 + bob, Z + .1); he.g.rotation.set(.0, .12, 0); } else { he.g.position.set(hx, .62, hz); he.g.rotation.set(0, t < c3 ? .75 : t < c5 ? 1.5 : .02, 0); if (t >= c5) he.g.position.set(4.95, .62, 1.35); }
    // 倒影：起初是孩子；一圈涟漪过后，变回老人。片尾反过来
    const sw = s[0] + 2.3, sw2 = c5 + 5.2; const young = t < sw || t >= sw2; const src = he.g; for (const a of [heR, boy]) { a.g.position.copy(src.position); a.g.rotation.copy(src.rotation); } if (onB) { boy.g.position.y += .2; } heR.g.visible = !young; boy.g.visible = young; if (!onB && t < c5) { heR.g.visible = false; boy.g.visible = false; }
    const pulse = (c) => Math.max(0, 1 - Math.abs(t - c) / .42); water.u.uK.value = .0 + .5 * E.inOut(Math.max(pulse(sw), pulse(sw2)));
    man.g.position.set(X - 2.15, .3 + bob, Z); man.g.rotation.set(0, Math.PI / 2, 0); manR.g.position.copy(man.g.position); manR.g.rotation.copy(man.g.rotation); man.g.visible = manR.g.visible = onB || t < c3;
    uR[0].set(X + 2.0, Z + 1.1, sw - 1.0 + 10, 1); uR[1].set(X - 1.7, Z + .9, (Math.floor((t - .4) / 2.4) * 2.4 + .4) + 10, onB ? .7 : 0); uR[2].set(5.3, 3.3, sw2 - .9 + 10, 1); uR[3].set(1.5, 3.4, c5 + 1.2 + 10, .5);
    // 孩子们从桥那头跑来
    const G0 = [[8.0, -1.5], [8.5, .35], [7.7, -2.4]]; kids.forEach((k, i) => { k.g.visible = t >= c3 - .05 && (t < c5 || i === 0); const u = E.out(sg(t, c3 - .2, meet + 1.5 + i * .3)), p = G0[i]; k.g.position.set(mix(p[0] + 4.4, p[0], u), .62, mix(p[1] - 4.2, p[1], u)); k.g.scale.setScalar([1, .9, 1.08][i]); k.g.rotation.set(0, mix([-.7, -1.0, -.7][i], [-1.41, -2.02, -1.07][i], E.inOut(sg(u, .75, 1))), 0); }); if (t >= c5) { kids[0].g.position.set(5.85, .62, 1.35); kids[0].g.rotation.y = -.05; } k0R.g.visible = t >= c5; k0R.g.position.copy(kids[0].g.position); k0R.g.rotation.copy(kids[0].g.rotation);
    { let f = 'normal'; for (const [a, b] of FACE) if (t >= a) f = b; he.face(f); if (t >= cF && t < c5) { const k = io(t, cF + 1.5, cF + 2.5); he.g.rotation.y = 1.42 + .1 * k; } }
    const cut = (a, w = .3) => Math.max(0, 1 - Math.abs(t - a) / w); let F = Math.max(cut(c1), cut(c2, .2), cut(c5, .5)); if (t < 1.1) F = 1 - sg(t, 0, 1.1); if (t > D - 1.7) F = sg(t, D - 1.7, D - .1); U.uFade.value.w = F;
  } };
} };
