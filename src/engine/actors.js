// 角色：GLB 加载、共享动作、行走与朝向、注视
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { paintMat } from './paint.js';
const loader = new GLTFLoader(), cache = new Map();
export const ANIMALS = ['cat', 'deer', 'horse', 'monkey', 'crow', 'crane', 'donkey'];
const BASE = 'assets/models/';
// 正式版的模型封成 JSON 文本（见 vite.config.js），任何静态托管都按普通数据发送
const loadBytes = import.meta.env.PROD ? async (id) => { const r = await fetch(BASE + id + '.json'); if (!r.ok) throw new Error('model ' + id); const s = atob(await r.json()), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return loader.parseAsync(u.buffer, BASE); } : (id) => loader.loadAsync(BASE + id + '.glb');
// 小周：借主角另一副身形的现代装，毛衣改赭红、裤子改灰
const real = (id) => id === 'xiaozhou' ? 'xiaozhou_' + (globalThis.__game?.state?.player?.body === 'f' ? 'm' : 'f') : id, base0 = (id) => id.replace(/^xiaozhou_/, 'player_');
const redress = (map) => { const im = map.image, c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#c4765a'; x.fillRect(0, w / 2, w, w / 2); x.fillRect(w * .504, w * .252, w * .248, w * .25); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#777'; x.fillRect(w * .752, w * .252, w * .12, w * .25); const t = new THREE.CanvasTexture(c); t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.channel = map.channel; return t; };
const fetchGLB = (id) => { if (!cache.has(id)) cache.set(id, loadBytes(base0(id)).then((g) => { g.scene.traverse((o) => { if (o.isMesh) { const c = o.geometry.attributes.color; if (c && !o.geometry.userData.srgb) { o.geometry.userData.srgb = 1; const k = new THREE.Color(), a = new Float32Array(c.count * 3); for (let i = 0; i < c.count; i++) { k.setRGB(c.getX(i), c.getY(i), c.getZ(i)).convertLinearToSRGB(); a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } o.geometry.setAttribute('color', new THREE.BufferAttribute(a, 3)); } const s = o.material; let map = s.map || null; if (map && id !== base0(id)) map = redress(map); if (map) { map.colorSpace = THREE.NoColorSpace; map.needsUpdate = true; } o.material = paintMat({ vertexColors: !!c, map, color: map || c ? 0xffffff : s.color.clone().convertLinearToSRGB(), side: THREE.DoubleSide, line: .35, wash: .45, soft: .35 }); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); return g; }).catch((e) => { console.warn('model missing', id); return null; })); return cache.get(id); };
export const preload = (ids) => Promise.all([...new Set(ids.map(real))].map(fetchGLB));
export async function loadModel(id0) { const id = real(id0), g = await fetchGLB(id); if (g) { const root = skClone(g.scene); return { root, clips: g.animations, face: Face.of(root) }; } const m = new THREE.Mesh(new THREE.CapsuleGeometry(.25, id === 'cat' ? .1 : 1.1), paintMat({ color: '#b98' })); m.position.y = .8; m.castShadow = true; const r = new THREE.Group(); r.add(m); return { root: r, clips: [], missing: true }; }
export async function loadProp(id) { const g = await fetchGLB('prop_' + id); return g ? g.scene.clone() : new THREE.Group(); }
// 一次性动作（其余循环）。模型动作集缺某个动作时按 FALL 找最近的替身
const LOOP1 = new Set(['bow', 'reach', 'pickup', 'give', 'take', 'throw', 'hug', 'pat', 'shake', 'nod', 'wave', 'toast', 'stumble', 'startle', 'cough', 'wipe', 'scold', 'beckon', 'draw', 'knock', 'push', 'dust', 'standup', 'sitdown', 'fall', 'bow_deep']);
export const FALL = { reach: 'bow', pickup: 'bow', give: 'point', take: 'point', throw: 'point', laugh: 'cheer', hug: 'talk', pat: 'point', pointup: 'point', wade: 'walk', row: 'sit', shake: 'talk', nod: 'talk', wave: 'cheer', clap: 'cheer', toast: 'drink', stumble: 'sad', startle: 'sad', cough: 'sad', wipe: 'sad', think: 'idle', scold: 'point', beckon: 'point', dance: 'cheer', draw: 'point', swordform: 'recite', crouch: 'sad', climb: 'walk', fall: 'sad', dust: 'talk', kneel: 'sit', carry: 'idle', carry_walk: 'walk', knock: 'point', push: 'point', fish: 'sit', talk2: 'talk', talk3: 'talk', standup: 'idle', sitdown: 'sit', bow_deep: 'bow', angry: 'point', shiver: 'sad', warm: 'sit' };
// ---------- 活的脸：贴图下方有一排“眉眼”格和一排“嘴”格（tools/characters/body.py UPS / MOS，顺序一致），
// 脸网格上这两块的 uv 默认落在第 0 格；换表情 = 把这几十个顶点的 uv 平移到另一格，每个角色只多一份 uv，共用材质与贴图，不改着色器。
// 眨眼与闭眼：动作里 lids 骨骼前移即闭眼；另有不受动作影响的随机眨眼。
const AH = 688, UPS = ['neutral', 'closed', 'smile', 'laugh', 'sad', 'surprise', 'serious', 'drunk'], MOS = ['neutral', 'smile', 'laugh', 'sad', 'surprise', 'serious', 'talk1', 'talk2'];
const POSE_FACE = { laugh: 'laugh', cheer: 'laugh', clap: 'smile', dance: 'smile', hug: 'smile', wave: 'smile', toast: 'smile', sad: 'sad', wipe: 'sad', cough: 'sad', shiver: 'sad', startle: 'surprise', stumble: 'surprise', fall: 'surprise', angry: 'serious', scold: 'serious', swordform: 'serious', think: 'serious' };
export class Face {
  static of(root) { let r = null; root.traverse((o) => { if (!r && o.isSkinnedMesh) { const f = new Face(o); if (f.up.length) r = f; } }); if (r) { r.lid = root.getObjectByName('lids'); r.lz = r.lid?.position.z || 0; } return r; }
  constructor(mesh) {
    const g0 = mesh.geometry, a = g0.attributes.uv; this.up = []; this.mo = []; this.expr = 'normal'; this.pose = ''; this.u = this.m = 0; this.next = 1500 + Math.random() * 3000; this.blink = 0; this.talkT = 0; this.sh = 0; if (!a || !g0.attributes.skinIndex) return;
    for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 512, v = a.getY(i) * AH; if (v > 512.2 && v < 551.8 && u < 64) this.mo.push(i); else if (v > 552.2 && v < 619.8 && u < 128) this.up.push(i); } if (!this.up.length) return;
    const uv = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { uv[i * 2] = a.getX(i); uv[i * 2 + 1] = a.getY(i); } const g = new THREE.BufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); this.uv = new THREE.BufferAttribute(uv, 2); g.setAttribute('uv', this.uv); g.userData = g0.userData; g.boundingSphere = g0.boundingSphere; mesh.geometry = g; mesh.onBeforeRender = () => this.tick(performance.now());
  }
  set(expr) { this.expr = expr || 'normal'; }
  put(u, m) { if (u === this.u && m === this.m) return; const U = this.uv.array, dx = ((u % 4) - (this.u % 4)) * 128 / 512, dy = ((u >> 2) - (this.u >> 2)) * 68 / AH, dm = (m - this.m) * 64 / 512; for (const i of this.up) { U[i * 2] += dx; U[i * 2 + 1] += dy; } for (const i of this.mo) U[i * 2] += dm; this.uv.needsUpdate = true; this.u = u; this.m = m; }
  tick(t) {
    const gap = t - (this.last || 0); this.last = t; /* 帧间隔太长（卡顿、截图）就不眨，免得正好定格在闭眼 */
    if (t > this.next) { this.blink = gap < 120 ? t + 130 : 0; this.next = t + (Math.random() < .18 ? 260 : 2200 + Math.random() * 3800); }
    const base = this.pose.replace(/_sit$/, ''), e = this.expr !== 'normal' ? this.expr : POSE_FACE[base] || 'normal', ui = Math.max(0, UPS.indexOf(e)), shut = this.lid && this.lid.position.z - this.lz > .016;
    let m = Math.max(0, MOS.indexOf(e === 'drunk' ? 'smile' : e)); if (/^(talk|scold|recite)/.test(base)) { if (t > this.talkT) { /* 开合有快慢，隔几下一停，像在说话而不是机械开闭 */ const r = Math.random(); this.sh = this.sh ? (r < .55 ? 0 : 13 - this.sh) : r < .16 ? 0 : r < .62 ? 6 : 7; this.talkT = t + (this.sh ? 85 + Math.random() * 70 : r < .16 ? 240 + Math.random() * 260 : 60 + Math.random() * 60); } if (this.sh) m = this.sh; }
    this.put(ui !== 3 && (shut || t < this.blink && gap < 160) ? 1 : ui, m);
  }
}
let MAN = null; const manifest = () => MAN || (MAN = fetch(BASE + 'manifest.json').then((r) => r.json()).catch(() => ({})));
const HELD = { write: 'brush', drink: 'cup', drink_sit: 'cup', toast: 'cup', fish: 'fishrod', swordform: 'sword', draw: 'sword' };
export class Actor {
  constructor(id, model) { this.id = id; this.model = model; this.g = new THREE.Group(); this.g.name = 'actor:' + id; this.yaw = 0; this.targetYaw = 0; this.pose = 'idle'; this.basePose = 'idle'; this.path = null; this.speed = 1.7; this.look = null; this.lookK = 0; this.vis = 1; }
  async load() { const animal = ANIMALS.includes(this.model); const [m, an, man] = await Promise.all([loadModel(this.model), animal ? null : fetchGLB('anims_human'), manifest()]); this.man = man; const me = man[base0(real(this.model))] || {}; this.remap = me.clips && !Array.isArray(me.clips) ? me.clips : {}; this.gait = (animal ? me.speed : man.anims_human?.speed) || {}; this.msc = me.scale || 1; this.live = m.face || null; if (this._expr) this.face(this._expr); this.root = m.root; this.g.add(m.root); this.mixer = new THREE.AnimationMixer(m.root); this.clips = {}; for (const c of (m.missing ? [] : an ? an.animations : m.clips)) this.clips[c.name.replace(/^.*\|/, '')] = c; this.head = m.root.getObjectByName('head') || m.root.getObjectByName('Head'); this.play(this.pose, 0); if (this.act) this.act.time = Math.random() * 2; return this; }
  get pos() { return this.g.position; }
  /** 神情：normal smile laugh sad surprise drunk serious。normal 时由动作自带的神情接管（哭、惊、笑） */
  face(expr) { this._expr = expr || 'normal'; this.live?.set(this._expr); }
  play(name, fade = .28) { this.pose = name; if (this.live) this.live.pose = name; if (!this.mixer) return; let n = name; const seat = SEAT.has(this.basePose); if (seat && UPPER.has(name) && !this.clips[name + '_sit'] && this.clips[name] && this.clips.sit) this.clips[name + '_sit'] = onSeat(this.clips[name], this.clips.sit); if (seat && this.clips[name + '_sit']) n = name + '_sit'; else if (this.remap[name] && this.clips[this.remap[name]]) n = this.remap[name]; this.clip = n; this.hold(HELD[n] || HELD[name] || this.carry, n); const c = this.clips[n] || this.clips[FALL[name] + (seat ? '_sit' : '')] || this.clips[FALL[name]] || this.clips.idle || Object.values(this.clips)[0]; if (!c) return; const a = this.mixer.clipAction(c); if (this.act === a && !LOOP1.has(name)) return; a.reset(); a.timeScale = 1; a.setLoop(LOOP1.has(name) ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; a.fadeIn(fade).play(); if (this.act !== a) this.act?.fadeOut(fade); this.act = a; }
  /** 演一个动作：一次性动作等它做完（循环动作演 sec 秒），然后回到 basePose；hold=停在最后一帧 */
  once(name, { sec, hold } = {}) { this._once?.(); this.play(name, .22); const d = sec || (LOOP1.has(name) && this.act ? this.act.getClip().duration : 2.2); const act = this.act; return new Promise((res) => { const end = () => { if (this._once !== end) return; this._once = null; clearTimeout(tm); if (!hold && this.act === act && !this.path) this.play(this.basePose); res(); }; this._once = end; const tm = setTimeout(end, d * 1000); }); }
  /** 手持物：按姿势自动配，或 actor.carry = 'umbrella' */
  hold(id, clip) { const key = id ? id + '|' + clip : null; if (this._hk === key || !this.man) return; this._hk = key; this.held?.removeFromParent(); this.held = null; if (!id || this.model === 'cat') return; const at = this.man.props?.[id]?.attach || {}, a = at[clip] || at[this.pose] || at.default; loadProp(id).then((o) => { if (this._hk !== key) return; if (id === 'qin') { o.position.set(0, .3, .36); this.root.add(o); } else { if (!a) return; const b = this.root.getObjectByName(a.bone); if (!b) return; o.position.fromArray(a.pos); o.quaternion.fromArray(a.quat); b.add(o); } this.held = o; }); }
  setPose(p) { this.basePose = p; if (!this.path) this.play(p); }
  walk(pts, run) { this.path = pts.slice(); this.run = run; this.play(run && this.clips?.run ? 'run' : 'walk'); return new Promise((r) => { this._done?.(); this._done = r; }); }
  stop() { this.path = null; this.play(this.basePose); const d = this._done; this._done = null; d?.(); }
  faceTo(x, z, snap) { this.targetYaw = Math.atan2(x - this.pos.x, z - this.pos.z); if (snap) this.yaw = this.targetYaw; }
  update(dt, world) {
    if (this.path) { const [x, z] = this.path[0], dx = x - this.pos.x, dz = z - this.pos.z, d = Math.hypot(dx, dz), sp = this.speed * (this.run ? 2.6 : 1); if (d < .12 + sp * dt) { this.path.shift(); if (!this.path.length) this.stop(); } else { this.pos.x += dx / d * sp * dt; this.pos.z += dz / d * sp * dt; this.targetYaw = Math.atan2(dx, dz); } if (world && !this.fly) this.pos.y = world.heightAt(this.pos.x, this.pos.z); }
    let dy = this.targetYaw - this.yaw; dy = Math.atan2(Math.sin(dy), Math.cos(dy)); this.yaw += dy * Math.min(1, dt * 9); this.g.rotation.y = this.yaw;
    if (!this.g.visible) return; if (this.act) { const gs = this.gait[this.clip] || this.gait[this.pose]; this.act.timeScale = gs ? Math.max(.75, Math.min(this.pose === 'run' ? 1.7 : 2.1, (!this.path && this.moveSp || this.speed * (this.run ? 2.6 : 1)) / (gs * this.msc))) : 1; } if (this.head && this._hq) this.head.quaternion.copy(this._hq); /* 先还原：动画轨不变时 mixer 不会重写骨骼，注视角会逐帧累加 */ this.mixer?.update(dt); if (this.head) (this._hq ||= new THREE.Quaternion()).copy(this.head.quaternion);
    if (this.head) { const want = this.look && !['sleep', 'lie', 'walk', 'run', 'bow'].includes(this.pose) ? 1 : 0; this.lookK += (want - this.lookK) * Math.min(1, dt * 3); if (this.look) (this._lk ||= {}).x = this.look.x, this._lk.z = this.look.z; const lk = this._lk; if (this.lookK > .01 && lk) { let a = Math.atan2(lk.x - this.pos.x, lk.z - this.pos.z) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a)); if (Math.abs(a) > 2.2) a = 0; /* 在身后：不扭头 */ a = Math.max(-.75, Math.min(.75, a)); this.lookA = (this.lookA || 0) + (a - (this.lookA || 0)) * Math.min(1, dt * 4); this.head.rotateOnWorldAxis(_up, 0); _q.setFromAxisAngle(_up, this.lookA * this.lookK); this.head.parent.getWorldQuaternion(_p); _pi.copy(_p).invert(); this.head.quaternion.premultiply(_pi.multiply(_q).multiply(_p)); } }
  }
}
// 没做坐姿版的手上动作：上身用原动作，腰以下用坐姿
const UPPER = new Set(['dust', 'hug', 'push', 'knock', 'shiver', 'sad', 'dance']), LOWER = /^(root|hips|thigh|shin|foot|toe|skirt)/;
const onSeat = (c, sit) => new THREE.AnimationClip(c.name + '_sit', c.duration, [...c.tracks.filter((t) => !LOWER.test(t.name)), ...sit.tracks.filter((t) => LOWER.test(t.name)).map((t) => new t.constructor(t.name, [0], t.values.slice(0, t.getValueSize())))]);
const SEAT = new Set(['sit', 'drink', 'write', 'play', 'drink_sit', 'kneel', 'fish', 'warm']); // 坐着时说话、点头、递东西都自动选 _sit 变体，不会站起来

const _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _pi = new THREE.Quaternion();
