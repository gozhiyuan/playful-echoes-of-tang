// 舞台调度：动作、走位、道具、小特效、头顶情绪符号。剧情 DSL 里的 @act @goto @prop @fx @emote @look @hold（见 docs/CONTRACT.md「演出」）
import * as THREE from 'three';
import { loadProp } from './actors.js';
import * as N from './nature.js';
import { rawMat } from './paint.js';
const C = (h) => new THREE.Color(h), V = (x, y, z) => new THREE.Vector3(x, y, z), wait = (ms) => new Promise((r) => setTimeout(r, ms)), ease = (t) => t * t * (3 - 2 * t);
const FX = { // n 个数 / 颜色 / 初速 / 重力 / 尺寸 / 秒
  splash: { n: 34, c: '#eef6f4', up: 3.4, out: 1.5, g: -9, s: .075, t: 1.1 }, drip: { n: 10, c: '#dcebea', up: .3, out: .25, g: -8, s: .05, t: .8 }, dust: { n: 16, c: '#cdbb98', up: .5, out: .9, g: -.2, s: .3, t: 1.2, a: .4 }, spark: { n: 26, c: '#ffb45a', up: 2, out: 1, g: -3, s: .05, t: 1.2, glow: 1 }, petal: { n: 26, c: '#efc4bd', up: 1.4, out: 1.3, g: -1, s: .1, t: 2.4 }, ink: { n: 28, c: '#26242a', up: 1.6, out: 1.2, g: -2.2, s: .12, t: 1.3 }, breath: { n: 6, c: '#f4f4f0', up: .12, out: .25, g: 0, s: .22, t: 1.6, a: .35 }, snow: { n: 24, c: '#fbfbf6', up: 1.2, out: 1, g: -4, s: .09, t: 1 }, leaf: { n: 18, c: '#c77b3c', up: 1.2, out: 1.2, g: -1.2, s: .12, t: 2 }, gold: { n: 24, c: '#ffd98a', up: 1.5, out: .8, g: -.6, s: .06, t: 1.8, glow: 1 },
};
export class Stage {
  constructor(game) { this.g = game; this.props = new Map(); this.emos = new Set(); }
  get w() { return this.g.world; }
  /** 换场时清台 */
  clear() { for (const p of this.props.values()) this.drop(p); this.props.clear(); for (const e of this.emos) e.end(); this.emos.clear(); }
  drop(p) { p.off = true; p.tick && this.g.ticks.delete(p.tick); p.o.removeFromParent(); }
  /** 位置：点名|人物|a~b[:k]，可加 +右,上,前（以该点/人物朝向为准）；人物/R 人物/L 手，人物/B 背 */
  at(spec) {
    const [base, off] = String(spec).split('+'), m = base.match(/^(.+)\/([RLB])$/); if (m) { const a = this.g.actor(m[1]); return a && { hand: m[2], actor: a }; }
    const one = (n) => { const a = this.g.actor(n); if (a) return { x: a.pos.x, y: a.pos.y, z: a.pos.z, yaw: a.targetYaw }; const p = this.w.points[n]; if (p) return { x: p.x, y: p.y ?? this.w.heightAt(p.x, p.z), z: p.z, yaw: p.yaw || 0 }; const q = this.props.get(n); if (q) { const v = q.o.getWorldPosition(V(0, 0, 0)); return { x: v.x, y: v.y, z: v.z, yaw: q.o.rotation.y }; } return null; };
    let q; const mid = base.match(/^(.+)~([^:]+)(?::([\d.]+))?$/); if (mid) { const a = one(mid[1]), b = one(mid[2]), k = +(mid[3] ?? .5); if (!a || !b) return null; q = { x: a.x + (b.x - a.x) * k, z: a.z + (b.z - a.z) * k, yaw: Math.atan2(b.x - a.x, b.z - a.z) }; q.y = this.w.heightAt(q.x, q.z); } else q = one(base); if (!q) { console.warn('stage?', spec); return null; }
    if (off) { const [dx = 0, dy = 0, dz = 0] = off.split(',').map(Number), s = Math.sin(q.yaw), c = Math.cos(q.yaw); q.x += dx * c + dz * s; q.z += -dx * s + dz * c; q.y = (dx || dz ? this.w.heightAt(q.x, q.z) : q.y) + dy; } return q;
  }
  /** 纯动作段：收起对白与 HUD，留黑边；节点结束时 game.afterNode 复原 */
  quiet() { const u = this.g.ui; u.endTalk(); u.letterbox?.(true); u.el.classList.add('acting'); }
  num(a, k, d) { const x = a.find((t) => t.startsWith(k + '=')); return x ? +x.slice(k.length + 1) : d; }
  // @act 人 动作 [秒] [hold] [at=位置] [&]
  async act(a, amp) {
    const g = this.g, act = g.actor(a[0]); if (!act) return; if (g.fast) return; const sec = +(a.find((x) => /^[\d.]+$/.test(x)) || 0) || undefined, hold = a.includes('hold'), to = a.find((x) => x.startsWith('at=')); if (to) { const q = this.at(to.slice(3)); if (q?.x !== undefined) act.faceTo(q.x, q.z); } if (!amp) this.quiet(); act.path = null; act._talk = 0; act._hold = hold; act.scripted = true; const p = act.once(a[1], { sec, hold }).then(() => { if (!hold) act._hold = false; }); if (!amp) await p;
  }
  // @rest 人   结束 hold，回到基本姿势
  rest(a) { const act = this.g.actor(a[0]); if (act) { act._hold = false; act._once?.(); act.play(act.basePose); } }
  // @goto 人 位置 [run] [face=位置] [d=停在前面几米] [&]
  async goto(a, amp) {
    const g = this.g, w = this.w, act = g.actor(a[0]), q = this.at(a[1]); if (!act || q?.x === undefined) return; let { x, z } = q; const d = this.num(a, 'd', g.actor(a[1]) ? 1.15 : 0); if (d) { const k = Math.hypot(act.pos.x - x, act.pos.z - z); if (k <= d + .1) { act.faceTo(q.x, q.z); return; } x += (act.pos.x - x) / k * d; z += (act.pos.z - z) / k * d; }
    act._hold = false; act._talk = 0; act.scripted = true; const fc = a.find((t) => t.startsWith('face=')), turn = () => { const f = fc ? this.at(fc.slice(5)) : d ? q : null; if (f?.x !== undefined) act.faceTo(f.x, f.z); }; if (g.fast) { act.pos.set(x, w.heightAt(x, z), z); turn(); return; }
    if (act.basePose !== 'idle' && act.basePose !== 'carry') act.basePose = 'idle'; act.speed = act.model === 'cat' ? 2.2 : 1.8; const near = Math.hypot(act.pos.x - x, act.pos.z - z) < 2.5, r = near ? [[x, z]] : w.route(act.pos.x, act.pos.z, x, z) || [[x, z]]; const p = act.walk(r, a.includes('run')).then(turn); if (!amp) { this.quiet(); await Promise.race([p, wait(8000).then(() => { if (act.path) { act.pos.set(x, w.heightAt(x, z), z); act.stop(); } })]); }
  }
  // @hold 人 道具|none     长期拿在手里（走路说话都拿着）
  hold(a) { const act = this.g.actor(a[0]); if (!act) return; act.carry = a[1] === 'none' ? null : a[1]; act._hk = undefined; act.play(act.pose); act.hold(act.carry, act.clip); }
  // @look 人 位置|none     只转头看
  look(a) { const act = this.g.actor(a[0]), q = a[1] && a[1] !== 'none' ? this.at(a[1]) : null; if (act) act.look = q?.x !== undefined ? q : null; }
  // @prop 名 at 位置 [model=x] [scale=1] [rot=度] [float]   放
  // @prop 名 to 位置 [毫秒] [arc=米] [&]                     移动/抛/递（到 人/R 则落进手里）
  // @prop 名 off
  async prop(a, amp) {
    const g = this.g, id = a[0], how = a[1]; let p = this.props.get(id); if (how === 'off') { if (p) { this.drop(p); this.props.delete(id); } return; } const q = this.at(a[2]); if (!q) return;
    if (how === 'at') { if (p) this.drop(p); const model = (a.find((t) => t.startsWith('model=')) || '').slice(6) || id, mk = g.book.props?.[model], o = new THREE.Group(); o.name = 'prop:' + id; p = { o, model }; this.props.set(id, p); o.add(mk ? await mk(THREE, N) : await loadProp(model)); if (p.off) return; o.scale.setScalar(this.num(a, 'scale', 1)); p.rot = this.num(a, 'rot', 0) * Math.PI / 180; p.scale = o.scale.x; this.attach(p, q); if (a.includes('float')) this.float(p); return; }
    if (how !== 'to' || !p) return; const ms = +(a.find((x, i) => i > 2 && /^\d+$/.test(x)) || 700), arc = this.num(a, 'arc', .35); const run = async () => { p.tick && g.ticks.delete(p.tick); p.tick = null; const from = p.o.getWorldPosition(V(0, 0, 0)), ry = p.o.parent ? new THREE.Euler().setFromQuaternion(p.o.getWorldQuaternion(new THREE.Quaternion()), 'YXZ').y : 0; if (!this.w) return; this.w.scene.add(p.o); p.o.position.copy(from); p.o.rotation.set(0, ry, 0); p.o.scale.setScalar(p.scale || 1); if (!g.fast) await this.tween(ms, (k) => { const t = q.hand ? this.bone(q)?.getWorldPosition(V(0, 0, 0)) || from : V(q.x, q.y, q.z); p.o.position.lerpVectors(from, t, ease(k)); p.o.position.y += Math.sin(k * Math.PI) * arc; }); if (!p.off) this.attach(p, q); if (a.includes('float')) this.float(p); }; const r = run(); if (!amp) await r;
  }
  bone(q) { const r = q.actor.root; return r?.getObjectByName(q.hand === 'B' ? 'chest' : 'hand_' + q.hand); }
  attach(p, q) { const o = p.o; if (q.hand) { const b = this.bone(q); if (!b) return; const at = q.actor.man?.props?.[p.model]?.attach?.default; b.add(o); const k = 1 / (b.getWorldScale(V(0, 0, 0)).x || 1); o.scale.setScalar((p.scale || 1) * k); if (at && q.hand === 'R') { o.position.fromArray(at.pos); o.quaternion.fromArray(at.quat); } else { o.position.set(0, -.07 * k, .03 * k); o.rotation.set(0, 0, 0); if (q.hand === 'B') o.position.set(0, .05 * k, -.16 * k); } } else { this.w.scene.add(o); o.position.set(q.x, q.y, q.z); o.rotation.set(0, (q.yaw || 0) + (p.rot || 0), 0); } }
  float(p) { const y = p.o.position.y, x = p.o.position.x, z = p.o.position.z; let t = 0; p.tick = (dt) => { t += dt; p.o.position.set(x + Math.sin(t * .5) * .22, y + Math.sin(t * 1.9) * .03, z + Math.cos(t * .43) * .2); p.o.rotation.y += dt * .35; p.o.rotation.z = Math.sin(t * 1.3) * .09; }; this.g.ticks.add(p.tick); }
  tween(ms, f) { return new Promise((res) => { let t = 0; const g = this.g, k = (dt) => { t += dt * 1000; const u = Math.min(1, t / ms); f(u); if (u >= 1) { g.ticks.delete(k); res(); } }; g.ticks.add(k); setTimeout(() => { if (g.ticks.delete(k)) { f(1); res(); } }, ms * 3 + 1500); }); }
  // @fx 种类 位置 [倍数]
  fx(a) {
    const K = FX[a[0]], q = this.at(a[1]); if (!K || !q || this.g.fast) { if (!K) console.warn('fx?', a[0]); return; } const o = q.hand ? this.bone(q)?.getWorldPosition(V(0, 0, 0)) : q; if (!o) return; const mul = +(a[2] || 1), n = Math.round(K.n * mul), r = Math.random, p = new Float32Array(n * 3), v = new Float32Array(n * 3), s = new Float32Array(n); for (let i = 0; i < n; i++) { const b = r() * 6.28, u = Math.sqrt(r()) * K.out; p.set([o.x + Math.cos(b) * .12, o.y + .05, o.z + Math.sin(b) * .12], i * 3); v.set([Math.cos(b) * u, K.up * (.45 + r() * .7), Math.sin(b) * u], i * 3); s[i] = r(); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('aV', new THREE.BufferAttribute(v, 3)); g.setAttribute('aR', new THREE.BufferAttribute(s, 1)); const m = new THREE.Points(g, rawMat({ transparent: true, additive: !!K.glow, uniforms: { uC: { value: C(K.c) }, uT: { value: 0 }, uL: { value: K.t }, uG: { value: K.g }, uS: { value: K.s * Math.sqrt(mul) }, uA: { value: K.a || .92 }, uH: { value: this.g.h || 720 } }, vert: 'attribute vec3 aV;attribute float aR;uniform float uT,uG,uS,uH,uL;varying float vR,vK;void main(){vR=aR;float l=uL*(.6+.4*aR);vK=clamp(uT/l,0.,1.);vec3 p=position+aV*uT+vec3(0.,.5*uG*uT*uT,0.);vWP=p;vec4 mv=viewMatrix*vec4(p,1.);vD=length(mv.xyz);gl_Position=projectionMatrix*mv;gl_PointSize=min(60.,uS*(.5+aR)*uH*1.6/vD);}', frag: 'uniform vec3 uC;uniform float uA;varying float vR,vK;void main(){vec2 p=gl_PointCoord-.5;float n=texture2D(uNoise,gl_PointCoord*.2+vR).r;float d=length(p)*2.;float a=smoothstep(1.,.45,d+(n-.5)*.5)*(1.-vK*vK)*uA;if(a<.02)discard;gl_FragColor=vec4(uC*(uSunCol*.6+uShade*.5),a);}' })); m.frustumCulled = false; const w = this.w; w.scene.add(m);
    let ring = null; if (a[0] === 'splash' || a[0] === 'drip') { ring = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 40).rotateX(-Math.PI / 2), rawMat({ transparent: true, uniforms: { uK: { value: 0 } }, vert: 'void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vWP=p.xyz;vec4 mv=viewMatrix*p;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform float uK;void main(){gl_FragColor=vec4(vec3(.95,.98,.97),(1.-uK)*.6);}' })); ring.position.set(o.x, o.y + .03, o.z); w.scene.add(ring); }
    let t = 0; const tk = (dt) => { t += dt; m.material.uniforms.uT.value = t; if (ring) { const k = Math.min(1, t / K.t); ring.scale.setScalar(.15 + k * 1.3 * mul); ring.material.uniforms.uK.value = k; } if (t > K.t * 1.05) { this.g.ticks.delete(tk); m.removeFromParent(); g.dispose(); m.material.dispose(); ring?.removeFromParent(); ring?.geometry.dispose(); } }; this.g.ticks.add(tk);
  }
  // @emote 人 ！|？|…|♪|怒|汗|笑|泪 [毫秒]   头顶一笔墨
  emote(a) {
    const g = this.g, act = g.actor(a[0]); if (!act || g.fast) return; const el = document.createElement('div'); el.className = 'emote'; el.textContent = a[1] || '！'; g.ui.el.append(el); const v = V(0, 0, 0), top = act.model === 'cat' ? .55 : ['sit', 'kneel', 'drink', 'write', 'play', 'crouch'].includes(act.basePose) ? 1.35 : 1.98; const tk = () => { const c = this.w?.camera; if (!c) return; v.set(act.pos.x, act.pos.y + top * (act.model.includes('child') || act.model === 'child' ? .74 : 1), act.pos.z).project(c); el.style.display = v.z > 1 ? 'none' : ''; el.style.left = (v.x * .5 + .5) * 100 + '%'; el.style.top = (.5 - v.y * .5) * 100 + '%'; }; const e = { end: () => { g.ticks.delete(tk); el.remove(); this.emos.delete(e); } }; this.emos.add(e); g.ticks.add(tk); tk(); setTimeout(() => { el.classList.add('out'); setTimeout(e.end, 260); }, +(a[2] || 1500));
  }
}
