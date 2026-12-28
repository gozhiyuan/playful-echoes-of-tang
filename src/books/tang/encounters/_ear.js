// 听：每一声都从它响的地方推出一圈水纹，走到你跟前才听得见。站着不动，纹路就清楚；走动、撑船的时候，自己的声音会盖住别的。
// 谁都能用：ears(w, game, { cx, cz, w, d 水纹铺多大一块；seg 网格；modes 哪些玩法里耳朵长在主角身上 })。
// emit(名, {at:{x,z}, vol, rate, far, color, w}) 发一声；source({id, at, every, cond, make}) 登记一个会一直响的东西。
import { THREE, rawMat, clamp, lerp, Snd } from '../modes/_fx.js';
const N = 10, SPEED = 21;
const FRAG = `uniform vec4 uW[${N}],uC[${N}];uniform float uStill;
void main(){vec3 o=vec3(0.);float n=texture2D(uNoise,vWP.xz*.06).r-.5,n1=texture2D(uNoise,vWP.xz*.31+uTime*.01).r;
 for(int i=0;i<${N};i++){vec4 w=uW[i],c=uC[i];if(w.w<=0.)continue;float d=length(vWP.xz-w.xy)+n*1.3;float e=w.z-d;float q=c.w;
  float a=smoothstep(q,q*.15,abs(e))*(.35+1.1*n1)+smoothstep(q*.7,0.,abs(e-q*2.6))*.45*n1+smoothstep(q*.5,0.,abs(e-q*4.6))*.22*n1+smoothstep(q*9.,0.,e)*step(0.,e)*.07;
  o+=c.rgb*a*w.w;}
 gl_FragColor=vec4(o,1.);}`;
export function ears(w, game, { cx = 0, cz = -22, w: gw = 170, d: gd = 160, seg = [120, 112], modes = [] } = {}) {
  const g = new THREE.PlaneGeometry(gw, gd, ...seg).rotateX(-Math.PI / 2).translate(cx, 0, cz), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, Math.max(0, w.hf(p.getX(i), p.getZ(i))) + .14);
  const u = { uW: { value: Array.from({ length: N }, () => new THREE.Vector4()) }, uC: { value: Array.from({ length: N }, () => new THREE.Vector4(1, 1, 1, .3)) }, uStill: { value: 0 } };
  const m = new THREE.Mesh(g, rawMat({ transparent: true, additive: true, uniforms: u, vert: 'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: FRAG, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 })); m.frustumCulled = false; m.renderOrder = 12; m.name = 'waves'; w.add(m);
  const waves = [], src = [], snd = new Snd({ game, audio: game.audio }), E = { snd, still: 0, on: true, heard: 0 }; let calm = 0, lx = 0, lz = 0;
  const ear = () => modes.includes(game.modeOn) || w.cam.mode === 'follow' ? game.pl?.pos || w.camera.position : w.cam.mode === 'shot' && E.at ? E.at : game.pl?.pos || w.camera.position;
  /** 带方向、远近的一声：左右按镜头算，远了发闷 */
  const play = async (id, at, vol, rate, far) => {
    const A = game.audio, c = A.ctx; if (!c || !A.gS || game.paused) return; const e = ear(), dx = at.x - e.x, dz = at.z - e.z, d = Math.hypot(dx, dz), near = clamp(0, 1, 1 - d / far); if (near <= .01) return; const f = new THREE.Vector3(); w.camera.getWorldDirection(f); const l = Math.hypot(f.x, f.z) || 1, pan = d < .5 ? 0 : clamp(-1, 1, (dx * -f.z + dz * f.x) / l / d) * clamp(0, 1, d / 4) * .85;
    const out = c.createGain(), lp = c.createBiquadFilter(), pn = c.createStereoPanner?.() || c.createGain(); lp.type = 'lowpass'; lp.frequency.value = 450 + 9000 * near * near; out.gain.value = vol * near ** 1.35 * (.55 + .45 * E.still); if (pn.pan) pn.pan.value = pan; out.connect(lp); lp.connect(pn); pn.connect(A.gS); setTimeout(() => { try { pn.disconnect(); } catch { } }, 14000);
    if (typeof id === 'function') return id(snd, out, c); const x = A.v2?.has(id), b = await A.load(x ? x.files[Math.random() * x.files.length | 0] : A.url('sfx', id)); if (!b) return; const s = c.createBufferSource(); s.buffer = b; s.playbackRate.value = rate * (.98 + Math.random() * .04); s.connect(out); s.start();
  };
  E.emit = (id, { at, vol = .8, rate = 1, far = 40, color = '#c9d6e2', w: q = .34, k = 1, reach = far } = {}) => { const c = new THREE.Color(color); waves.push({ x: at.x, z: at.z, r: .2, k, q, c, reach, id, vol, rate, far, at: { x: at.x, z: at.z }, done: !id }); if (waves.length > N) waves.shift(); E.heard++; };
  E.source = (o) => { src.push({ t: Math.random() * o.every * .6, ...o }); return o; };
  E.off = (id) => { for (const s of src) if (s.id === id) s.dead = true; };
  E.clear = () => { waves.length = 0; };
  w.onUpdate((t, dt) => {
    dt = Math.min(dt, .1); const P = game.pl?.pos, busy = game.runner.busy && !game.modeOn; if (P) { const v = Math.hypot(P.x - lx, P.z - lz) / Math.max(dt, .001); lx = P.x; lz = P.z; const mv = E.speed != null ? E.speed : v; calm = mv < .35 ? Math.min(1.4, calm + dt) : Math.max(0, calm - dt * 3); } E.still += ((busy ? .8 : clamp(0, 1, calm / 1.1)) - E.still) * Math.min(1, dt * 4);
    if (E.on && !game.paused && w.era === w.eras[0]) for (const s of src) { if (s.dead || (s.cond && !game.has(s.cond))) continue; if ((s.t -= dt) > 0) continue; const every = typeof s.every === 'function' ? s.every() : s.every; s.t = every * (s.steady ? 1 : .85 + Math.random() * .3); s.n = (s.n || 0) + 1; s.make(E, s); }
    const e = ear(); for (const q of waves) { q.r += dt * SPEED * (q.sp || 1); if (!q.done && q.r >= Math.hypot(q.x - e.x, q.z - e.z)) { q.done = true; play(q.id, q.at, q.vol, q.rate, q.far); E.hit?.(q); } } while (waves.length && waves[0].r > waves[0].reach * 1.25 && waves[0].done) waves.shift();
    for (let i = 0; i < N; i++) { const q = waves[i], W = u.uW.value[i], C = u.uC.value[i]; if (!q) { W.w = 0; continue; } const f = clamp(0, 1, 1 - q.r / (q.reach * 1.2)); W.set(q.x, q.z, q.r, q.k * f ** 1.3 * lerp(.3, 1.45, E.still)); C.set(q.c.r, q.c.g, q.c.b, q.q * (1 + q.r * .03)); }
  });
  /** 打呼噜：吸气一声锯，呼气一声哨 */
  E.snore = (hz = 62, v = .5) => (s, out, c) => { const t = c.currentTime, o = c.createOscillator(), a = c.createGain(), f = c.createBiquadFilter(), am = c.createOscillator(), ag = c.createGain(); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz, t); o.frequency.linearRampToValueAtTime(hz * .8, t + .9); am.frequency.value = 24; ag.gain.value = .5; am.connect(ag); const mod = c.createGain(); mod.gain.value = .5; ag.connect(mod.gain); f.type = 'lowpass'; f.frequency.value = 520; a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .35); a.gain.linearRampToValueAtTime(.0001, t + 1); o.connect(mod); mod.connect(f); f.connect(a); a.connect(out); o.start(t); am.start(t); o.stop(t + 1.05); am.stop(t + 1.05); const n = c.createBufferSource(), nf = c.createBiquadFilter(), na = c.createGain(); n.buffer = s.noise(); n.loop = true; nf.type = 'bandpass'; nf.frequency.value = 640; nf.Q.value = 1.4; na.gain.setValueAtTime(.0001, t + 1.25); na.gain.linearRampToValueAtTime(v * .5, t + 1.6); na.gain.linearRampToValueAtTime(.0001, t + 2.4); n.connect(nf); nf.connect(na); na.connect(out); n.start(t + 1.2); n.stop(t + 2.5); };
  return E;
}
