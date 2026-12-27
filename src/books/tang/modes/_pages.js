// 残页：地上一张会发亮的碎纸，走近就到手。引擎每帧（自由行走时）调一次 tick(game,dt)。
import { pagesOf, pageCount } from '../pages.js';
import { THREE, rawMat } from './_fx.js';
let cur = null; const tmp = new THREE.Vector3();
const FRAG = `uniform float uP,uK;void main(){vec2 p=(vUv-.5)*2.;float t=uTime+uP;float a,c;vec3 col;float n=texture2D(uNoise,vUv*.7+uP).r;
 vec2 q=p*vec2(1.25,1.);float e=max(abs(q.x),abs(q.y)*1.02)+(n-.5)*.34;float pg=smoothstep(.62,.58,e);float ln=step(.62,fract((q.x+.5)*4.2))*step(abs(q.y),.42)*step(.42,texture2D(uNoise,vec2(floor((q.x+.5)*4.2)*.17+uP,vUv.y*2.2)).r);
 col=mix(vec3(1.,.95,.80),vec3(.30,.24,.20),ln*.75);float edge=smoothstep(.50,.60,e);col=mix(col,vec3(.72,.50,.24),edge*.8);
 float r=length(p);float gl=exp(-r*r*3.2)*(.34+.16*sin(t*2.6));float s=max(0.,1.-abs(p.x-p.y*.0-(fract(t*.32)*5.-2.2)))*pg;col+=vec3(1.,.86,.5)*s*.45;a=max(pg,gl);col=mix(vec3(1.,.80,.38),col,pg);gl_FragColor=vec4(col,a*uK);}`;
const BEAM = `uniform float uP,uK;void main(){float x=abs(vUv.x-.5)*2.;float a=exp(-x*x*9.)*smoothstep(1.,.0,vUv.y)*smoothstep(0.,.06,vUv.y)*(.30+.10*sin(uTime*2.+uP));gl_FragColor=vec4(1.,.84,.46,a*uK);}`;
const V = 'void main(){vUv=uv;vec4 p=modelMatrix*vec4(position,1.);vWP=p.xyz;vec4 mv=viewMatrix*p;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}';
/** 命名点＋偏移 → 最近的能站人的地方 */
export function resolve(w, p) { const q = w.points[p.at]; if (!q) return null; for (let k = 0; k < 60; k++) { const a = k * 2.4, d = k ? .35 + k * .1 : 0, x = q.x + p.off[0] + Math.cos(a) * d, z = q.z + p.off[1] + Math.sin(a) * d; if (!w.blocked(x, z, .55)) { if (w.route(q.x, q.z, x, z)) { const h = w.heightAt(x, z), y0 = w.heightAt(q.x, q.z); if (Math.abs(h - y0) < 2.2) return { x, z, y: h }; } } } return null; }
function build(g) {
  const w = g.world, ch = g.chapter, sc = ch.scene, va = ch.variant; const L = [], root = new THREE.Group(); root.name = 'pages'; for (const p of pagesOf(sc, va)) { if (g.state.flags[p.flag]) continue; const at = resolve(w, p); if (!at) { console.warn('page', p.flag, 'no place'); continue; } const mk = (geo, frag) => { const m = new THREE.Mesh(geo, rawMat({ transparent: true, side: THREE.DoubleSide, uniforms: { uP: { value: p.n * 1.7 }, uK: { value: 1 } }, vert: V, frag })); m.renderOrder = 8; root.add(m); return m; }; const a = mk(new THREE.PlaneGeometry(.95, .95), FRAG), b = mk(new THREE.PlaneGeometry(.7, 2.6).translate(0, 1.3, 0), BEAM); a.position.set(at.x, at.y + .62, at.z); b.position.set(at.x, at.y, at.z); L.push({ ...p, ...at, a, b, t: 0 }); } w.add(root); return { w, root, L, sc, v: va };
}
function take(g, p) { g.state.flags[p.flag] = true; p.t = .001; const s = pageCount(cur.sc, g.state.flags, cur.v); g.audio.sfx('page', .9, 1.1); g.audio.sfx('card_chain', .45, 1.2); g.pl.once?.('pickup', { sec: .9 }); w1(g, p); g.giveCodex(p.codex); g.ui.toast?.(s.got >= s.all ? `残页　${s.got}/${s.all}　这里的都齐了` : `残页　${s.got}/${s.all}`); if (s.got >= s.all) g.audio.sfx('success', .5); g.save?.(); g.emit?.(); }
const w1 = (g, p) => { const w = g.world; w.points._pg = { x: p.x, y: p.y + .6, z: p.z, yaw: 0 }; try { g.stage.fx(['gold', '_pg', 1.2]); } catch { } delete w.points._pg; };
export function tick(g, dt) {
  const w = g.world; if (!w || !g.pl) return; if (!cur || cur.w !== w || cur.fl !== g.state.flags || cur.ch !== g.chapter) { cur?.root.removeFromParent(); cur = build(g); cur.fl = g.state.flags; cur.ch = g.chapter; } if (!cur.L.length) return; const c = w.camera.position, p = g.pl.pos;
  for (const x of [...cur.L]) { if (x.t) { x.t += dt * 1.7; const k = Math.min(1, x.t); x.a.position.lerp(tmp.set(p.x, p.y + 1.3, p.z), k * .3); x.a.scale.setScalar(1 - k * .8); x.b.material.uniforms.uK.value = 1 - k; if (k >= 1) { x.a.removeFromParent(); x.b.removeFromParent(); cur.L.splice(cur.L.indexOf(x), 1); } continue; } const d = Math.hypot(x.x - p.x, x.z - p.z); x.a.visible = x.b.visible = d < 60; if (!x.a.visible) continue; const y = Math.atan2(c.x - x.x, c.z - x.z); x.a.rotation.set(0, y + Math.sin(w.time * .9 + x.n) * .35, Math.sin(w.time * 1.3 + x.n) * .14); x.b.rotation.y = y; x.a.position.y = x.y + .62 + Math.sin(w.time * 1.7 + x.n) * .07; if (d < 1.15 && Math.abs(p.y - x.y) < 1.8) take(g, x); }
}
