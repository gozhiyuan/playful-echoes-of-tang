// 插画人物：一姿一画，换姿势时墨色洇过去；走路靠两三张步态画加身形起伏，衣摆随风。接口与三维 Actor 相同，剧情与玩法不用改。
import * as THREE from 'three';
import { Actor } from '../actors.js';
import { json } from '../asset.js';
import { tex, untex, clear } from './tex.js';
import { NOISE } from './glsl.js';
const VERT = `uniform float uTime,uWind,uFlip,uH,uSeed,uBreath,uLean,uStep;uniform vec4 uA,uB;uniform float uMix;varying vec2 vA,vB;varying float vY;
void main(){vec3 p=position;float y=p.y;vY=y;vec2 s=mix(uA.xy,uB.xy,uMix),o=mix(uA.zw,uB.zw,uMix);
float X=(p.x-.5),Y=y;vA=vec2(X*s.x/uA.x+uA.z,(Y*s.y+o.y*0.)/uA.y);vB=vec2(X*s.x/uB.x+uB.z,Y*s.y/uB.y);
float hem=pow(1.-y,2.)*.5+pow(abs(X)*2.,3.)*.35;float sw=(sin(uTime*1.35+uSeed+y*3.)*.6+sin(uTime*2.7+uSeed*2.+X*5.)*.4)*uWind*hem;
vec2 q=vec2(X*s.x+sw*.05*s.x,Y*s.y*(1.+uBreath*smoothstep(.35,.8,y)));q.x+=uLean*q.y;q.x+=sin(uStep)*.02*q.y;q.y+=abs(sin(uStep))*.018*s.y;
q.x*=uFlip;gl_Position=projectionMatrix*modelViewMatrix*vec4(q,0.,1.);}`;
const FRAG = `uniform sampler2D uTA,uTB;uniform float uMix,uAlpha,uSat,uEx,uSeed,uInk;uniform vec3 uTint,uRim;varying vec2 vA,vB;varying float vY;${NOISE}
vec4 S(sampler2D t,vec2 u){if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return texture2D(t,u);}
void main(){float n=fbm(vA*9.+uSeed);float k=smoothstep(n-.18,n+.18,uMix*1.36-.18);vec4 a=S(uTA,vA),b=S(uTB,vB);vec4 c=vec4(mix(a.rgb*a.a,b.rgb*b.a,k),mix(a.a,b.a,k));if(c.a<.01)discard;c.rgb/=c.a;
c.rgb=grade(c.rgb,uTint,uSat,uEx);c.rgb*=mix(.86,1.,smoothstep(0.,.35,vY));c.rgb=mix(c.rgb,vec3(.13,.12,.14),uInk);float d=smoothstep(n-.12,n+.12,uAlpha*1.24-.12);gl_FragColor=vec4(c.rgb,c.a*d);}`;
// 动作 → 姿势。缺图时按列表往后找
const MAP = { idle: ['idle'], walk: ['walk1', 'idle'], run: ['walk1', 'idle'], talk: ['talk', 'idle'], talk2: ['talk', 'idle'], talk3: ['point', 'talk', 'idle'], laugh: ['laugh', 'talk'], cheer: ['laugh', 'talk'], clap: ['laugh', 'talk'], wave: ['point', 'talk'], beckon: ['point', 'talk'], point: ['point', 'talk'], pointup: ['point', 'talk'], scold: ['point', 'talk'], angry: ['point', 'talk'], sit: ['sit', 'idle'], lie: ['lie', 'sit'], sleep: ['lie', 'sit'], kneel: ['sit', 'idle'], crouch: ['crouch', 'pick', 'sit'], drink: ['drink', 'sit_talk', 'talk'], toast: ['drink', 'talk'], read: ['read', 'hold', 'talk'], write: ['write', 'read', 'sit'], recite: ['recite', 'point', 'talk'], sad: ['sad', 'idle'], wipe: ['sad', 'idle'], cough: ['sad', 'idle'], bow: ['bow', 'idle'], bow_deep: ['bow', 'idle'], pickup: ['pick', 'bow'], reach: ['pick', 'bow'], give: ['hold', 'talk'], take: ['hold', 'talk'], carry: ['hold', 'idle'], carry_walk: ['hold', 'walk1'], think: ['think', 'idle'], back: ['back', 'idle'], row: ['row', 'idle'], climb: ['walk1'], startle: ['surprise', 'talk'], stumble: ['surprise', 'walk1'], dust: ['hold', 'idle'], push: ['hold'], knock: ['point'], pat: ['point'], hug: ['hold', 'talk'], nod: ['idle'], shake: ['idle'], shiver: ['sad'], warm: ['sit'], dig: ['pick', 'crouch'], carve: ['carve', 'pick'], draw: ['point'], play: ['play', 'sit'] };
const SEATED = { talk: 'sit_talk', talk2: 'sit_talk', talk3: 'sit_talk', laugh: 'sit_laugh', nod: 'sit', shake: 'sit', drink: 'drink', toast: 'drink', read: 'sit_read', think: 'sit', sad: 'sit_sad', wipe: 'sit_wipe', startle: 'sit_grab', surprise: 'sit_grab' };
const metas = new Map(), meta = (id) => { if (!metas.has(id)) metas.set(id, json(`art/char/${id}/meta.json`)); return metas.get(id); };
export const hasArt = (id) => meta(id).then((m) => !!m);
let SH = null;
export class Illus extends Actor {
  constructor(id, model, w) { super(id, model); this.w = w; this.illus = true; this.dir = -1; this.k = 1; this.kT = 1; this.used = new Set(); this.seed = Math.random() * 9; this.stepT = 0; this.vis = 1; }
  async load() {
    this.m = await meta(this.model); if (!this.m) { console.warn('没有插画', this.model); this.m = { poses: {} }; } this.clips = Object.fromEntries(Object.entries({ laugh: 'laugh', sad: 'sad', startle: 'surprise' }).filter(([, p]) => this.m.poses[p])); /* 台词标了神情的，用得上这几张 */ const C = () => new THREE.Vector4(1, 1, .5, 0);
    this.u = { uTime: this.w.uTime, uWind: { value: this.model === 'cat' ? .1 : 1 }, uFlip: { value: 1 }, uH: { value: 1 }, uSeed: { value: this.seed }, uBreath: { value: 0 }, uLean: { value: 0 }, uStep: { value: 0 }, uA: { value: C() }, uB: { value: C() }, uMix: { value: 0 }, uTA: { value: clear() }, uTB: { value: clear() }, uAlpha: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uSat: { value: 1 }, uEx: { value: 1 }, uInk: { value: 0 }, uRim: { value: new THREE.Color('#ffd9a8') } };
    const g = new THREE.PlaneGeometry(1, 1, 10, 18); g.translate(.5, .5, 0); this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: this.u, transparent: true, depthWrite: false, depthTest: false, side: THREE.DoubleSide })); this.mesh.frustumCulled = false; this.g.add(this.mesh);
    SH ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, vertexShader: 'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec2 v;void main(){float r=length(v);gl_FragColor=vec4(.10,.11,.13,smoothstep(1.,.15,r)*.42);}' }); this.shadow = new THREE.Mesh(new THREE.PlaneGeometry(this.model === 'cat' ? .5 : 1.05, this.model === 'cat' ? .1 : .2), SH); this.shadow.position.y = .015; this.g.add(this.shadow); this.pre(); this.set('idle', true); await this._wait;
  }
  /** 常用姿势先装好，免得第一次换姿势时闪 */
  pre() { for (const p of ['idle', 'talk', 'walk1', 'walk2', 'sit']) if (this.m.poses[p]) this.grab(p); }
  grab(p) { const f = `art/char/${this.model}/${p}.webp`; if (!this.used.has(f)) { this.used.add(f); } return (this.T ||= new Map()).get(p) || (this.T.set(p, tex(f)), this.T.get(p)); }
  find(name) { const P = this.m.poses, seat = ['sit', 'kneel'].includes(this.basePose), n = name.replace(/_sit$/, ''), L = [...(seat && SEATED[n] ? [SEATED[n], 'sit_talk', 'sit'] : []), n, ...(MAP[n] || []), 'idle']; return L.find((x) => P[x]) || Object.keys(P)[0]; }
  play(name) { this.pose = name; this.clip = name; if (!this.m || !this.u) return; const p = this.find(name); if (p && p !== this.cur) this.set(p); }
  set(p, now) { const d = this.m.poses[p]; if (!d) return; this.cur = p; const tok = this._tok = {}; this._wait = this.grab(p).then((t) => { if (!t || this._tok !== tok) return; const u = this.u; if (u.uMix.value > .5) { u.uTA.value = u.uTB.value; u.uA.value.copy(u.uB.value); } u.uTB.value = t; u.uB.value.set(d.w, d.h, d.ax ?? .5, 0); u.uMix.value = 0; if (now || !this.k0) { u.uTA.value = t; u.uA.value.copy(u.uB.value); this.k0 = 1; } this.flipB = d.face ?? 1; }); }
  once(name, { sec, hold } = {}) { this._once?.(); this.play(name); const d = sec || { nod: .8, bow: 1.8, bow_deep: 2.2, startle: 1, pickup: 1.6, give: 1.4, take: 1.3, hug: 2.4 }[name] || 1.9; return new Promise((res) => { let t = setTimeout(() => end(), d * 1000); const end = () => { if (this._once !== end) return; clearTimeout(t); this._once = null; if (!hold) this.play(this.basePose); res(); }; this._once = end; }); }
  hold() { } drape() { }
  /** 画里的人只有左右：朝向取左右分量，正对或背对时维持原样 */
  update(dt, world) {
    if (this.path) { const [x, z] = this.path[0], dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), sp = this.speed * (this.run ? 2 : 1); if (d < .06 + sp * dt) { this.pos.x = x; this.pos.z = z; this.path.shift(); if (!this.path.length) this.stop(); } else { this.pos.x += dx / d * sp * dt; this.pos.z += dz / d * sp * dt; if (Math.abs(dx) > .05) this.targetYaw = Math.atan2(dx, dz); this.moveSp = sp; } }
    const go = !!this.path || this.moving; if (this.path) this.fly = false; if (!this.fly) this.pos.y = world.heightAt(this.pos.x, this.pos.z); this.yaw = this.targetYaw; const s = Math.sin(this.targetYaw); if (Math.abs(s) > .2) this.dir = Math.sign(s); if (!this.u) return; const u = this.u;
    u.uMix.value = Math.min(1, u.uMix.value + dt / (go ? .13 : .34)); this.turn = (this.turn ?? this.dir) + (this.dir - (this.turn ?? this.dir)) * Math.min(1, dt * 12); const f = this.turn * (this.flipB || 1) * -1; u.uFlip.value = Math.abs(f) < .12 ? .12 * Math.sign(f || 1) : f; // 画稿默认朝左
    if (go) { const sp = (this.path ? this.speed * (this.run ? 2 : 1) : this.moveSp) || 2; this.stepT += dt * sp * 2.5; u.uStep.value = this.stepT; u.uLean.value += ((this.dir * -(this.flipB || 1) * .02 * sp / 2) - u.uLean.value) * Math.min(1, dt * 5); const P = this.m.poses; if (P.walk2) { const w = Math.sin(this.stepT) > 0 ? 'walk1' : 'walk2'; if (w !== this.cur) this.set(w); } } else { u.uStep.value += (Math.round(u.uStep.value / Math.PI) * Math.PI - u.uStep.value) * Math.min(1, dt * 8); u.uLean.value *= 1 - Math.min(1, dt * 6); this.stepT = u.uStep.value; }
    u.uBreath.value = .006 * Math.sin(world.time * 1.7 + this.seed); u.uAlpha.value += (this.vis - u.uAlpha.value) * Math.min(1, dt * 3.2); this.g.visible = this.g.visible && true;
    const e = world.eraOf(this), T = world.tint(e).value, k = world.shade?.(this.pos.x, e) ?? 1; u.uTint.value.copy(T); u.uSat.value = world.sat(e).value; u.uEx.value = world.ex(e).value * k; this.mesh.renderOrder = 10 + this.pos.z * 4 + (this.nigh ? .2 : 0); this.shadow.renderOrder = this.mesh.renderOrder - .5; const sc = (this.sc || 1); this.mesh.scale.setScalar(sc); if (this._tr) this.mesh.position.x = Math.sin(world.time * 41) * this._tr * .12;
    if (this.mount) { this.pos.x = this.mount.pos.x; }
  }
  /** 头顶、嘴边、手边：给气泡、道具用 */
  bodyAt(k = 1) { const d = this.m?.poses[this.cur] || { h: 1.7 }; return this.pos.y + d.h * k * (this.sc || 1); }
  dispose() { for (const f of this.used) untex(f); this.used.clear(); this.mesh?.geometry.dispose(); this.mesh?.material.dispose(); }
}
