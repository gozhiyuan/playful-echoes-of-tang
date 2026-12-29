// 角色：GLB 加载、共享动作、行走与朝向、注视
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { clone as skClone } from 'three/addons/utils/SkeletonUtils.js';
import { paintMat } from './paint.js';
import { A, grab, gunzip, json } from './asset.js';
import { host } from '../platform/index.js';
import { normalize, fitClips, ownClips } from './retarget.js';
import { legsOf, measureGait, pace, settle, lift, mendHem, robeOf, drape } from './gait.js';
import { grips } from './hands.js';
const loader = new GLTFLoader(), cache = new Map();
export const ANIMALS = ['cat', 'deer', 'horse', 'monkey', 'crow', 'crane', 'donkey'];
// ---------- 人物表与画质档：名字 → 文件 ----------
let CAST = {}, DYE = {}, SUF = ['']; const MODELS = new Set(__MODELS__);
export const setCast = (c, dye) => { CAST = c || {}; DYE = dye || {}; };
/** 画质档给出的后缀，先到先用，如 ['@hi', ''] */
export const modelTier = (l) => { SUF = l; };
const file = (id) => { const f = CAST[id]?.file || id; for (const s of SUF) if (MODELS.has(f + s) || (s && host.assets?.(`models/${f}${s}.glb`))) return f + s; return CAST[id]?.stand && !MODELS.has(f) ? file(CAST[id].stand) : f; };
/** 外来骨架：规整成我们的骨架（retarget.js），再配上我们的动作集；rig.clips 里点名的用它自带的 */
async function adapt(g, rig, id) {
  const own = await fetchGLB('anims_human'); if (!own) return g; try { const n = normalize(g.scene, rig.map || 'auto', own.scene, { height: rig.height || 1.7 }), mine = ownClips(g.animations || [], rig.clips, n.fix), has = new Set(mine.map((c) => c.name)); g.scene = n.scene; g.animations = [...fitClips(own.animations, own.scene, n.scene).filter((c) => !has.has(c.name)), ...mine]; g.own = true; } catch (e) { console.error('骨架接不上', id, e.message); }
  return g;
}
// 模型的三种来路：开发读 .glb；正式版读 gzip 过的 .bin；--mode artifact 封成 JSON 文本（有的托管只按普通数据发送）
const loadBytes = !import.meta.env.PROD ? (id) => loader.loadAsync(host.assets?.(`models/${id}.glb`) || A(`models/${id}.glb`)) : __MODEL_JSON__ ? async (id) => { const s = atob(await (await grab(`models/${id}.json`)).json()), u = new Uint8Array(s.length); for (let i = 0; i < u.length; i++) u[i] = s.charCodeAt(i); return loader.parseAsync(u.buffer, ''); } : async (id) => { const u = host.assets?.(`models/${id}.glb`); return u ? loader.loadAsync(u) : loader.parseAsync(await gunzip(await grab(`models/${id}.glb`, { priority: 'high' })), ''); };
/** 预取用的路径；外壳自带的高清件不用预取，返回 null */
export const modelPath = (id) => { const f = file(base0(real(id))); return host.assets?.(`models/${f}.glb`) ? null : `models/${f}.${__MODEL_JSON__ ? 'json' : 'glb'}`; };
// 小周：借主角另一副身形的现代装，毛衣改赭红、裤子改灰
const real = (id) => id === 'xiaozhou' ? 'xiaozhou_' + (globalThis.__game?.state?.player?.body === 'f' ? 'm' : 'f') : id, base0 = (id) => id.replace(/^xiaozhou_/, 'player_');
const redress = (map) => { const im = map.image, c = document.createElement('canvas'), w = c.width = im.width, h = c.height = im.height, x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = '#c4765a'; x.fillRect(0, w / 2, w, w / 2); x.fillRect(w * .504, w * .252, w * .248, w * .25); x.globalCompositeOperation = 'saturation'; x.fillStyle = '#777'; x.fillRect(w * .752, w * .252, w * .12, w * .25); const t = new THREE.CanvasTexture(c); t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.channel = map.channel; return t; };
/** 借来的身子换一身衣裳：dye { 模型名: [衣料色, 腰带色] }（书的 models.js）。只认我们自己那张贴图的排法，别家的模型不动 */
const CLOTH = [[[0, .5, 1, .5], [.504, .252, .248, .25], [.752, 0, .248, .25], [.872, .37, .128, .13]], [[.752, .252, .12, .25]]];
const dyed = (map, cols) => {
  const im = map.image; if (!im || Math.abs(im.height / im.width - 688 / 512) > .02) return map; const c = document.createElement('canvas'), w = c.width = im.width; c.height = im.height; const x = c.getContext('2d'), one = document.createElement('canvas').getContext('2d', { willReadFrequently: true }); one.canvas.width = one.canvas.height = 1; x.drawImage(im, 0, 0);
  const lum = (d) => (d[0] * .3 + d[1] * .59 + d[2] * .11) / 255, gray = (v) => { const k = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${k},${k},${k})`; };
  cols.forEach((col, i) => { if (!col) return; one.fillStyle = col; one.fillRect(0, 0, 1, 1); const T = lum(one.getImageData(0, 0, 1, 1).data); for (const [a, b, q, h] of CLOTH[i]) { const R = [a * w, b * w, q * w, h * w]; one.imageSmoothingQuality = 'high'; one.drawImage(im, ...R, 0, 0, 1, 1); const L = lum(one.getImageData(0, 0, 1, 1).data); const f = (op, s) => { x.globalCompositeOperation = op; x.fillStyle = s; x.fillRect(...R); }; T < L ? f('multiply', gray(T / L)) : f('screen', gray(1 - (1 - T) / (1 - L))); f('color', col); } });
  const t = new THREE.CanvasTexture(c); t.flipY = map.flipY; t.wrapS = map.wrapS; t.wrapT = map.wrapT; t.channel = map.channel; return t;
};
const fetchGLB = (id) => { if (!cache.has(id)) cache.set(id, loadBytes(file(base0(id))).then((g) => CAST[id]?.rig ? adapt(g, CAST[id].rig, id) : g).then((g) => { mendHem(g.scene); g.scene.traverse((o) => { if (o.isMesh) { const c = o.geometry.attributes.color; if (c && !o.geometry.userData.srgb) { o.geometry.userData.srgb = 1; const k = new THREE.Color(), a = new Float32Array(c.count * 3), raw = c.array instanceof Uint8Array; /* 8 位顶点色已是 sRGB */ for (let i = 0; i < c.count; i++) { k.setRGB(c.getX(i), c.getY(i), c.getZ(i)); if (!raw) k.convertLinearToSRGB(); a[i * 3] = k.r; a[i * 3 + 1] = k.g; a[i * 3 + 2] = k.b; } o.geometry.setAttribute('color', new THREE.BufferAttribute(a, 3)); } const s = o.material; let map = s.map || null; if (map && id !== base0(id)) map = redress(map); else if (map && DYE[id] && !MODELS.has(id)) map = dyed(map, DYE[id]); if (map) { map.colorSpace = THREE.NoColorSpace; map.needsUpdate = true; } o.material = paintMat({ vertexColors: !!c, map, color: map || c ? 0xffffff : s.color.clone().convertLinearToSRGB(), side: THREE.DoubleSide, line: .35, wash: .45, soft: .35, ...CAST[id]?.material }); o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false; } }); return g; }).catch((e) => { console.warn('model missing', id, e.message); cache.delete(id); return null; })); return cache.get(id); };
/** 换场景时放掉用不着的人物：显存里每人约 8 MB 贴图，手机上攒不得。再要时从浏览器缓存取 */
export function evict(keep) { const K = new Set(['anims_human', ...keep.map(real)]); for (const [id, p] of [...cache]) if (!K.has(id)) { cache.delete(id); p.then((g) => g?.scene.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose(); const m = o.material; if (m.map) { m.map.dispose(); m.map.source?.data?.close?.(); } m.dispose(); o.skeleton?.dispose(); })); } }
export const preload = (ids, tick) => { const L = [...new Set(ids.map(real))]; let n = 0; return Promise.all(L.map((id) => fetchGLB(id).then((g) => { tick?.(++n / L.length); return g; }))); };
export async function loadModel(id0) { const id = real(id0), g = await fetchGLB(id); if (g) { const root = skClone(g.scene); return { root, clips: g.animations, own: g.own, face: Face.of(root) }; } const m = new THREE.Mesh(new THREE.CapsuleGeometry(.25, id === 'cat' ? .1 : 1.1), paintMat({ color: '#b98' })); m.position.y = .8; m.castShadow = true; const r = new THREE.Group(); r.add(m); return { root: r, clips: [], missing: true }; }
/** 有没有这个模型文件（清单在构建时由 models/ 目录生成） */
export const hasModel = (id) => MODELS.has(CAST[id]?.file || id);
export async function loadProp(id) { const g = await fetchGLB('prop_' + id); return g ? g.scene.clone() : new THREE.Group(); }
// 一次性动作（其余循环）。模型动作集缺某个动作时按 FALL 找最近的替身
const LOOP1 = new Set(['bow', 'reach', 'pickup', 'give', 'take', 'throw', 'hug', 'pat', 'shake', 'nod', 'wave', 'toast', 'stumble', 'startle', 'cough', 'wipe', 'scold', 'beckon', 'draw', 'knock', 'push', 'dust', 'standup', 'sitdown', 'fall', 'bow_deep']);
export const FALL = { hold: 'push', haul: 'push', read: 'carry', back: 'idle', reach: 'bow', pickup: 'bow', give: 'point', take: 'point', throw: 'point', laugh: 'cheer', hug: 'talk', pat: 'point', pointup: 'point', wade: 'walk', row: 'sit', shake: 'talk', nod: 'talk', wave: 'cheer', clap: 'cheer', toast: 'drink', stumble: 'sad', startle: 'sad', cough: 'sad', wipe: 'sad', think: 'idle', scold: 'point', beckon: 'point', dance: 'cheer', draw: 'point', swordform: 'recite', crouch: 'sad', climb: 'walk', fall: 'sad', dust: 'talk', kneel: 'sit', carry: 'idle', carry_walk: 'walk', knock: 'point', push: 'point', fish: 'sit', talk2: 'talk', talk3: 'talk', standup: 'idle', sitdown: 'sit', bow_deep: 'bow', angry: 'point', shiver: 'sad', warm: 'sit' };
// ---------- 活的脸：贴图下方有一排“眉眼”格和一排“嘴”格（tools/characters/body.py UPS / MOS，顺序一致），
// 脸网格上这两块的 uv 默认落在第 0 格；换表情 = 把这几十个顶点的 uv 平移到另一格，每个角色只多一份 uv，共用材质与贴图，不改着色器。
// 眨眼与闭眼：动作里 lids 骨骼前移即闭眼；另有不受动作影响的随机眨眼。
const AH = 688, UPS = ['neutral', 'closed', 'smile', 'laugh', 'sad', 'surprise', 'serious', 'drunk'], MOS = ['neutral', 'smile', 'laugh', 'sad', 'surprise', 'serious', 'talk1', 'talk2'];
const POSE_FACE = { laugh: 'laugh', cheer: 'laugh', clap: 'smile', dance: 'smile', hug: 'smile', wave: 'smile', toast: 'smile', sad: 'sad', wipe: 'sad', cough: 'sad', shiver: 'sad', startle: 'surprise', stumble: 'surprise', fall: 'surprise', angry: 'serious', scold: 'serious', swordform: 'serious', think: 'serious' };
export class Face {
  static of(root) { let r = null; root.traverse((o) => { if (!r && o.isSkinnedMesh) { const f = new Face(o); if (f.up.length || f.cloth) r = f; } }); if (r) { r.lid = root.getObjectByName('lids'); r.lz = r.lid?.position.z || 0; r.ly = r.lid?.position.y || 0; } return r; }
  constructor(mesh) {
    const g0 = mesh.geometry, a = g0.attributes.uv; this.up = []; this.mo = []; this.expr = 'normal'; this.pose = ''; this.u = this.m = 0; this.next = 1500 + Math.random() * 3000; this.blink = 0; this.talkT = 0; this.sh = 0; if (!a || !g0.attributes.skinIndex) return; const im = mesh.material.map?.image;
    if (im && Math.abs(im.height / im.width - AH / 512) > .02) { /* 图转立体来的人：贴图里没有表情格，只管衣摆 */ if (g0.morphAttributes.position) { this.cloth = true; mesh.onBeforeRender = () => this.drape(mesh.morphTargetInfluences); } return; }
    for (let i = 0; i < a.count; i++) { const u = a.getX(i) * 512, v = a.getY(i) * AH; if (v > 512.2 && v < 551.8 && u < 64) this.mo.push(i); else if (v > 552.2 && v < 619.8 && u < 128) this.up.push(i); } if (!this.up.length) return;
    const uv = new Float32Array(a.count * 2); for (let i = 0; i < a.count; i++) { uv[i * 2] = a.getX(i); uv[i * 2 + 1] = a.getY(i); } const g = new THREE.BufferGeometry(); g.index = g0.index; for (const k in g0.attributes) g.setAttribute(k, g0.attributes[k]); g.morphAttributes = g0.morphAttributes; g.morphTargetsRelative = g0.morphTargetsRelative; this.uv = new THREE.BufferAttribute(uv, 2); g.setAttribute('uv', this.uv); g.userData = g0.userData; g.boundingSphere = g0.boundingSphere; mesh.geometry = g; mesh.onBeforeRender = () => { this.drape(mesh.morphTargetInfluences); this.tick(performance.now()); };
  }
  /** 坐下、跪下时的衣摆：模型带两个形态键（0 盘坐 1 跪坐，tools/characters/drape.py），量由动作里 lids 骨骼的 x / y 偏移给出（.1 = 全量） */
  drape(m) { const p = this.lid?.position; if (!m || !p) return; m[0] = Math.max(0, Math.min(1, p.x * 10)); m[1] = Math.max(0, Math.min(1, (p.y - this.ly) * 10)); }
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
let MAN = null; const manifest = () => MAN || (MAN = json('models/manifest.json').then((m) => m || (MAN = null, {})));
const HELD = { read: 'letter', write: 'brush', drink: 'cup', drink_sit: 'cup', toast: 'cup', fish: 'fishrod', swordform: 'sword', draw: 'sword' };
// ---------- 动作层 ----------
// 剧本和玩法只说语义动作名（idle walk run sit talk …）。名字 → 这副模型的哪一段：先看人物表 clips / manifest 的对照，再看同名，再看 FALL 里的替身，最后站着。
/** 走路类：地速决定步频步幅，走与跑按速度混合 */
const GAIT = new Set(['walk', 'run', 'carry_walk', 'wade']), STILL = /^(idle|talk|nod|shake$|think|point|give|take|wave|beckon|pat|toast$|scold|clap|carry$|read|laugh$|sad$|wipe$|cough$|angry$|hold|drink$|bow|recite$|dust$|shiver$)/, FLAT = /^(sleep|lie|fall)/, NOLOOK = /^(sleep|lie|fall|bow|reach|pickup|dance|swordform|stumble)/;
/** 换动作用多久（秒）。没写的 .3；调用处可以另给 */
const FADE = { startle: .1, stumble: .12, throw: .16, sit: .5, kneel: .5, lie: .7, sleep: .7, standup: .35, sitdown: .3, crouch: .35, talk: .4, talk2: .4, talk3: .4, think: .45, sad: .45, drink: .4, run: .22, walk: .24 }, fadeOf = (from, to, seatWas, seat) => seatWas !== seat ? .5 : GAIT.has(from) && !GAIT.has(to) ? Math.max(.3, FADE[to] || 0) : LOOP1.has(from) && to === 'idle' ? .4 : FADE[to] ?? .3;
const TWEAK = ['hips', 'spine', 'chest', 'neck', 'head', 'thigh_L', 'shin_L', 'foot_L', 'thigh_R', 'shin_R', 'foot_R', 'skirt_F', 'skirt_B', 'skirt2_F', 'skirt2_B', 'skirt_L', 'skirt_R', 'skirt2_L', 'skirt2_R', 'upperarm_L', 'forearm_L', 'upperarm_R', 'forearm_R'], wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a)), lim = (a, b, x) => Math.max(a, Math.min(b, x)), soft = (r, dt) => 1 - Math.exp(-r * dt);
export class Actor {
  constructor(id, model) { this.id = id; this.model = model; this.g = new THREE.Group(); this.g.name = 'actor:' + id; this.yaw = 0; this.targetYaw = 0; this.pose = 'idle'; this.basePose = 'idle'; this.path = null; this.speed = 1.7; this.look = null; this.lookK = 0; this.vis = 1; this.vel = 0; this.mx = []; this.mt = this.md = 0; this.phase = 0; this.seed = Math.random() * 100; }
  async load() { const animal = ANIMALS.includes(this.model); const [m, an, man] = await Promise.all([loadModel(this.model), animal ? null : fetchGLB('anims_human'), manifest()]); this.man = man; const me = man[base0(real(this.model))] || {}; this.remap = { ...(me.clips && !Array.isArray(me.clips) ? me.clips : {}), ...CAST[this.model]?.clips }; this.gait = (animal ? me.speed : man.anims_human?.speed) || {}; this.msc = CAST[this.model]?.rig ? 1 : me.scale || 1; this.live = m.face || null; if (this._expr) this.face(this._expr); this.root = m.root; this.g.add(m.root); this.mixer = new THREE.AnimationMixer(m.root); this.clips = {}; for (const c of (m.missing ? [] : an && !m.own ? an.animations : m.clips)) this.clips[c.name.replace(/^.*\|/, '')] = c;
    this.head = this.bone('head') || m.root.getObjectByName('Head'); this.legs = animal || m.missing ? null : legsOf(m.root); this.robe = this.legs && robeOf(m.root); this.tw = TWEAK.map((n) => this.bone(n)).filter(Boolean).map((b) => ({ b, q: b.quaternion.clone(), p: b.name === 'hips' ? b.position.clone() : null })); if (this.head) { m.root.updateMatrixWorld(true); this.eye = this.head.getWorldPosition(_v).y + .07; } this.play(this.pose, 0); if (this.act) this.act.time = Math.random() * 2; return this; }
  get pos() { return this.g.position; }
  /** 按语义名取骨头（hips spine chest neck head upperarm_L … foot_R）；规整过的外来模型也是这些名字 */
  bone(n) { return this.root?.getObjectByName(n) || null; }
  /** 神情：normal smile laugh sad surprise drunk serious。normal 时由动作自带的神情接管（哭、惊、笑） */
  face(expr) { this._expr = expr || 'normal'; this.live?.set(this._expr); }
  /** 语义动作 → 实际用的那段 */
  resolve(name) { const seat = SEAT.has(this.basePose); if (seat && UPPER.has(name) && !this.clips[name + '_sit'] && this.clips[name] && this.clips.sit) this.clips[name + '_sit'] = onSeat(this.clips[name], this.clips.sit); let n = name; if (seat && this.clips[name + '_sit']) n = name + '_sit'; else if (this.remap[name] && this.clips[this.remap[name]]) n = this.remap[name]; return [n, this.clips[n] || this.clips[FALL[name] + (seat ? '_sit' : '')] || this.clips[FALL[name]] || this.clips[FALL[FALL[name]]] || this.clips.idle || Object.values(this.clips)[0]]; }
  /** 走路类动作的两段（走、跑）和它们的步态 */
  gaitFor(name, clip) { if (!this.legs || !GAIT.has(name)) return null; const pair = name === 'walk' || name === 'run', w = pair ? this.clips[this.remap.walk] || this.clips.walk : clip, r = pair ? this.clips.run : null, k = (w?.uuid || '') + (r?.uuid || ''); if ((this._gk ||= {})[k] !== undefined) return this._gk[k]; const gw = w && measureGait(w, this.root), gr = r && measureGait(r, this.root); return this._gk[k] = gw ? { w, gw, r: gr ? r : null, gr } : null; }
  play(name, fade) {
    const was = this.pose, seat0 = this._seat; this.pose = name; if (this.live) this.live.pose = name; if (!this.mixer) return; const [n, c] = this.resolve(name); this.clip = n; this.hold(HELD[n] || HELD[name] || this.carry, n); if (!c) return; if (!this.act) { this.mx = []; this.loco = null; } fade ??= fadeOf(was, name, seat0, this._seat = SEAT.has(this.basePose)); this._seat = SEAT.has(this.basePose);
    const G = this.gaitFor(name, c); if (G) { if (this.loco === G && this.act) return; if (!this.loco) this.phase = 0; this.loco = G; const a = this.start(G.w, false); a.timeScale = 0; const r = G.r && this.start(G.r, false); if (r) r.timeScale = 0; this.blend(a, fade, r); return; }
    this.loco = null; const a = this.mixer.clipAction(c); if (this.act === a && !LOOP1.has(name)) return; this.start(c, LOOP1.has(name)); this.blend(a, fade);
  }
  start(c, once) { const a = this.mixer.clipAction(c), on = !once && this.mx.some((e) => (e.a === a || e.r === a) && e.w > 0); if (!on) a.reset(); a.timeScale = 1; a.enabled = true; a.paused = false; a.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat); a.clampWhenFinished = true; if (!on) a.setEffectiveWeight(0); a.play(); return a; }
  /** 交叉淡变：任何时候各段权重之和都是 1。连着换三四个动作也不会露出 A 字站姿 */
  blend(a, fade, r = null) { for (const e of this.mx) e.w0 = e.w; let e = this.mx.find((x) => x.a === a); if (!e) this.mx.push(e = { a, w: 0, w0: 0 }); e.r = r; this.act = a; this.mt = 0; this.md = this.mx.length > 1 ? fade : 0; if (this.md > 0 || !this.tw) return this.weigh(0); /* 硬切：上一段停下时骨头会还原，还原后的样子要记下，不然新动作没写的轨（cheer 没有胯的转动）会一直留着上一段的，躺着的人站不起来 */ for (const t of this.tw) { t.b.quaternion.copy(t.q); if (t.p) t.b.position.copy(t.p); } this.weigh(0); for (const t of this.tw) { t.q.copy(t.b.quaternion); if (t.p) t.p.copy(t.b.position); } }
  weigh(dt) { if (!this.mx.length) return; this.mt += dt; const u = this.md > 0 ? Math.min(1, this.mt / this.md) : 1, k = u * u * (3 - 2 * u); this.mx = this.mx.filter((e) => { const me = e.a === this.act; e.w = me ? (this.md > 0 ? e.w0 + (1 - e.w0) * k : 1) : e.w0 * (1 - k); if (!me && e.w < .001) { e.a.stop(); e.r?.stop(); return false; } const m = e.r ? this.mixR || 0 : 0; e.a.setEffectiveWeight(e.w * (1 - m)); e.r?.setEffectiveWeight(e.w * m); return true; }); }
  /** 演一个动作：一次性动作等它做完（循环动作演 sec 秒），然后回到 basePose；hold=停在最后一帧 */
  once(name, { sec, hold } = {}) { this._once?.(); this.play(name, Math.min(.24, FADE[name] ?? .22)); const d = sec || (LOOP1.has(name) && this.act ? this.act.getClip().duration : 2.2); const act = this.act; return new Promise((res) => { const end = () => { if (this._once !== end) return; this._once = null; clearTimeout(tm); if (!hold && this.act === act && !this.path) this.play(this.basePose); res(); }; this._once = end; const tm = setTimeout(end, d * 1000); }); }
  /** 手持物：按姿势自动配，或 actor.carry = 'umbrella' */
  hold(id, clip) { const key = id ? id + '|' + clip : null; if (this._hk === key || !this.man) return; this._hk = key; this.held?.removeFromParent(); this.held = null; if (!id || this.model === 'cat') return; const at = this.man.props?.[id]?.attach || {}, a = at[clip] || at[this.pose] || at.default; loadProp(id).then((o) => { if (this._hk !== key) return; if (id === 'cup') { let busy = false; this.root.traverse((c) => { if (c.name.startsWith('prop:') && /hand/i.test(c.parent?.name || '')) busy = true; }); if (busy) return; } /* 剧本已给了手机/碗/壶，就不再自动塞杯子 */ if (id === 'qin') { o.position.set(0, .3, .36); this.root.add(o); } else { if (!a) return; const b = this.bone(a.bone); if (!b) return; o.position.fromArray(a.pos); o.quaternion.fromArray(a.quat); if (id === 'cup') o.userData.level = a.quat; b.add(o); } this.held = o; }); }
  setPose(p) { this.basePose = p; if (!this.path) this.play(p); }
  walk(pts, run) { this.path = pts.slice(); this.run = run; this._ps = Math.max(.3, this.vel || 0); this.play(run && this.clips?.run ? 'run' : 'walk'); return new Promise((r) => { this._done?.(); this._done = r; }); }
  stop() { this.path = null; this.play(this.basePose); const d = this._done; this._done = null; d?.(); }
  faceTo(x, z, snap) { this.targetYaw = Math.atan2(x - this.pos.x, z - this.pos.z); if (snap) this.yaw = this.targetYaw; }
  update(dt, world) {
    const p = this.pos, film = !!world?.app?.film;
    if (this.path) { // 沿路走：起步渐快，临到头渐慢，急弯放慢
      const [x, z] = this.path[0], dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz), top = this.speed * (this.run ? 2.6 : 1); let sp = top; if (!film) { const bend = d > .3 && Math.abs(wrap(Math.atan2(dx, dz) - this.yaw)) > 1 ? .45 : 1, end = this.path.length === 1 ? Math.sqrt(7 * d) + .3 : 9; sp = this._ps = Math.min(top * bend, end, (this._ps || .3) + dt * 6); } if (d < .1 + sp * dt) { this.path.shift(); if (!this.path.length) { this._ys = .4; this.stop(); } } else { p.x += dx / d * sp * dt; p.z += dz / d * sp * dt; this.targetYaw = Math.atan2(dx, dz); this._ys = .4; }
    }
    if (world && !this.fly && this._ys > 0) { if (!this.path && this._yw !== p.y) this._ys = 0; else { this._ys -= dt; const h = world.heightAt(p.x, p.z); p.y = Math.abs(h - p.y) > .8 || dt > .08 ? h : p.y + (h - p.y) * soft(16, dt); this._yw = p.y; } }
    const y0 = this.yaw, dy = wrap(this.targetYaw - this.yaw), tq = dy * Math.min(1, dt * 9); this.yaw += film ? tq : lim(-dt * 7, dt * 7, tq); this.g.rotation.y = this.yaw; if (!this.g.visible) { this._lp = null; return; }
    // 地速：看它真的挪了多少，不管是谁在挪它（剧情、玩法、玩家）
    const lp = this._lp ||= { x: p.x, z: p.z, y: this.yaw }; let vx = p.x - lp.x, vz = p.z - lp.z; const d = Math.hypot(vx, vz), jump = d > .4 && d > 14 * dt; if (jump || dt <= 0) { if (jump) { this.vel = 0; lift(this.legs); } vx = vz = 0; } else { this.vel += (d / dt - this.vel) * soft(12, dt); if (d > 1e-5) { this.ux = vx / d; this.uz = vz / d; } } const om = dt > 0 ? wrap(this.yaw - (jump ? this.yaw : lp.y ?? y0)) / dt : 0; lp.x = p.x; lp.z = p.z; lp.y = this.yaw;
    const G = this.loco; let S = 1, going = 0, low = 0;
    if (G) { const v = this.vel, tread = d < 1e-5 && this.moveSp === undefined && !this.path; if (tread) { /* 原地走（景在动、人不动） */ this.phase += dt / G.gw.T * lim(.75, 2.1, this.speed * (this.run ? 2.6 : 1) / G.gw.speed); this.mixR = this.pose === 'run' && G.r ? 1 : 0; } else { const q = pace(Math.max(.05, v), G.gw, G.gr, this.legs.leg); this.mixR = (this.mixR || 0) + (q.a - (this.mixR || 0)) * soft(9, dt); S = this._S = (this._S || q.S) + (q.S - (this._S || q.S)) * soft(12, dt); const nat = G.gw.speed * G.gw.T * (1 - this.mixR) + (G.gr ? G.gr.speed * G.gr.T * this.mixR : 0); this.phase += dt * v / (nat * S); going = this.mx.find((e) => e.a === this.act)?.w ?? 1; } this.phase %= 1; const e = this.mx.find((x) => x.a === this.act); if (e) { e.a.time = ((this.phase + G.gw.ph) % 1) * G.gw.T; if (e.r) e.r.time = ((this.phase + G.gr.ph) % 1) * G.gr.T; } low = G.gw.low * (1 - this.mixR) + (G.gr?.low || 0) * this.mixR; }
    else if (this.act) { const gs = this.gait[this.clip] || this.gait[this.pose]; if (gs) this.act.timeScale = lim(.75, this.pose === 'run' ? 1.7 : 2.1, (!this.path && this.moveSp || this.speed * (this.run ? 2.6 : 1)) / (gs * this.msc)); }
    for (const t of this.tw || []) { t.b.quaternion.copy(t.q); if (t.p) t.b.position.copy(t.p); } /* 先还原：动作里没有的轨不会重写骨骼，叠加的部分会逐帧累积 */ this.weigh(dt); this.mixer?.update(dt); for (const t of this.tw || []) { t.q.copy(t.b.quaternion); if (t.p) t.p.copy(t.b.position); }
    if (!world || !this.root) return this.cups(dt); const cam = world.camera?.position, near = film || !cam || (cam.x - p.x) ** 2 + (cam.z - p.z) ** 2 < 260;
    if (this.legs && near && !world.scroll && this.g.parent === world.scene && !this.fly && !this.mount && dt > 0) { this._ik = 1; const stand = !G && STILL.test(this.clip) && !this.clip.endsWith('_sit'); if (going > .02 || stand) { const L = this.legs, still = this.vel < .3 && !jump; L.idleT = stand && still && Math.abs(om) < .2 ? (L.idleT || 0) + dt : 0; if (going > .02 || L.idleT < 1.6 || L.busy || (this._lt = (this._lt || 0) + 1) % 4 === 0) { this.g.updateMatrixWorld(true); const f = this.vel > .1; L.busy = settle(L, { g: this.g, dt, S, v: this.vel, loco: going, ux: f ? this.ux : Math.sin(this.yaw), uz: f ? this.uz : Math.cos(this.yaw), world, low: low * going, stand, still, ground: Math.abs(world.heightAt(p.x, p.z) - p.y) < .3, onStep: (i, k) => world.app.footfall?.(this, i, k, world) }); } } else lift(this.legs); } else if (this._ik) { this._ik = 0; lift(this.legs); }
    if (near && this.robe && !FLAT.test(this.pose) && (G || this.robe.B.a > .004) && !SEAT.has(this.basePose)) { this.g.updateMatrixWorld(true); drape(this.robe, this.legs, this.yaw, dt); } if (near) this.alive(dt, world, om, film); if (this.grip) grips(this, dt); this.cups(dt);
  }
  /** 叠加层：呼吸、转弯时身子的倾侧、转头看人（胸颈头分着转，有限度） */
  alive(dt, world, om, film) {
    const B = this._bn ||= { spine: this.bone('spine'), chest: this.bone('chest'), neck: this.bone('neck') }, t = world.time + this.seed, v = this.vel, flat = FLAT.test(this.pose), mine = this.legs && !flat; this.puff = Math.max(0, (this.puff || 0) + dt * (v > 4 ? .2 : -.12)); if (this.puff > 1) this.puff = 1;
    if (mine && B.chest) { const r = 1.5 + this.puff * 3.2, s = Math.sin(this._br = (this._br || this.seed) + dt * r); turn(B.chest, _r.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), -s * (.008 + .022 * this.puff)); }
    if (mine && B.spine && !film) { const lean = lim(-.13, .13, -om * v * .012), acc = lim(-.09, .11, (v - (this._v1 ?? v)) / Math.max(dt, .001) * .009); this._v1 = v; this.lean = (this.lean || 0) + (lean - (this.lean || 0)) * soft(7, dt); this.lp = (this.lp || 0) + (acc - (this.lp || 0)) * soft(6, dt); if (Math.abs(this.lean) > .003) turn(B.spine, _r.set(Math.sin(this.yaw), 0, Math.cos(this.yaw)), this.lean); if (Math.abs(this.lp) > .003) turn(B.spine, _r.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw)), this.lp); }
    if (!this.head) return; const T = this.look || this.regard, can = T && !NOLOOK.test(this.pose); let a = 0, b = 0, on = 0;
    if (can) { a = wrap(Math.atan2(T.x - this.pos.x, T.z - this.pos.z) - this.yaw); if (Math.abs(a) < (this._lon ? 2.2 : 1.9)) { on = this.loco ? .7 : 1; const h = T.eye ?? (T.y === undefined ? null : T.y + 1.42), dd = Math.max(.7, Math.hypot(T.x - this.pos.x, T.z - this.pos.z)); b = h === null ? 0 : lim(-.5, .38, Math.atan2(h - this.pos.y - (this.eye || 1.5) * (SEAT.has(this.basePose) ? .62 : 1), dd)); a = lim(-1.12, 1.12, a); } else a = 0; } this._lon = on > 0;
    if (!on && mine && !film && !this.loco && !NOLOOK.test(this.pose) && this.pose === 'idle') { /* 没事时偶尔看看别处 */ const q = this._gl ||= { t: 1 + this.seed % 4, a: 0, b: 0 }; if ((q.t -= dt) < 0) { const away = !q.a; q.t = away ? 1 + Math.random() * 2 : 2.5 + Math.random() * 5; q.a = away ? (Math.random() - .5) * .9 : 0; q.b = away ? (Math.random() - .6) * .2 : 0; } if (q.a) { a = q.a; b = q.b; on = .8; } }
    this.lookK += (on - this.lookK) * soft(3.2, dt); if (on) { const s = lim(-dt * 4.5, dt * 4.5, (a - (this.lookA || 0)) * soft(7, dt)); this.lookA = (this.lookA || 0) + s; this.lookB = (this.lookB || 0) + (b - (this.lookB || 0)) * soft(5, dt); } if (this.lookK < .01) return; const A = this.lookA * this.lookK, P = -(this.lookB || 0) * this.lookK, big = Math.max(0, Math.abs(this.lookA) - .45) / .67;
    const cw = B.chest && mine ? .18 * big : 0, nw = B.neck ? .3 : 0; if (cw) turn(B.chest, _up, A * cw); if (nw) turn(B.neck, _up, A * nw); turn(this.head, _up, A * (1 - cw - nw)); if (Math.abs(P) > .01) { const y = this.yaw + A; _r.set(Math.cos(y), 0, -Math.sin(y)); turn(this.head, _r, P * .7); if (B.neck) turn(B.neck, _r, P * .3); }
  }
  // 手里的酒杯：喝酒、敬酒由动作端平，其余动作里由这里扶正，说话比画时不会把酒倒扣
  cups(dt) { this.hr ??= this.bone('hand_R'); if (this.hr) for (const c of this.hr.children) if (c.userData.level) { const tilt = /^(drink|toast|sleep|lie|throw|fall)/.test(this.pose); if (tilt) _q.fromArray(c.userData.level); else _q.copy(this.hr.getWorldQuaternion(_p)).invert().multiply(this.g.getWorldQuaternion(_pi)); c.quaternion.slerp(_q, Math.min(1, dt * 12)); } }
}
/** 让骨头绕世界里的一根轴转 */
const turn = (b, axis, a) => { _q.setFromAxisAngle(axis, a); b.parent.getWorldQuaternion(_p); _pi.copy(_p).invert(); b.quaternion.premultiply(_pi.multiply(_q).multiply(_p)); };
// 没做坐姿版的手上动作：上身用原动作，腰以下用坐姿
const UPPER = new Set(['dust', 'hug', 'push', 'knock', 'shiver', 'sad', 'dance']), LOWER = /^(root|hips|thigh|shin|foot|toe|skirt)/;
const onSeat = (c, sit) => new THREE.AnimationClip(c.name + '_sit', c.duration, [...c.tracks.filter((t) => !LOWER.test(t.name) && t.name !== 'lids.position'), ...sit.tracks.filter((t) => t.name === 'lids.position'), ...sit.tracks.filter((t) => LOWER.test(t.name)).map((t) => new t.constructor(t.name, [0], t.values.slice(0, t.getValueSize())))]);
const SEAT = new Set(['sit', 'drink', 'write', 'play', 'drink_sit', 'kneel', 'fish', 'warm']); // 坐着时说话、点头、递东西都自动选 _sit 变体，不会站起来

const _up = new THREE.Vector3(0, 1, 0), _q = new THREE.Quaternion(), _p = new THREE.Quaternion(), _pi = new THREE.Quaternion(), _v = new THREE.Vector3(), _r = new THREE.Vector3();
