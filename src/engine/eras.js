// 三维世界里的“揭”：同一处地方有两层年代，撕开一层露出底下那层。
// 场景作者：export default { eras:[759,725], eraNames:{…}, eraTimes:{725:{morning:{…}}}, build(w){ w.inEra(725,()=>{ …照常造东西… }) } }
//   inEra 里造的模型、碰撞、平台、灯都只属于那一层；外面造的两层共有。w.when(条件, 物件, 年代) 让物件随剧情出现。
// 剧本、界面、玩法只认 w.v2 / w.era / w.lift() / w.peekTo() / w.here()，不关心是三维还是长卷。
import * as THREE from 'three';
import { World } from './world.js';
import { applyTime, G } from './paint.js';
import { NOISE } from './scroll/glsl.js';
const ease = (t) => t * t * (3 - 2 * t), KEYS = ['circles', 'boxes', 'decks', 'lamps', 'ceils'];
export class EraWorld extends World {
  constructor(app, def, ch) { super(app); this.def = def; this.v2 = true; this.eras = ch.eras || [0]; this.era = this.eras[0]; this.peel = { k: 0, x: .5, y: .5, other: 0 }; this.layers = []; this.conds = []; this.ceils = []; this.all = null; }
  // ---------- 搭建 ----------
  /** 在 fn 里造的一切归到 era 层；parent 给分区用的组 */
  inEra(era, fn, parent = this.scene) { const g = new THREE.Group(); g.name = 'era' + era; parent.add(g); const n = KEYS.map((k) => this[k].length), add = this.add; this.add = (...o) => { g.add(...o); return o[0]; }; try { fn(g); } finally { this.add = add; } KEYS.forEach((k, i) => { for (const o of this[k].slice(n[i])) o.era = era; }); this.layers.push({ era, g }); return g; }
  /** cond 为剧情条件；obj 平时不见，条件成立才在。solid 为随它出现的碰撞 {x,z,r} */
  when(cond, obj, era = null, solid = null) { obj.visible = false; const c = { cond, obj, era, on: false, solid }; this.conds.push(c); return obj; }
  /** 建完：把碰撞等按年代分好 */
  seal() { this.all = Object.fromEntries(KEYS.map((k) => [k, this[k]])); this.solids(); }
  solids() { if (!this.all) return; for (const k of KEYS) this[k] = this.all[k].filter((o) => o.era == null || o.era === this.era); for (const c of this.conds) if (c.on && c.solid && (c.era == null || c.era === this.era)) this.circles.push({ h: 3, ...c.solid }); this.navDirty = true; this.lampT = 0; }
  refresh() { let ch = 0; for (const c of this.conds) { const on = !!this.app.has(c.cond); if (on !== c.on) { c.on = on; ch = 1; } } if (ch) this.solids(); }
  // ---------- 人 ----------
  async spawn(id, model, at, pose, era = null) { const a = await super.spawn(id, model, at, pose); a.era = era; return a; }
  setEra(a, era) { a.era = era; }
  get port() { return this.camera.aspect < 1; }
  here(a) { return a.era == null || a.era === this.era; }
  // ---------- 光 ----------
  setTime(t) { super.setTime(t); return this.light(this.era); }
  /** 起雾：把当下时辰的雾距往近处收 */
  weather(k, now) { this.fogTo = { fog: 1, mist: .45 }[k] || 0; if (now) this.fogK = this.fogTo; }
  haze() { const v = this.G.uFog.value; if (!this._fw || !v.equals(this._fw)) this._f0 = v.clone(); const k = this.fogK || 0; if (k > .002 || this._fw) { v.copy(this._f0).lerp(this._fv ||= this._f0.clone().set(5, 40, 14, .97), k * k * (3 - 2 * k)); this._fw = k > .002 ? v.clone() : null; } }
  light(era) { const t = this.timeName; this._lit = era + t; const p = applyTime(t, { ...(this.def?.times?.[t] || {}), ...(this.times[t] || {}), ...(this.def?.eraTimes?.[era]?.[t] || {}) }); return p; }
  // ---------- 揭 ----------
  other() { return this.eras[(this.eras.indexOf(this.era) + 1) % this.eras.length]; }
  origin(from) { const f = from || this.app.pl?.pos, P = this.peel; if (!f) { P.x = P.y = .5; return; } const v = new THREE.Vector3(f.x, (f.y || 0) + 1.1, f.z).project(this.camera); P.x = Math.max(.1, Math.min(.9, v.x * .5 + .5)); P.y = Math.max(.15, Math.min(.85, .5 - v.y * .5)); }
  async lift(era, ms = 1700, from) { if (era === this.era || !this.eras.includes(era)) return; const P = this.peel; P.other = era; this.origin(from); if (ms) await new Promise((r) => { P.anim = { a: P.k, b: 1, t: 0, T: ms / 1000 * (1 - P.k * .6), r }; }); this.era = era; P.k = 0; P.anim = P.want = null; this.solids(); const p = this.app.pl; if (p && !p.fly && this.blocked(p.pos.x, p.pos.z, .28)) this.tryMove(p.pos, 0, 0); for (const a of this.actors.values()) if (!a.fly && !a.mount) a.pos.y = this.heightAt(a.pos.x, a.pos.z); this.light(era); this.app.nudge?.(); this.onEra?.(era); }
  peekTo(k) { const P = this.peel; if (P.anim) return; P.want = k; if (k && !P.k) { P.other = this.other(); this.origin(); } }
  /** 剧本里的 @panel：换到另一处。场景可在 w.api.panel 里接管（如上船） */
  panel(id) { return this.api?.panel ? this.api.panel(id) : this.jump(id); }
  jump(id) { const q = this.points[this.def.panels?.[id] || id]; const p = this.app.pl; if (!q || !p) return; this.place(p, q); this.cam.snap = 1; this.cam.yaw = (q.yaw || 0) + Math.PI; }
  // ---------- 每帧 ----------
  update(dt, player, input) {
    const P = this.peel; if (P.anim) { const A = P.anim; A.t += dt / A.T; P.k = A.a + (A.b - A.a) * ease(Math.min(1, A.t)); if (A.t >= 1) { P.anim = null; A.r(); } } else if (P.want != null) { P.k += (P.want - P.k) * Math.min(1, dt * 5); if (!P.want && P.k < .004) { P.k = 0; P.want = null; } }
    this.fogK = (this.fogK || 0) + ((this.fogTo || 0) - (this.fogK || 0)) * Math.min(1, dt * .45); this._ct = (this._ct || 0) - dt; if (this._ct <= 0) { this._ct = .4; this.refresh(); } super.update(dt, player, input);
  }
  /** 只留 era 这一层的东西，画完复原 */
  pass(era, draw) { const S = [], hide = (o) => { if (o.visible) { S.push(o); o.visible = false; } }, show = []; for (const L of this.layers) if (L.era !== era) hide(L.g); for (const a of [...this.actors.values(), ...this.extras || []]) if (a.era != null && a.era !== era) hide(a.g); for (const c of this.conds) if (c.on && (c.era == null || c.era === era) && !c.obj.visible) { c.obj.visible = true; show.push(c.obj); } if (this._lit !== era + this.timeName) this.light(era); this.haze(); try { draw(); } finally { for (const o of S) o.visible = true; for (const o of show) o.visible = false; } }
  render3(post, view) {
    const P = this.peel, r = post.r; if (P.k < .001) { this.pass(this.era, () => post.render(this.scene, this.camera)); return; }
    view.fit(post.w, post.h); this.pass(P.other, () => post.render(this.scene, this.camera, view.b)); this.pass(this.era, () => post.render(this.scene, this.camera, view.a)); view.draw(P, this.time);
  }
}
// ---------- 撕口：两层画面合成一张，边上露出一条绢背 ----------
const F = `uniform sampler2D uA,uB;uniform float uK,uAsp,uTime;uniform vec2 uO;varying vec2 v;${NOISE}
void main(){vec2 p=vec2(v.x*uAsp,v.y),o=vec2(uO.x*uAsp,1.-uO.y);vec2 d=p-o;float r=length(d);vec2 dn=d/max(r,1e-4);float R=uK*(length(vec2(uAsp,1.))+.35);
float n=(fbm(dn*2.2+vec2(3.+r*1.3,7.-r*.7))-.5)*.34+(fbm(p*9.)-.5)*.06+(vn(p*vec2(170.,40.))-.5)*.012;float e=R-r+n*min(1.,uK*5.);float in_=smoothstep(-.002,.002,e);
vec3 a=texture2D(uA,v).rgb,b=texture2D(uB,v).rgb;b*=1.-.5*smoothstep(.07,0.,e);vec3 c=mix(a,b,in_);float band=smoothstep(-.055,-.046,e)*(1.-in_);float u=clamp((e+.055)/.055,0.,1.);
vec3 silk=vec3(.93,.89,.80)*(.62+.5*sin(u*2.6+.25))+.05*(vn(p*vec2(240.,60.))-.5);silk*=.94+.12*vn(dn*38.+r*12.);c=mix(c,silk,band);c*=1.-.38*smoothstep(-.12,-.055,e)*(1.-step(-.055,e));gl_FragColor=vec4(c,1.);}`;
export class TearView {
  constructor(r) { this.r = r; this.u = { uA: { value: null }, uB: { value: null }, uK: { value: 0 }, uAsp: { value: 1 }, uTime: G.uTime, uO: { value: new THREE.Vector2() } }; this.sc = new THREE.Scene(); this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1); const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: F })); m.frustumCulled = false; this.sc.add(m); }
  fit(w, h) { if (this.a?.width === w && this.a.height === h) return; this.free(); const o = { depthBuffer: false }; this.a = new THREE.WebGLRenderTarget(w, h, o); this.b = new THREE.WebGLRenderTarget(w, h, o); this.u.uA.value = this.a.texture; this.u.uB.value = this.b.texture; this.u.uAsp.value = w / h; }
  draw(P) { this.u.uK.value = P.k; this.u.uO.value.set(P.x, P.y); this.r.setRenderTarget(null); this.r.render(this.sc, this.cam); }
  free() { this.a?.dispose(); this.b?.dispose(); this.a = this.b = null; }
}
