// 角色：GLB 加载、共享动作、行走与朝向、注视
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { paintMat } from './paint.js';
const loader = new GLTFLoader(), cache = new Map();
export const ANIMALS = ['cat', 'deer', 'horse', 'monkey', 'crow', 'crane'];
const BASE = 'assets/models/';
// 正式版的模型封成 JSON 文本（见 vite.config.js），任何静态托管都按普通数据发送
const loadBytes = import.meta.env.PROD ? async (id) => { const r = await fetch(BASE + id + '.json'); if (!r.ok) throw new Error('model ' + id); const s = atob(await r.json()), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return loader.parseAsync(u.buffer, BASE); } : (id) => loader.loadAsync(BASE + id + '.glb');
const fetchGLB = (id) => { if (!cache.has(id)) cache.set(id, loadBytes(id).then((g) => { g.scene.traverse((o) => { if (o.isMesh) { const c = o.geometry.attributes.color; if (c && !o.geometry.userData.srgb) { o.geometry.userData.srgb = 1; const k = new THREE.Color(), a = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { k.setRGB(c.getX(i), c.getY(i), c.getZ(i)).convertLinearToSRGB(); a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } o.geometry.setAttribute('color', new THREE.BufferAttribute(a, 3)); } const s = o.material, map = s.map || null; if (map) { map.colorSpace = THREE.NoColorSpace; map.needsUpdate = true; } o.material = paintMat({ vertexColors: !!c, map, color: map || c ? 0xffffff : s.color.clone().convertLinearToSRGB(), side: THREE.DoubleSide, line: .35, wash: .45, soft: .35 }); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); return g; }).catch((e) => { console.warn('model missing', id); return null; })); return cache.get(id); };
export const preload = (ids) => Promise.all([...new Set(ids)].map(fetchGLB));
export async function loadModel(id) { const g = await fetchGLB(id); if (g) return { root: skClone(g.scene), clips: g.animations }; const m = new THREE.Mesh(new THREE.CapsuleGeometry(.25, id === 'cat' ? .1 : 1.1), paintMat({ color: '#b98' })); m.position.y = .8; m.castShadow = true; const r = new THREE.Group(); r.add(m); return { root: r, clips: [], missing: true }; }
export async function loadProp(id) { const g = await fetchGLB('prop_' + id); return g ? g.scene.clone() : new THREE.Group(); }
const LOOP1 = new Set(['bow']);
let MAN = null; const manifest = () => MAN || (MAN = fetch(BASE + 'manifest.json').then((r) => r.json()).catch(() => ({})));
const HELD = { write: 'brush', drink: 'cup', drink_sit: 'cup' };
export class Actor {
  constructor(id, model) { this.id = id; this.model = model; this.g = new THREE.Group(); this.g.name = 'actor:' + id; this.yaw = 0; this.targetYaw = 0; this.pose = 'idle'; this.basePose = 'idle'; this.path = null; this.speed = 1.7; this.look = null; this.lookK = 0; this.vis = 1; }
  async load() { const animal = ANIMALS.includes(this.model); const [m, an, man] = await Promise.all([loadModel(this.model), animal ? null : fetchGLB('anims_human'), manifest()]); this.man = man; const me = man[this.model] || {}; this.remap = me.clips && !Array.isArray(me.clips) ? me.clips : {}; this.gait = (animal ? me.speed : man.anims_human?.speed) || {}; this.msc = me.scale || 1; this.root = m.root; this.g.add(m.root); this.mixer = new THREE.AnimationMixer(m.root); this.clips = {}; for (const c of (m.missing ? [] : an ? an.animations : m.clips)) this.clips[c.name.replace(/^.*\|/, '')] = c; this.head = m.root.getObjectByName('head') || m.root.getObjectByName('Head'); this.play(this.pose, 0); if (this.act) this.act.time = Math.random() * 2; return this; }
  get pos() { return this.g.position; }
  play(name, fade = .28) { this.pose = name; if (!this.mixer) return; let n = name; const seat = SEAT.has(this.basePose); if (seat && this.clips[name + '_sit']) n = name + '_sit'; else if (this.remap[name] && this.clips[this.remap[name]]) n = this.remap[name]; this.clip = n; this.hold(HELD[n] || HELD[name] || this.carry, n); const c = this.clips[n] || this.clips.idle || Object.values(this.clips)[0]; if (!c) return; const a = this.mixer.clipAction(c); if (this.act === a) return; a.reset(); a.setLoop(LOOP1.has(name) ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; a.fadeIn(fade).play(); this.act?.fadeOut(fade); this.act = a; }
  /** 手持物：按姿势自动配，或 actor.carry = 'umbrella' */
  hold(id, clip) { const key = id ? id + '|' + clip : null; if (this._hk === key || !this.man) return; this._hk = key; this.held?.removeFromParent(); this.held = null; if (!id || this.model === 'cat') return; const at = this.man.props?.[id]?.attach || {}, a = at[clip] || at[this.pose] || at.default; loadProp(id).then((o) => { if (this._hk !== key) return; if (id === 'qin') { o.position.set(0, .3, .36); this.root.add(o); } else { if (!a) return; const b = this.root.getObjectByName(a.bone); if (!b) return; o.position.fromArray(a.pos); o.quaternion.fromArray(a.quat); b.add(o); } this.held = o; }); }
  setPose(p) { this.basePose = p; if (!this.path) this.play(p); }
  walk(pts, run) { this.path = pts.slice(); this.run = run; this.play(run && this.clips?.run ? 'run' : 'walk'); return new Promise((r) => { this._done?.(); this._done = r; }); }
  stop() { this.path = null; this.play(this.basePose); const d = this._done; this._done = null; d?.(); }
  faceTo(x, z, snap) { this.targetYaw = Math.atan2(x - this.pos.x, z - this.pos.z); if (snap) this.yaw = this.targetYaw; }
  update(dt, world) {
    if (this.path) { const [x, z] = this.path[0], dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), sp = this.speed * (this.run ? 2.6 : 1); if (d < .12 + sp * dt) { this.path.shift(); if (!this.path.length) this.stop(); } else { this.pos.x += dx / d * sp * dt; this.pos.z += dz / d * sp * dt; this.targetYaw = Math.atan2(dx, dz); } if (world && !this.fly) this.pos.y = world.heightAt(this.pos.x, this.pos.z); }
    let dy = this.targetYaw - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * Math.min(1, dt * 9); this.g.rotation.y = this.yaw;
    if (!this.g.visible) return; if (this.act) { const gs = this.gait[this.clip] || this.gait[this.pose]; this.act.timeScale = gs ? Math.max(.75, Math.min(this.pose === 'run' ? 1.7 : 2.1, (!this.path && this.moveSp || this.speed * (this.run ? 2.6 : 1)) / (gs * this.msc))) : 1; } this.mixer?.update(dt);
    if (this.head) { const want = this.look && !['sleep', 'lie', 'walk', 'run', 'bow'].includes(this.pose) ? 1 : 0; this.lookK += (want - this.lookK) * Math.min(1, dt * 3); if (this.lookK > .01 && this.look) { let a = Math.atan2(this.look.x - this.pos.x, this.look.z - this.pos.z) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); a = Math.max(-.75, Math.min(.75, a)); this.lookA = (this.lookA || 0) + (a - (this.lookA || 0)) * Math.min(1, dt * 4); this.head.rotateOnWorldAxis(_up, 0); _q.setFromAxisAngle(_up, this.lookA * this.lookK); this.head.parent.getWorldQuaternion(_p); _pi.copy(_p).invert(); this.head.quaternion.premultiply(_pi.multiply(_q).multiply(_p)); } }
  }
}
const SEAT = new Set(['sit', 'drink', 'write', 'play', 'drink_sit']);
const _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _pi = new THREE.Quaternion();
