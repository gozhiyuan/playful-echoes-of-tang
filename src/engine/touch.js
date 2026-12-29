// 上手：不说话的互动。走近、按一下，一秒之内手上就有回应；有的事过了几十年还在。
// 数据写在 w.touch（场景里搭东西时顺手 push）或 ch.touch（章节里）。写法和一个能抄的例子见 docs/V2/TOUCH.md。
//   { id, at:'点名'|[x,z], r, y, era, if, label:'字'|(n)=>字, pri, max:最多几次, cool:毫秒, auto:走近自己发生, do:async(t)=>{…} }
// 做过几次记在 state.flags['t_'+id]，剧情条件里直接写 flag.t_xxx。
import * as THREE from 'three';
import { G, rawMat } from './paint.js';
import { camRay } from './camera.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), ease = (k) => k * k * (3 - 2 * k), clamp = (a, b, v) => Math.max(a, Math.min(b, v));
const RING = new THREE.RingGeometry(.82, 1, 36).rotateX(-Math.PI / 2);
export class Touch {
  constructor(g, w, ch) { this.g = g; this.w = w; this.list = [...(w.touch || []), ...(ch.touch || [])]; this.busy = 0; this.doing = new Set(); this.cd = {}; this.in = new Set(); g._touch = this; hook(g); }
  n(id) { return +this.g.state.flags['t_' + id] || 0; }
  pos(e) { return typeof e.at === 'string' ? this.w.points[e.at] : { x: e.at[0], z: e.at[1] }; }
  /** 现在能不能碰；机器人也问这个 */
  open(e) { const g = this.g, w = this.w; return (e.era == null || e.era === w.era) && g.has(e.if) && !(e.max && this.n(e.id) >= e.max) && !((this.cd[e.id] ?? -1e9) > w.time) && !!this.pos(e); }
  /** game.proximity 每 .12 秒问一次 */
  near(p, cand) {
    const w_ = this.w.time;   // 冷却中的 auto 不算离开过：站着不动不会一遍一遍响
    for (const e of this.list) { if (this.doing.has(e.id)) continue; if (!this.open(e)) { if (!(this.cd[e.id] > w_)) this.in.delete(e.id); continue; } const q = this.pos(e), d = Math.hypot(q.x - p.x, q.z - p.z), r = e.r || 1.5; if (e.y != null && Math.abs(e.y - p.y) > 1.7) continue;
      if (e.auto) { const i = this.in.has(e.id); if (d < r && !i) { this.in.add(e.id); this.run(e); return; } if (d > r + .8) this.in.delete(e.id); continue; }
      cand(d, r, { label: typeof e.label === 'function' ? e.label(this.n(e.id) + 1, this.g) : e.label, pri: e.pri ?? .1, at: q, touch: e, run: () => this.run(e) }); }
  }
  async run(e) {
    const F = this.g.state.flags, k = 't_' + e.id, n = F[k] = this.n(e.id) + 1; this.busy++; this.doing.add(e.id); const t = new Kit(this, e, n), p = this.g.pl; if (!e.auto && p?.basePose === 'sit' && !p.fly) p.setPose('idle');
    try { if (e.do) await t.race(e.do(t)); else if (e.say) t.line(e.say); } catch (x) { if (x !== GONE) console.error('touch', e.id, x); } finally { t.end(); this.busy--; this.doing.delete(e.id); this.cd[e.id] = this.w.time + (e.cool ?? 500) / 1000; if (this.g.world === this.w) this.g.save?.(); }
  }
}
const GONE = Symbol('换场了');
/** 交给 do(t) 的手边工具。所有动画都挂在 g.ticks 上，换场自动收 */
class Kit {
  constructor(T, e, n) { this.T = T; this.e = e; this.n = n; this.g = T.g; this.w = T.w; this.locks = 0; this.off = []; this.T3 = THREE; this.V = V; }
  get pl() { return this.g.pl; }
  get era() { return this.w.era; }
  get at() { return this.T.pos(this.e); }
  race(p) { return Promise.race([p, new Promise((_, no) => { this.kill = () => no(GONE); })]); }
  end() { while (this.locks) this.unlock(); for (const f of this.off.splice(0)) f(); }
  // ---------- 记得 ----------
  get(k) { return this.g.state.flags[`t_${this.e.id}_${k}`]; }
  set(k, v = true) { this.g.state.flags[`t_${this.e.id}_${k}`] = v; return v; }
  has(c) { return this.g.has(c); }
  // ---------- 话：一句就够 ----------
  say(s) { if (s) this.g.ui.bark('', s, 1500 + [...s].length * 70); }   // 和旁人的话排一条队，不叠在一起
  line(L) { this.say(Array.isArray(L) ? L[Math.min(this.n, L.length) - 1] : L); }
  bark(who, s, ms) { this.g.bark(who, s, ms); }
  // ---------- 时间：跟着游戏走，暂停就停 ----------
  tick(f) { const g = this.g, w = this.w, tk = (dt, time) => { if (g.world !== w) { g.ticks.delete(tk); this.kill?.(); return; } if (f(dt, time) === false) g.ticks.delete(tk); }; g.ticks.add(tk); return () => g.ticks.delete(tk); }
  anim(sec, f) { return new Promise((res) => { let s = 0; this.tick((dt) => { s += dt; const k = Math.min(1, s / Math.max(.001, sec)); f?.(k, dt); if (k >= 1) { res(); return false; } }); }); }
  wait(ms) { return this.anim(ms / 1000); }
  /** 做完就放手，之后再发生的事 */
  later(ms, f) { this.wait(ms).then(() => this.g.world === this.w && f()); }
  // ---------- 声 ----------
  sfx(id, vol = 1, rate = 1, ms = 0) { const go = () => this.g.audio.sfx(id, vol, rate); ms ? this.later(ms, go) : go(); }
  // ---------- 人 ----------
  face(x, z) { this.pl?.faceTo(x, z); }
  act(name, sec) { return this.pl?.once?.(name, { sec }); }
  /** 镜头慢慢转到身后，看向 (x,z) 那边；玩家自己一转就让开 */
  aim(x, z, sec = .9, pitch) { const c = this.w.cam, p = this.pl.pos, y = Math.atan2(x - p.x, z - p.z) + Math.PI; c.idle = 1; return this.anim(sec, (k, dt) => { if (c.idle < .02) return; const d = y - c.yaw; c.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * 5); if (pitch != null) c.pitch += (pitch - c.pitch) * Math.min(1, dt * 4); }); }
  /** 专门看一眼某处：绕着它找一个不被墙挡的机位（先试 yaw 那边）。do 完了自动回到身后 */
  view(p, { dist = 4, pitch = .4, yaw = this.w.cam.yaw, fov = 42, k = 4, cut } = {}) { let b = null, d; const w = this.w; for (let i = 0; i < 16; i++) { const a = (i % 2 ? -1 : 1) * Math.ceil(i / 2) * .39, v = V(Math.sin(yaw + a) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw + a) * Math.cos(pitch)), D = camRay(w, p, v, dist), s = Math.min(1, D / dist) - Math.abs(a) * .12; if (!b || s > b) { b = s; d = v.multiplyScalar(Math.max(.8, D)); } } w.shot(d.add(p), p.clone(), fov, k); if (cut) w.cut(); const sp = w.cam.sp; this.off.push(() => { if (w.cam.mode === 'shot' && w.cam.sp === sp) w.follow(); }); }
  /** 短短地按住人（一两秒）；do 结束自动放开 */
  lock() { this.locks++; this.g.locks++; } unlock() { if (this.locks) { this.locks--; this.g.locks--; } }
  /** 按着 E 多久（0~1），松手就算；max 秒封顶 */
  async hold(max = 1.1, f) { const B = this.g.ui.input.buttons, el = bar(this.g); let k = 0; this.off.push(() => el.remove()); await new Promise((res) => this.tick((dt) => { k = Math.min(1, k + dt / max); el.style.setProperty('--k', k); f?.(k); if (!B.has('interact') || k >= 1) { res(); return false; } })); el.classList.add('out'); setTimeout(() => el.remove(), 260); return k; }
  /** 坐下，看着世界过去。beats:[[第几秒,函数]…]；一走动就起身 */
  async sit({ yaw, y = 0, dist, pitch, turn = 0, beats = [] } = {}) {
    const p = this.pl, w = this.w, c = w.cam, d0 = c.dist; if (yaw != null) p.yaw = p.targetYaw = yaw; p.setPose('sit'); const y0 = w.heightAt(p.pos.x, p.pos.z); p.pos.y = y0 + y; let s = 0, i = 0; if (dist) c.dist = dist; if (turn != null && yaw != null) c.idle = -99; const B = [...beats].sort((a, b) => a[0] - b[0]);
    await new Promise((res) => this.tick((dt) => { if (p.basePose !== 'sit' || this.g.runner.busy) { res(); return false; } s += dt; if (pitch != null) c.pitch += (pitch - c.pitch) * Math.min(1, dt * .8); if (yaw != null && c.idle < -90) { const d = yaw + Math.PI + turn - c.yaw; c.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * Math.min(1, dt * .9); } while (i < B.length && s >= B[i][0]) B[i++][1](this); }));
    c.dist = d0; if (c.idle < 0) c.idle = 0; return s;
  }
  /** 骑上去自己玩：E 是使劲，推方向是下来。press(秒)、frame(dt,秒) 返回 false 也算下来 */
  async ride({ label, press, frame, secs = 60 }) {
    this.lock(); const g = this.g, I = g.ui.input; let s = 0, done; const p = new Promise((r) => { done = r; }); g.ui.interact(label); const un = I.on('interact', () => press?.(s)); this.off.push(un, () => { g.ui.interact(null); g.near = null; });
    g._ride = this; this.off.push(() => { if (g._ride === this) g._ride = null; }); this.tick((dt) => { s += dt; const m = I.move; if (s > secs || frame(dt, s) === false || (s > .5 && Math.hypot(m.x, m.y) > .45)) { done(); return false; } }); await p; un(); this.unlock(); return s;
  }
  // ---------- 物 ----------
  add(o) { this.w.scene.add(o); return o; }
  /** 一颗小石子（或随便什么网格） */
  pebble(s = .06, color = '#8f8778') { return this.add(this.w.N.mesh([this.w.N.ball(s, { color, scale: [1.25, .55, 1], jitter: .3 }, 2)], this.w.N.sharedMat())); }
  /** 抛：a→b，高 h 米 */
  toss(o, a, b, sec = .6, h = 1, spin = 9) { const A = a.clone(); return this.anim(sec, (k, dt) => { o.position.lerpVectors(A, b, k); o.position.y += Math.sin(k * Math.PI) * h; o.rotation.x += dt * spin; o.rotation.y += dt * spin * .4; }); }
  /** 从手里出去的地方 */
  hand() { const p = this.pl.pos, y = this.pl.yaw; return V(p.x + Math.sin(y) * .35, p.y + 1.15, p.z + Math.cos(y) * .35); }
  /** 晃：推一下，自己慢慢停。返回还在晃的那个，再推就 .kick() */
  swing(o, { axis = 'z', amp = .3, hz = .8, damp = .7 } = {}) { const S = o.userData.sw ||= { a: 0, v: 0, on: 0, r0: o.rotation[axis] }, W = hz * 6.283; S.v += amp * W; if (!S.on) { S.on = 1; const w = this.w, g = this.g, tk = (dt) => { if (g.world !== w) { g.ticks.delete(tk); return; } S.v += (-W * W * S.a - damp * S.v) * dt; S.a += S.v * dt; o.rotation[axis] = S.r0 + S.a; if (Math.abs(S.a) < .002 && Math.abs(S.v) < .004) { S.on = S.a = S.v = 0; o.rotation[axis] = S.r0; g.ticks.delete(tk); } }; g.ticks.add(tk); } return S; }
  /** 水圈 */
  ripple(x, y, z, r = .8, sec = 1.4) { const m = new THREE.Mesh(RING, rawMat({ transparent: true, uniforms: { uK: { value: 0 } }, vert: 'void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vWP=p.xyz;vec4 mv=viewMatrix*p;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform float uK;void main(){gl_FragColor=vec4(vec3(.96,.98,.96),(1.-uK)*.7);}' })); m.position.set(x, y + .14, z); m.renderOrder = 6; this.add(m); this.anim(sec, (k) => { m.scale.setScalar(.08 + ease(k) * r); m.material.uniforms.uK.value = k; }).then(() => { m.removeFromParent(); m.material.dispose(); }); }
  /** 惊起一群鸟，从 (x,y,z) 往 dir 飞走 */
  birds(x, y, z, n = 14, dir = V(.8, .35, -.5), sec = 7) {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, -.16, -.42, 0, .1, 0, 0, .14, 0, 0, -.16, 0, 0, .14, .42, 0, .1], 3)); const m = new THREE.InstancedMesh(g, rawMat({ side: THREE.DoubleSide, uniforms: { uK: { value: 0 } }, vert: 'uniform float uK;void main(){vec3 q=position;q.y+=abs(q.x)*sin(uTime*13.+instanceMatrix[3].x*3.)*.75;vec4 p=modelMatrix*instanceMatrix*vec4(q,1.);vWP=p.xyz;vec4 mv=viewMatrix*p;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: 'uniform float uK;void main(){gl_FragColor=vec4(mix(uInk,uMist,uK*.7),1.);}' }), n);
    m.frustumCulled = false; const D = dir.clone().normalize(), B = Array.from({ length: n }, () => ({ p: V(x + (Math.random() - .5) * 3, y + Math.random() * 1.4, z + (Math.random() - .5) * 3), v: 5 + Math.random() * 3, j: V((Math.random() - .5) * .7, (Math.random() - .3) * .5, (Math.random() - .5) * .7), w: Math.random() * .7 })), o = new THREE.Object3D(); this.add(m);
    this.anim(sec, (k, dt) => { B.forEach((b, i) => { const s = Math.max(0, k * sec - b.w), a = D.clone().add(b.j.clone().multiplyScalar(Math.max(.25, 1.4 - s * .3))); b.p.addScaledVector(a, b.v * dt * Math.min(1, s * 2)); o.position.copy(b.p); o.lookAt(b.p.clone().sub(a)); o.scale.setScalar(s > 0 ? 1 : .001); o.updateMatrix(); m.setMatrixAt(i, o.matrix); }); m.instanceMatrix.needsUpdate = true; m.material.uniforms.uK.value = k; }).then(() => { m.removeFromParent(); g.dispose(); m.material.dispose(); m.dispose(); });
  }
  /** 凑到窟窿上看：看见的是另一层年代 */
  async peek(from, look, sec = 3, fov = 34) {
    const w = this.w, P = w.peel, pl = this.pl, el = document.createElement('div'); css(); el.className = 'tchole'; this.g.ui.el.append(el); this.lock(); pl.g.visible = false; const on = w.v2 && w.eras.length > 1; let live = true; const back = () => { if (!live) return; live = false; el.remove(); pl.g.visible = true; if (on) { P.k = 0; P.want = null; } if (this.g.world === w) { w.follow(); w.cam.snap = 1; } }; this.off.push(back);
    w.shot(from, look, fov); w.cut(); if (on) { P.other = w.other(); P.x = P.y = .5; } await this.anim(sec, (k) => { if (on) P.k = P.want = 1; w.cam.sl.copy(look).add(V(Math.sin(k * 5) * .12, Math.sin(k * 3) * .08, 0)); el.style.setProperty('--k', Math.min(1, k * 7, (1 - k) * 7)); }); back(); this.unlock();
  }
  /** 散一把：splash drip dust spark petal ink breath snow leaf gold */
  fx(kind, x, y, z, k = 1) { const n = `_t${kind}`; this.w.points[n] = { x, y, z, yaw: 0 }; try { this.g.stage.fx([kind, n, k]); } finally { delete this.w.points[n]; } }
}
/** 手机：要按住的互动（hold:true）在按下时就开始，不等抬手；抬手那一下 click 就不算第二次 */
let hooked = false; function hook(g) { const A = g.ui.actBtn; if (hooked || !A) return; hooked = true; let eat = 0; A.addEventListener('pointerdown', () => { if (g.near?.touch?.hold && !g.runner.busy && !g.locks) { eat = 1; g.interact(); } }); g.ui.el.addEventListener('click', (e) => { if (eat && A.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } eat = 0; }, true); }
/** 按住时脚边一道墨线，越按越满；窟窿是一圈黑 */
function css() { if (document.getElementById('tch-css')) return; const s = document.createElement('style'); s.id = 'tch-css'; s.textContent = '.tch{position:absolute;left:50%;bottom:calc(31vh + var(--sab,0px));width:min(190px,46vw);height:9px;transform:translateX(-50%);background:rgba(20,17,15,.34);border-radius:5px;overflow:hidden;transition:opacity .25s;pointer-events:none;z-index:4}.tch i{position:absolute;inset:1.5px;border-radius:4px;background:#f3ead5;transform-origin:0 50%;transform:scaleX(var(--k,0))}.tch.out{opacity:0}.tchole{position:absolute;inset:0;pointer-events:none;z-index:3;background:radial-gradient(ellipse calc(8vmin + 30vmin*var(--k,0)) calc(6vmin + 26vmin*var(--k,0)) at 50% 47%,transparent 88%,rgba(24,21,19,.75) 96%,#181513 104%)}'; document.head.append(s); }
function bar(g) { css(); const e = document.createElement('div'); e.className = 'tch'; e.innerHTML = '<i></i>'; g.ui.el.append(e); return e; }
export { ease, clamp, G as paintG };
