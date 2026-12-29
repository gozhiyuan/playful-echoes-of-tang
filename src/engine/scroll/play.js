// 长卷玩法层：装卷、取景、揭、插画特写、留/记/路/时辰，和景物道具。game.js 在 world.scroll 为真时转到这里。
import * as ink from '../ink.js';
import * as THREE from 'three';
import { ScrollWorld } from './world.js';
import { ScrollView } from './render.js';
import { tex, untex, white } from './tex.js';
import { NOISE } from './glsl.js';
import { ScrollSound } from './sound.js';
const wait = (ms) => new Promise((r) => setTimeout(r, ms)), clamp = (a, b, x) => Math.max(a, Math.min(b, x));
const LOW = ['sit', 'drink', 'write', 'play', 'kneel', 'crouch', 'read_sit', 'lie', 'sleep', 'doze', 'sew', 'sit_grab', 'sit_sad'];
export async function load(g, ch, stale) {
  const def = (await g.book.scrolls[ch.scroll]()).default; if (stale()) return null; const w = new ScrollWorld(g); g.view ||= new ScrollView(g.renderer); w.variant = ch.variant; w.camera.aspect = g.w / g.h; await w.build(ch.eras ? { ...def, eras: ch.eras } : def); w.setTime(g.state.env.time, true); w.w0 = g.state.env.paint ? 1 : 0; w.amb = def.amb; if (def.sound) { g.audio.v2 ||= new ScrollSound(g); g.audio.v2.def = def; g.audio.music(g.state.env.music); } else if (g.audio.v2) leave(g); const e = g.state.env.era; if (e && w.eras.includes(e)) { await w._rest; w.era = e; } await ch.setup?.(w, g); w.onEra = (x) => { g.state.env.era = x; g.pl && (g.near = null, g.ui.interact(null)); g.ui.eraTag?.(def.eraNames?.[x] || String(x), x); }; return w;
}
/** 几种景别的画面高（米） */
const VH = { close: 1.15, near: 1.9, hands: 1.5, mid: 3.1, side: 3.1, over: 3.4, ink: 1.6, low: 5, wide: 7.6, full: 9 };
const talkOff = (g) => g.world.port ? .17 : .08; // 对白框占了下面，人往上让
export function camTo(g, id, how = 'mid') {
  const w = g.world; if (id === 'free') { g.camManual = false; w.follow(); return; } const S = w.def.shots?.[id + ' ' + how] || w.def.shots?.[id]; if (S && !g.actor(id)) { w.frame(S[0], S[1], S[2] * (w.port ? S[3] || 1 : 1), S[4] || 1.6); if (w.cam.wantCut) { w.cut(); w.cam.wantCut = 0; } return; }
  const a = g.actor(id), q = a ? null : w.points[id] || (id.includes('~') ? null : g.stage.at(id)); if (!a && id.includes('~')) return camPair(g, id, how); if (!a && !q) { console.warn('cam?', id); return; }
  const vh = VH[how] || 3, x = a ? a.pos.x : q.x, y0 = a ? a.pos.y : q.y ?? w.heightAt(q.x), hy = y0 + (a ? (a.model === 'cat' ? .28 : LOW.includes(a.basePose) ? .8 : 1.35) : q.fy ?? 1); const y = how === 'wide' || how === 'low' ? y0 + vh * .34 + (how === 'low' ? 1 : 0) : hy - vh * talkOff(g) + (how === 'mid' ? -.25 : 0); w.frame(x + (a && how !== 'wide' ? a.dir * vh * .1 : 0), y, vh, how === 'wide' ? 1.5 : 2.6); if (w.cam.wantCut || Math.abs(x - w.cam.x) > 9) { w.cut(); w.cam.wantCut = 0; }
}
export function twoShot(g, a, b) { const w = g.world, d = Math.abs(a.pos.x - b.pos.x); if (d > 6) return camTo(g, a.id, 'mid'); const low = (o) => LOW.includes(o.basePose) ? .85 : 1.35, asp = w.camera.aspect, vh = Math.max(3.1, (d + 1.7) / asp), y = a.pos.y + (low(a) + low(b)) / 2 - vh * talkOff(g); w.frame((a.pos.x + b.pos.x) / 2 + (a.pos.x - b.pos.x) * .08, y, Math.min(vh, 6.4), 2.2); }
export function camPair(g, id, how = 'hands') { const m = id.match(/^(.+)~([^:]+)/), A = g.actor(m[1]), q = g.stage.at(id); if (!q) return; const B = g.actor(m[2]); if (A && B && !['hands', 'close'].includes(how)) return twoShot(g, A, B); const vh = VH[how] || 1.6; g.world.frame(q.x, q.y + (LOW.includes(A?.basePose) ? .75 : 1.15), Math.max(vh, .9 / g.world.camera.aspect), 2.6); }
/** 入神：取景框在画上移动 */
export function gaze(g, dt) {
  const w = g.world, c = w.cam; let best = null, bd = 1, near = null, nd = 1e9; for (const z of g.chapter.gazes || []) { if (g.state.images.includes(z.image) || !g.has(z.if) || (z.era != null && z.era !== w.era)) continue; const q = w.points[z.at]; if (!q || Math.abs(q.x - g.pl.pos.x) > (z.range || 9)) continue; const y = (q.y ?? w.heightAt(q.x)) + (z.y || 0), dx = q.x - w.camera.position.x, dy = y - w.camera.position.y, d = Math.hypot(dx, dy); if (d < nd) { nd = d; near = [dx, dy]; } const k = d / (z.r || .75); if (k < bd) { bd = k; best = z; if (!g._gdrag) { c.gx += dx * dt * .9; c.gy += dy * dt * .9; } } }
  if (best) { g._gt = best; g._gk = Math.min(1, g._gk + dt / 1.2); } else { g._gk = Math.max(0, g._gk - dt * 1.4); if (!g._gk) g._gt = null; } c.gvh = 3.6 - g._gk * .9; g.ui.gazeDir(best || !near ? null : Math.atan2(near[0], near[1])); g.ui.gazeProgress(g._gk, g._gt && g._gk > .15 ? g.book.cards[g._gt.image]?.name : ''); return g._gk >= 1 ? g._gt : null;
}
// ---------- 插画特写：一张带深度的大图铺满，慢慢推，或跟着陀螺/指针微移 ----------
const CG_F = `uniform sampler2D uT,uD;uniform float uK,uAsp,uArt,uZ,uDK,uTime,uWash;uniform vec2 uF,uP;varying vec2 v;${NOISE}
vec2 fit(vec2 p){vec2 s=uAsp>uArt?vec2(1.,uArt/uAsp):vec2(uAsp/uArt,1.);s/=uZ;vec2 o=clamp(uF,s*.5,1.-s*.5);return o+(p-.5)*s;}
void main(){vec2 u=fit(v);float d=texture2D(uD,u).r;vec2 q=u+(d-.45)*uP*uDK;q=clamp(q,.001,.999);d=texture2D(uD,q).r;q=clamp(u+(d-.45)*uP*uDK,.001,.999);vec3 c=texture2D(uT,q).rgb;float w=vn(gl_FragCoord.xy*vec2(.9,.16))*.5+vn(gl_FragCoord.xy*vec2(.16,.9))*.5;c*=1.+(w-.5)*.05;vec2 e=v-.5;c*=1.-dot(e,e)*.3;float n=fbm(vec2(v.x*uAsp,v.y)*4.);float a=smoothstep(n-.16,n+.16,uK*1.32-.16);gl_FragColor=vec4(c,a);}`;
export class CG {
  constructor(view) { this.view = view; this.u = { uT: { value: white() }, uD: { value: white() }, uK: { value: 0 }, uAsp: { value: 1 }, uArt: { value: 1.6 }, uZ: { value: 1.05 }, uDK: { value: 0 }, uTime: { value: 0 }, uWash: { value: 1 }, uF: { value: new THREE.Vector2(.5, .5) }, uP: { value: new THREE.Vector2() } }; this.sc = new THREE.Scene(); this.sc.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: CG_F }))); this.to = 0; this.t = 0; this.ms = 9000; this.how = 'push'; }
  async show(path, how = 'push', ms = 9000, focus = [.5, .5], fromBlack) { const [t, d] = await Promise.all([tex(path + '.webp'), tex(path + '.d.webp')]); if (!t) return; if (this.path && this.path !== path) { this.u.uK.value = 0; untex(this.path + '.webp'); untex(this.path + '.d.webp'); } this.path = path; const u = this.u; u.uT.value = t; u.uD.value = d || white(); u.uDK.value = d ? 1 : 0; u.uArt.value = t.userData.w / t.userData.h; this.f = focus; this.how = how; this.ms = ms; this.t = 0; this.to = 1; }
  hide() { this.to = 0; }
  get on() { return this.u.uK.value > .002; }
  update(dt) { const u = this.u; u.uK.value = clamp(0, 1, u.uK.value + (this.to > u.uK.value ? dt / 1.1 : -dt / .9) * (this.to === u.uK.value ? 0 : 1)); if (!this.on) return; this.t += dt * 1000; const k = 1 - Math.exp(-this.t / this.ms * 1.7), s = Math.sin(this.t / 5200); const H = { push: [1.03 + k * .16, 0], pull: [1.2 - k * .16, 0], pan: [1.14, (k - .5) * .16], panl: [1.14, (.5 - k) * .16], still: [1.03 + k * .03, 0] }[this.how] || [1.05, 0]; u.uZ.value = H[0]; u.uF.value.set(this.f[0] + H[1], 1 - this.f[1]); u.uP.value.set(.010 * s + (H[1] || 0) * .12, .004 * Math.cos(this.t / 6100) + (this.how === 'push' ? (k - .5) * .01 : 0)); }
  draw(r, asp) { this.u.uAsp.value = asp; const ac = r.autoClear; r.autoClear = false; r.setRenderTarget(null); r.render(this.sc, this.view.cam); r.autoClear = ac; }
}
/** 三维章节也用长卷定义里的 sound()；没有就退回 V1 的声音 */
export function sound(g, def) { if (def?.sound) { g.audio.v2 ||= new ScrollSound(g); g.audio.v2.def = def; g.audio.music(g.state.env.music); } else if (g.audio.v2) leave(g); }
export function leave(g) { g.audio.v2?.stop(); g.audio.v2 = null; }
export function render(g, dt = .016) { g.audio.v2?.update(dt); const w = g.world, v = g.view ||= new ScrollView(g.renderer), f = g.post.u.uFade.value; v.u.uFade.value = 1 - f.w; if (f.w > 0) v.u.uPaper.value.setRGB(f.x, f.y, f.z); else v.u.uPaper.value.setRGB(.915, .875, .79); g.cg?.update(Math.min(.05, dt)); const full = g.cg?.u.uK.value >= .999 && g.cg.to; if (w.run) w.run.update(Math.min(.05, dt)); if (!full) v.render(w.run || w, { samples: Math.min(4, g.q.samples || 0) }); if (g.cg?.on) { g.cg.u.uK.value *= 1; g.cg.draw(g.renderer, g.w / g.h); } }
// ---------- 新增剧情命令 ----------
const memoOf = (g, id) => g.book.memos?.[id], roadOf = (g, id) => g.book.roads?.[id];
export const cmds = {
  async era(g, a) { const e = +a[0]; if (!g.world.v2) return; g.audio.sfx(e === g.world.eras[0] ? 'peel_back' : 'peel'); if (g.fast) { await g.world.lift(e, 0); return; } g.stage.quiet(); await g.world.lift(e, +(a[1] || 1700)); await g.sync(); },
  peel(g, a) { g.state.flags._peel = a[0] !== 'off'; g.ui.peelBtn?.(a[0] !== 'off', g.world.def?.eraNames); },
  async cg(g, a) { if (!g.world.v2) return; if (a[0] === 'none') { g.cg?.hide(); if (!g.fast) await wait(500); return; } if (g.fast) return; g.cg ||= new CG(g.view ||= new ScrollView(g.renderer)); const d = g.world.def.cg?.[a[0]] || {}; await g.cg.show('art/' + (d.art || 'cg/' + a[0]), a[1] || d.how || 'push', +(a[2] || 9000), g.world.port ? d.focusP || d.focus : d.focus); g.markMeta?.('cgs', a[0]); g.state.log.push({ t: 'illus', id: 'cg:' + a[0] }); },
  panel(g, a) { if (!g.world.scroll) return g.world.panel?.(a[0]); const p = g.world.def.panels.find((p) => p.id === a[0]); if (p) { g.pl.pos.x = a[1] === 'end' ? p.x[1] - 1.5 : p.x[0] + 1.5; g.pl.pos.y = g.world.heightAt(g.pl.pos.x); g.world.cam.snap = 1; g.catNear(); } },
  memo(g, a) { const id = a[a.length - 1], m = memoOf(g, id), s = g.state; s.memos ||= []; if (s.memos.includes(id)) return; s.memos.push(id); if (!m) { console.warn('memo?', id); return; } g.audio.sfx('paint', .4); const who = g.book.cast[m.who || a[0]]?.name || a[0]; g.ui.memo?.(who, m) ?? g.ui.toast(who + '会记得。'); },
  road(g, a) { const s = g.state; s.roads ||= []; if (!s.roads.includes(a[0])) s.roads.push(a[0]); if (!roadOf(g, a[0])) console.warn('road?', a[0]); (g.meta.roads ||= []).includes(a[0]) || (g.meta.roads.push(a[0]), g.saveMeta()); },
  lead(g, a) { ink.lead(g, a[0]); }, // 外传的引子，见 engine/ink.js
  know(g, a) { (g.meta.knows ||= []).includes(a[0]) || (g.meta.knows.push(a[0]), g.saveMeta()); },
  hour(g, a) { const s = g.state; const more = g.settings.way === 'wander' ? 2 : 0; if (a[0] === 'set') s.hour = +a[1] + more; else s.hour = Math.max(0, (s.hour ?? 0) - +(a[0] || 1)); g.ui.hours?.(s.hour, g.chapter.hours + more); },
  async compose(g, a) { const { runCompose } = await import('./verse.js'); await runCompose(g, a[0]); },
  async ask(g, a) { const { runAsk } = await import('./verse.js'); await runAsk(g, a[0]); }
};
export const get = (g, k) => { const s = g.state, i = k.indexOf('.'), a = i < 0 ? k : k.slice(0, i), b = i < 0 ? '' : k.slice(i + 1); if (a === 'memo') return (s.memos || []).includes(b); if (a === 'road') return (s.roads || []).includes(b); if (a === 'flag' && !s._x && /^x_\w+_done$/.test(b)) return s.flags[b] || g.meta.xf?.[b] || false; /* 上一局去过的外传，这一局的人也认得 */ if (a === 'knows') return (g.meta.knows || []).includes(b); if (k === 'again') return s._x ? !!s._again : (g.meta.runs || 0) > 0 || (g.meta.played || []).includes(s.chapter); if (k === 'hour') return s.hour ?? 0; if (k === 'way') return g.settings.way || 'poet'; if (k === 'flag.era' || k === 'era') return g.world?.era; };
// ---------- 道具：画出来的物件 ----------
export function prop(g, st, a, amp) {
  const w = g.world, id = a[0], how = a[1]; let p = st.props.get(id); if (how === 'off') { if (p) { p.p.on = false; p.p.o.if = '0'; setTimeout(() => p.p.kill(), 1400); st.props.delete(id); } return; } const q = st.at(a[2]); if (!q) return; const kv = (k) => a.find((x) => x.startsWith(k + '='))?.slice(k.length + 1), model = kv('model') || p?.model || id, D = w.def.items?.[model] || {};
  const place = () => { if (q.hand) { p.hand = q; } else { p.hand = null; p.o.position.set(q.x, q.y, q.z || 0); } };
  if (!p) { const P = w.prop('_' + id, { art: D.art || 'item/' + model, x: q.x ?? 0, z: q.z ?? .2, y: q.y ?? 0, h: (D.h || .4) * +(kv('scale') || 1), order: q.hand ? 14.5 : undefined, sway: D.sway || 0 }); P.u.uAlpha.value = 0; P.on = true; p = { id, model, p: P, o: P.g, tick: null }; st.props.set(id, p); p.tick = () => { if (p.hand) { const b = p.hand.actor, d = b.m?.poses[b.cur] || { h: 1.7, w: .8 }; p.o.position.set(b.pos.x + b.dir * d.w * .32, b.pos.y + d.h * .52, b.pos.z + .05); } if (p.sink) p.o.position.y -= .0004; }; g.ticks.add(p.tick); if (how !== 'to') { place(); return; } }
  if (how !== 'to') { place(); return; } const ms = +(a.find((x, i) => i > 2 && /^\d+$/.test(x)) || 700), arc = +(kv('arc') || .35); const from = p.o.position.clone(); p.hand = null; const run = st.tween(g.fast ? 1 : ms, (k) => { let tx = q.x, ty = q.y, tz = q.z || 0; if (q.hand) { const b = q.actor, d = b.m?.poses[b.cur] || { h: 1.7, w: .8 }; tx = b.pos.x + b.dir * d.w * .32; ty = b.pos.y + d.h * .52; tz = b.pos.z + .05; } const e = k * k * (3 - 2 * k); p.o.position.set(from.x + (tx - from.x) * e, from.y + (ty - from.y) * e + Math.sin(k * Math.PI) * arc, from.z + (tz - from.z) * e); }).then(place); if (!amp) return run;
}
