// 长卷世界：与 World 同一套接口（剧情、玩法、存档不用改），但世界是几幅画，不是模型。
// 镜头只有取景（x, y, 画面高 vh），两层年代各画一遍，“揭”是两层之间一道纤维撕口。
import * as THREE from 'three';
import { Illus } from './illus.js';
import { Panel, mount } from './panel.js';
import { tex, untex } from './tex.js';
import { NOISE } from './glsl.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), clamp = (a, b, x) => Math.max(a, Math.min(b, x)), T12 = Math.tan(12 * Math.PI / 180), ease = (k) => k * k * (3 - 2 * k);
export const HOURS = { dawn: { tint: '#fff1e2', sat: .98, ex: 1 }, morning: { tint: '#fffaf0', sat: 1, ex: 1.02 }, day: { tint: '#ffffff', sat: 1.02, ex: 1.03 }, noon: { tint: '#ffffff', sat: 1.02, ex: 1.04 }, dusk: { tint: '#ffdcc0', sat: .98, ex: .95 }, sunset: { tint: '#ffd2ac', sat: 1, ex: .96 }, night: { tint: '#8fa6cf', sat: .72, ex: .74 }, rain: { tint: '#dbe4e6', sat: .82, ex: .92 }, mist: { tint: '#eef1ee', sat: .82, ex: 1 }, snow: { tint: '#eef3fb', sat: .84, ex: 1.02 } };
const PROP_V = `uniform float uTime,uSway,uSeed,uFlip;varying vec2 vUv;void main(){vUv=uv;vec3 p=position;float k=max(0.,p.y);p.x*=uFlip;p.x+=(sin(uTime*.9+uSeed+p.y*.5)*.6+sin(uTime*2.1+uSeed*3.+p.x)*.4)*uSway*.02*k*k*.25;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`;
const PROP_F = `uniform sampler2D uT;uniform float uAlpha,uSat,uEx,uBlur,uSeed;uniform vec3 uTint;varying vec2 vUv;${NOISE}
void main(){vec4 c=uBlur>0.?texture2D(uT,vUv,uBlur):texture2D(uT,vUv);if(c.a<.01)discard;float n=fbm(vUv*7.+uSeed),d=smoothstep(n-.14,n+.14,uAlpha*1.28-.14);gl_FragColor=vec4(grade(c.rgb,uTint,uSat,uEx),c.a*d);}`;
/** 石上的字：新刻的边口利、石粉还白；旧的圆了，进了苔 */
async function carve(o) {
  const N = 256, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); try { await document.fonts.load(`200px "EOT Brush"`, o.text); } catch { } x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '200px "EOT Brush","EOT Kai","KaiTi",serif'; const T = (dx, dy, f, bl = 0) => { x.filter = bl ? `blur(${bl}px)` : 'none'; x.fillStyle = f; x.fillText(o.text, N / 2 + dx, N / 2 + 8 + dy); };
  if (o.old) { T(2, 3, 'rgba(236,226,196,.45)', 2.5); T(0, 0, 'rgba(38,52,44,.72)', 1.6); x.globalCompositeOperation = 'destination-out'; let r = 9; for (let i = 0; i < 260; i++) { r = (r * 1103515245 + 12345) >>> 0; const a = (r >>> 8) % N, b = (r >>> 17) % N; x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.arc(a, b, 1 + (r % 5), 0, 7); x.fill(); } x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(86,120,72,.35)'; x.fillRect(0, N * .55, N, N); } else { T(3, 4, 'rgba(255,250,236,.85)', .8); T(0, 0, 'rgba(58,56,54,.92)', .4); }
  const im = await createImageBitmap(c, { imageOrientation: 'flipY', premultiplyAlpha: 'none' }), t = new THREE.Texture(im); t.flipY = false; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; t.userData = { w: N, h: N }; return t;
}
export class ScrollWorld {
  constructor(app) {
    this.app = app; this.scroll = this.v2 = true; this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(24, 16 / 9, .3, 200); this.THREE = THREE; this.D = 14; this.uTime = { value: 0 }; this.time = 0; this.points = {}; this.actors = new Map(); this.props = new Map(); this.panels = []; this.updaters = []; this.lamps = []; this.circles = []; this.boxes = []; this.decks = []; this.blanks = {}; this.times = {}; this.shake = 0; this.ceils = [];
    this.cam = { mode: 'follow', tgt: V(0, 0, 0), yaw: 0, pitch: 0, pos: V(0, 2, 14), look: V(0, 2, 0), x: 0, y: 2.4, vh: 6, sx: 0, sy: 2.4, svh: 6, k: 4, fov: 24, lead: 0, gx: 0, gy: 0 }; this.eras = [0]; this.era = 0; this.look_ = {}; this.peel = { k: 0, to: 0, x: .5, y: .5, other: 0 }; this.hf = (x) => this.groundAt(x); this.navDirty = false;
  }
  // ---------- 调色：每个年代一套，时辰再叠一层 ----------
  L(e) { return this.look_[e] ||= { tint: { value: new THREE.Color(1, 1, 1) }, sat: { value: 1 }, ex: { value: 1 }, t: { tint: new THREE.Color(1, 1, 1), sat: 1, ex: 1 } }; }
  tint(e) { return this.L(e).tint; } sat(e) { return this.L(e).sat; } ex(e) { return this.L(e).ex; }
  camY(H) { return Math.min(H * .45, 3); }
  async build(def) {
    this.def = def; this.eras = def.eras || [0]; this.era = this.eras[0]; this.H = def.H || 9; this.x0 = Infinity; this.x1 = -Infinity; const js = [];
    for (const [n, d] of def.panels.entries()) { this.x0 = Math.min(this.x0, d.x[0]); this.x1 = Math.max(this.x1, d.x[1]); if (n) this.scene.add(mount(d.x[0], .72, this.H, 0)); this.eras.forEach((e, i) => { if (i && !d.art?.[e]) return; const p = new Panel(this, { H: this.H, ...d }, e, i + 1); this.panels.push(p); this.scene.add(p.g); js.push(p); }); }
    for (const [k, p] of Object.entries(def.points || {})) this.points[k] = { x: p.x, z: p.z || 0, y: p.y ?? null, yaw: (p.deg || 0) * Math.PI / 180, d: p.d || 0 };
    for (const p of def.props || []) this.prop(p.id, p); for (const w of def.words || []) for (const e of this.eras) this.prop(`w_${w.text}${e}`, { ...w, art: '', era: e, old: e === this.eras[0] }); this.camera.layers.enableAll(); this._defLoad = js; await Promise.all(js.filter((p) => p.era === this.era).map((p) => p.load())); /* 另一层在后台装，第一次揭之前到手 */ this._rest = Promise.all(js.filter((p) => p.era !== this.era).map((p) => p.load())); await Promise.all([...this.props.values()].map((p) => p.ready)); return this;
  }
  panelAt(x) { return this.def?.panels.find((p) => x >= p.x[0] && x < p.x[1]) || this.def?.panels[x < this.x0 ? 0 : this.def.panels.length - 1]; }
  /** 画里一点（照原画的位置）推到它自己的深处：镜头一偏，贴在上头的人和东西跟画一起走。d 是深度（近 .6，远 -7，照 .d.webp） */
  deep(x, y, d) { const p = this.panelAt(x), rx = p ? (p.x[0] + p.x[1]) / 2 : x, ry = this.camY(p?.H || this.H || (p ? (p.x[1] - p.x[0]) / 1.75 : 9)), k = (this.D - d) / this.D; return [rx + (x - rx) * k, ry + (y - ry) * k, k]; }
  groundAt(x) { const p = this.panelAt(x); if (!p) return 0; const g = (Array.isArray(p.ground) ? p.ground : p.ground?.[this.era]) || [[0, .9], [p.x[1] - p.x[0], .9]], u = x - p.x[0]; let a = g[0], b = g[g.length - 1]; for (let i = 0; i < g.length - 1; i++) if (u >= g[i][0] && u <= g[i + 1][0]) { a = g[i]; b = g[i + 1]; break; } return a === b || b[0] === a[0] ? a[1] : a[1] + (b[1] - a[1]) * clamp(0, 1, (u - a[0]) / (b[0] - a[0])); }
  // ---------- 景物：树、酒坛、刻字……条件一变，墨色洇出来 ----------
  prop(id, o) {
    this.props.get(id)?.kill(); const at = typeof o.at === 'string' ? this.points[o.at] : o.at, x = (o.x ?? at?.x ?? 0) + (o.dx || 0), z = o.z ?? at?.z ?? 0, i = o.era != null ? this.eras.indexOf(o.era) + 1 : 0, L = this.L(o.era ?? this.eras[0]), path = `art/${o.art}.webp`;
    const u = { uTime: this.uTime, uT: { value: null }, uAlpha: { value: o.if ? 0 : 1 }, uTint: L.tint, uSat: L.sat, uEx: L.ex, uSway: { value: o.sway || 0 }, uSeed: { value: x * 1.7 }, uFlip: { value: o.flip ? -1 : 1 }, uBlur: { value: o.blur || 0 } };
    const p = { id, o, u, g: new THREE.Group(), on: !o.if, x, z, era: o.era }; this.scene.add(p.g); p.kill = () => { p.dead = 1; p.g.removeFromParent(); p.m?.geometry.dispose(); p.m?.material.dispose(); o.text ? p.u.uT.value?.dispose() : untex(path); this.props.delete(id); };
    p.ready = (o.text ? carve(o) : tex(path)).then((t) => { if (!t || p.dead) return; const h = (o.h || 1) * (o.d ? this.deep(x, 0, o.d)[2] : 1), w = h * t.userData.w / t.userData.h, G = new THREE.PlaneGeometry(w, h, 6, 10); G.translate(0, h / 2, 0); u.uT.value = t; p.w = w; p.m = new THREE.Mesh(G, new THREE.ShaderMaterial({ vertexShader: PROP_V, fragmentShader: PROP_F, uniforms: u, transparent: true, depthTest: false, depthWrite: false, side: THREE.DoubleSide })); p.m.frustumCulled = false; p.m.renderOrder = o.order ?? 9.8 + (z + (o.d || 0)) * 4; p.m.layers.set(i); p.g.add(p.m); });
    { const y = o.y ?? this.groundAt(x) + (o.dy || 0); if (o.d) { const [X, Y] = this.deep(x, y, o.d); p.g.position.set(X, Y, o.d); } else p.g.position.set(x, y, z); } this.props.set(id, p); return p;
  }
  // ---------- 作者 API（与 World 同名） ----------
  add(...o) { this.scene.add(...o); return o[0]; } point(n, x, z = 0, deg = 0, y = null) { this.points[n] = { x, z, yaw: deg * Math.PI / 180, y }; }
  P(n) { const p = typeof n === 'string' ? this.points[n] : n; if (!p) { console.warn('no point', n, this.def?.id); return { x: (this.x0 + this.x1) / 2, z: 0, yaw: 0 }; } return p; }
  onUpdate(f) { this.updaters.push(f); } lamp(x, y, z, r = 9, color = '#ffb25e', k = 1) { const l = { p: V(x, y, z), r, c: new THREE.Color(color), k, on: 1 }; this.lamps.push(l); return l; }
  heightAt(x) { return this.groundAt(x); } onDeck(x) { return this.panelAt(x)?.step === 'step_wood'; } solidAt() { return false; } ceiled() { return false; } box() { } circle() { } deck() { } bounds() { } setTerrain() { }
  band(x) { return this.panelAt(x)?.band || [-1, .9]; }
  blocked(x, z) { const b = this.band(x); return x < (this.lim?.[0] ?? this.x0 + .8) || x > (this.lim?.[1] ?? this.x1 - .8) || z < b[0] || z > b[1]; }
  tryMove(p, dx, dz) { const b = this.band(p.x + dx), nx = clamp(this.lim?.[0] ?? this.x0 + .8, this.lim?.[1] ?? this.x1 - .8, p.x + dx), nz = clamp(b[0], b[1], p.z + dz * .55), mv = Math.abs(nx - p.x) + Math.abs(nz - p.z) > 1e-4; if (Math.abs(this.groundAt(nx) - this.groundAt(p.x)) > .6) { p.z = nz; return false; } p.x = nx; p.z = nz; return mv; }
  route(x, z, tx, tz) { return [[clamp(this.x0 + .5, this.x1 - .5, tx), clamp(-1.6, 1.4, tz)]]; } dist(x, z, tx, tz) { return Math.hypot(x - tx, z - tz); }
  // ---------- 人物 ----------
  async spawn(id, model, at, pose = 'idle', era = null) { let a = this.actors.get(id); if (a && a.model !== model) { this.remove(id); a = null; } if (!a) { a = new Illus(id, model, this); this.actors.set(id, a); await a.load(); if (this.gone || this.actors.get(id) !== a) return a; this.scene.add(a.g); } this.setEra(a, era); this.place(a, at); a.setPose(pose); a.g.visible = true; return a; }
  setEra(a, era) { a.era = era; const l = era == null ? 0 : this.eras.indexOf(era) + 1; a.g.traverse((o) => o.layers.set(l)); }
  eraOf(a) { return a.era ?? this.drawing ?? this.era; }
  here(a) { return a.era == null || a.era === this.era; }
  place(a, at) { const p = this.P(at); a.pos.set(p.x, p.y ?? this.heightAt(p.x), p.z || 0); a.fly = p.y != null; a.dep = p.d || 0; a.yaw = a.targetYaw = p.yaw || 0; a.path = null; }
  remove(id) { const a = this.actors.get(id); if (a) { a.stop(); this.scene.remove(a.g); a.dispose(); this.actors.delete(id); } }
  // ---------- 时辰、颜料 ----------
  setTime(t, now) { this.timeName = t; this.isNight = t === 'night'; for (const e of this.eras) { const L = this.L(e), g = { ...(HOURS[t] || HOURS.day), ...(this.def?.look?.[e] || {}), ...(this.def?.times?.[t]?.[e] || {}) }; L.t = { tint: new THREE.Color().setStyle(g.tint, THREE.LinearSRGBColorSpace), sat: g.sat ?? 1, ex: g.ex ?? 1 }; if (now || !this._lit) { L.tint.value.copy(L.t.tint); L.sat.value = L.t.sat; L.ex.value = L.t.ex; } } this._lit = 1; return {}; }
  weather(k, now) { this.fogTo = { fog: 1, mist: .45, rain: .25, snow: .2 }[k] || 0; if (now) this.fog = this.fogTo; const f = ['rain', 'snow'].includes(k); if (f) { this.wxK = k; this.wxEra = this.era; this._wxT = this.time; } this.wxTo = f ? 1 : 0; if (now) this.wxA = this.wxTo; }
  /** 这一层年代现在下什么：长卷定义 wx:{年代:'snow'} 是一直下的，剧本 @weather 只落在当时那一层 */
  skyOf(e, v) { const k = this.def?.wx?.[e], a = e === this.wxEra ? this.wxA || 0 : 0; v.set(k === 'rain' ? 1 : this.wxK === 'rain' ? a : 0, k === 'snow' ? 1 : this.wxK === 'snow' ? a : 0); }
  paintSpot() { } clearSpots() { } paintAll(to = 1, ms = 3000) { this.wash = { a: this.w0 ?? 1, b: to, t: 0, T: Math.max(.01, ms / 1000) }; } litK() { return 1; }
  // ---------- 取景 ----------
  get port() { return this.camera.aspect < 1; }
  baseVh() { const a = this.camera.aspect; return Math.min(this.H * .96, a < .8 ? 7.2 : a < 1.35 ? 6.6 : 6); }
  /** 取景：x、y 是画面中心，vh 是画面高（米）。k 越大跟得越快 */
  frame(x, y, vh, k = 3) { Object.assign(this.cam, { mode: 'shot', sx: x, sy: y, svh: vh, k }); }
  shot(pos, look, fov = 40, k = 3) { this.frame(look.x, look.y, clamp(1.6, this.H * .96, 2 * pos.distanceTo(look) * Math.tan(fov * Math.PI / 360)), k); }
  cut() { const c = this.cam; c.x = c.sx; c.y = c.sy; c.vh = c.svh; } follow() { this.cam.mode = 'follow'; }
  updateCam(dt, player, input) {
    const c = this.cam, cam = this.camera; let tx = c.x, ty = c.y, tv = c.vh, k = 4;
    if (c.mode === 'follow' && player) { const base = this.baseVh(); c.zoom = clamp(.6, 1.35, (c.zoom || 1) * (1 + (input?.zoom || 0) * .25)); const want = player.moving || player.path ? player.dir * (this.port ? .5 : 1.3) : 0; c.lead += (want - c.lead) * Math.min(1, dt * 1.4); c.peek = (c.peek || 0) + ((input?.look.dy || 0) * .012); c.peek *= 1 - Math.min(1, dt * .8); tv = base * c.zoom; tx = player.pos.x + c.lead; ty = player.pos.y + tv * (this.port ? .24 : .255) + clamp(-.3, 2.4, c.peek); k = c.snap ? 1e3 : 3.2; c.snap = 0; }
    else if (c.mode === 'shot') { tx = c.sx; ty = c.sy; tv = c.svh; k = c.k; }
    else if (c.mode === 'gaze' && player) { c.gx = clamp(-7, 7, c.gx + (input?.look.dx || 0) * -.012); c.gy = clamp(-1.4, 5.5, c.gy + (input?.look.dy || 0) * .012); tx = player.pos.x + c.gx; ty = player.pos.y + 1.7 + c.gy; tv = c.gvh || 3.6; k = 6; }
    const s = 1 - Math.exp(-dt * k); c.x += (tx - c.x) * s; c.y += (ty - c.y) * s; c.vh += (tv - c.vh) * s; const asp = cam.aspect, hh = c.vh / 2, hw = hh * asp, pad = .25, cx = this.x1 - this.x0 < hw * 2 ? (this.x0 + this.x1) / 2 : clamp(this.x0 + hw - pad, this.x1 - hw + pad, c.x), cy = clamp(Math.min(hh + .2, this.H / 2), Math.max(this.H - hh, this.H / 2), c.y);
    let sx = 0, sy = 0; if (this.shake > 0) { this.shake -= dt; sx = (Math.random() - .5) * this.shake * .2; sy = (Math.random() - .5) * this.shake * .2; } const br = Math.sin(this.time * .35) * .05; cam.position.set(cx + sx + br, cy + sy + Math.sin(this.time * .27) * .03, c.vh / (2 * T12)); cam.rotation.set(0, 0, 0); cam.updateProjectionMatrix(); c.pos.copy(cam.position); c.look.set(cam.position.x, cam.position.y, 0);
    for (const p of this.panels) { const m = (p.a + p.b) / 2, o = cam.position.x - m; p.u.uRef.value.x = cam.position.x - 3 * Math.tanh(o / 3); p.g.visible = cam.position.x + hw + 1 > p.a && cam.position.x - hw - 1 < p.b; }
  }
  /** 世界坐标 → 屏幕 0..1 */
  screen(x, y, z = 0) { const q = V(x, y, z).project(this.camera); return [q.x * .5 + .5, .5 - q.y * .5]; }
  // ---------- 揭：两层之间 ----------
  other() { return this.eras[(this.eras.indexOf(this.era) + 1) % this.eras.length]; }
  /** 揭到 era 层；ms 为 0 立即换 */
  async lift(era, ms = 1700, from) { if (era === this.era || !this.eras.includes(era)) return; await this._rest; const P = this.peel; P.other = era; const f = from || this.app.pl?.pos; if (f) [P.x, P.y] = this.screen(f.x, (f.y || 0) + 1); if (ms) await new Promise((r) => { P.anim = { a: P.k, b: 1, t: 0, T: ms / 1000 * (1 - P.k * .6), r }; }); this.era = era; if (this.wxTo && this.time - this._wxT < 4) this.wxEra = era; /* 剧本先写天气再揭，说的是揭开的那一层 */ P.k = 0; P.anim = null; for (const a of this.actors.values()) if (!a.fly) a.pos.y = this.heightAt(a.pos.x); this.onEra?.(era); }
  /** 按住窥一眼：k 0..~.3 */
  peekTo(k) { const P = this.peel; if (P.anim) return; P.want = k; if (k && !P.k) { P.other = this.other(); const f = this.app.pl?.pos; if (f) [P.x, P.y] = this.screen(f.x, f.y + 1); } }
  // ---------- 每帧 ----------
  update(dt, player, input) {
    this.time += dt; this.uTime.value = this.time; for (const f of this.updaters) f(this.time, dt, this); for (const a of this.actors.values()) a.update(dt, this); const P = this.peel;
    if (P.anim) { const A = P.anim; A.t += dt / A.T; P.k = A.a + (A.b - A.a) * ease(Math.min(1, A.t)); if (A.t >= 1) { P.anim = null; A.r(); } } else if (P.want != null) { P.k += (P.want - P.k) * Math.min(1, dt * 5); if (!P.want && P.k < .004) { P.k = 0; P.want = null; } }
    this._pt = (this._pt || 0) - dt; if (this._pt <= 0) { this._pt = .3; for (const p of this.props.values()) if (p.o.if) p.on = !!this.app.has(p.o.if); } for (const p of this.props.values()) { const u = p.u.uAlpha, w = p.on ? 1 : 0; if (this._firstP === undefined) u.value = w; else u.value += (w - u.value) * Math.min(1, dt * (p.o.fade || 1.6)); p.g.visible = u.value > .01; } this._firstP = 1; this.fog = (this.fog || 0) + ((this.fogTo || 0) - (this.fog || 0)) * Math.min(1, dt * .45); this.wxA = (this.wxA || 0) + ((this.wxTo || 0) - (this.wxA || 0)) * Math.min(1, dt * .8);
    for (const e of this.eras) { const L = this.L(e), t = L.t, k = Math.min(1, dt * .9); L.tint.value.lerp(t.tint, k); L.sat.value += (t.sat - L.sat.value) * k; L.ex.value += (t.ex - L.ex.value) * k; }
    if (this.wash) { const w = this.wash; w.t = Math.min(1, w.t + dt / w.T); this.w0 = w.a + (w.b - w.a) * ease(w.t); if (w.t >= 1) this.wash = null; } this.updateCam(dt, player, input);
  }
  dispose() { this.gone = 1; for (const a of this.actors.values()) a.dispose?.(); for (const p of this.panels) p.dispose(); for (const p of [...this.props.values()]) p.kill(); this.scene.traverse((o) => { o.geometry?.dispose(); }); }
}
