// 玩法「侧光」：墙刷白过两回，正面照，什么也没有。灯贴着墙放，坑里就有影子。
// 左右走灯；按住，灯贴墙。贴着墙慢慢过，看得见的就停一停。墙上还有别的印子：钉子眼、量个子的、裂缝。
import { THREE, Layer, rawMat, clamp, lerp } from '../_kit.js';
import { WALL } from './scene.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z), X0 = -8.6, X1 = -3.6, Y = WALL.y, N = 12;
const FR = `uniform vec4 uS[${N}];uniform float uF[${N}];uniform vec3 uL;uniform float uK;
void main(){vec2 p=vWP.xy;float n=texture2D(uNoise,p*.8).r-.5,n2=texture2D(uNoise,p*vec2(3.,4.)).r-.5;vec2 to=uL.xy-p;float d=length(to);float near=1.-uL.z;
 float gl=exp(-d*d*mix(.35,1.5,near));vec3 wall=vec3(.90,.88,.83)+n*.07;float rake=n2*.35*near*smoothstep(1.6,.2,d);float g=0.,seen=0.;
 for(int i=0;i<${N};i++){vec4 s=uS[i];if(s.w<=0.)continue;float w=abs(s.w);vec2 q=p-s.xy;float a=s.z;q=vec2(q.x*cos(a)+q.y*sin(a),-q.x*sin(a)+q.y*cos(a));float e=max(abs(q.y)-w*.5,0.);float x=q.x+n2*.006;float r=.017;
  float dir=sign(to.x);float sh=smoothstep(r,0.,length(vec2(x-dir*r*.5,e)))-smoothstep(r,0.,length(vec2(x+dir*r*.7,e)));float vis=near*smoothstep(1.05,.25,abs(to.x))*smoothstep(1.2,.2,abs(to.y));g+=sh*vis;seen+=smoothstep(r*.8,0.,length(vec2(x,e)))*uF[i];}
 vec3 c=wall*mix(vec3(.30,.33,.40),vec3(1.15,.92,.66),gl*(.75+.35*uK));c*=1.-clamp(g,-.45,.9)*.85;c*=1.-rake*gl;c=mix(c,vec3(.33,.24,.18),clamp(seen,0.,1.)*.8);gl_FragColor=vec4(c,1.);}`;
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), f = g.state.flags, act = (id) => w.actors.get(id), gao = act('gaolao'); player.lock(true); player.actor.g.visible = false; // 人站在墙前头会把墙挡住
  // [x, y, 斜, 长, 名]；真的几道长短是当年划的
  const real = w.wall.list().map((m) => ({ x: WALL.x + m.x, y: Y + .17 - m.l / 2, a: m.tilt, l: m.l, k: 'm' + m.who })), junk = [{ x: -8.05, y: Y - .32, a: 1.57, l: .1, k: 'kid' }, { x: -8.05, y: Y - .2, a: 1.57, l: .1, k: 'kid' }, { x: -8.03, y: Y - .11, a: 1.57, l: .1, k: 'kid' }, { x: -7.05, y: Y + .3, a: 0, l: .012, k: 'nail' }, { x: -6.5, y: Y - .1, a: .7, l: .5, k: 'crack' }, { x: -4.15, y: Y + .24, a: 0, l: .012, k: 'nail' }], all = [...real, ...junk].slice(0, N);
  const u = { uS: { value: Array.from({ length: N }, (_, i) => { const m = all[i]; return m ? new THREE.Vector4(m.x, m.y, m.a, m.l) : new THREE.Vector4(); }) }, uF: { value: new Array(N).fill(0) }, uL: { value: V(-7.4, Y + .1, 1) }, uK: { value: 0 } };
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.5, 2.5), rawMat({ uniforms: u, vert: 'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: FR })); m.position.set(-6.15, 1.6, WALL.z + .004); w.add(m);
  const lamp = new THREE.Group(); lamp.add(w.N.mesh([w.N.cyl(.075, .045, .045, { color: '#6c5a48', pos: [0, -.05, 0] }, 12), w.N.cyl(.012, .012, .16, { color: '#5a4030', pos: [.09, -.05, .06], rot: [1.2, 0, .6] }, 6)], w.N.sharedMat(), { cast: false }), w.N.mesh([w.N.ball(.03, { color: '#ffe0a0', scale: [.8, 1.9, .8], pos: [0, .02, 0] }, 2)], w.N.solidMat({ emissive: 1, line: 0 }), { cast: false })); w.add(lamp);
  const port = w.camera.aspect < 1; let x = -7.4, near = 0, t = 0, over = 0, stay = 0, last = null, passes = 0, side = 0, done; const found = new Set(), end = new Promise((r) => { done = r; }), cam = (cut) => { const cx = port ? clamp(-7.6, -4.4, x) : lerp(-6.1, x, .25); w.shot(V(cx, 1.68, WALL.z + (port ? 3.5 : 3.1)), V(cx, 1.5, WALL.z), port ? 46 : 44, 4); if (cut) w.cut(); }; cam(1);
  const say = (s, ms = 2600) => { const r = s.match(/^(.+?): (.+)$/); L.say(r ? 'gao' : 'n', r ? r[2] : s, { at: r && r[1] === '高适' ? gao || player.actor : V(-6.1, .55, WALL.z + .3), ms, kind: r ? '' : 'think', dy: r ? 1.9 : .2 }); };
  L.tip(input.touch ? '推杆走灯，按住圆钮让灯贴着墙' : '左右走灯（A D 或方向键），按住 E（或空格）让灯贴着墙', 7); ui.interact('灯贴着墙'); let hinted = 0; const need = real.length;
  const LINE = { m0: '高适: 这是他的。头一道。', m1: '高适: 也是他的。他划的时候笑出了声。', m2: '高适: 这道是我的。', m3: '高适: ……第四道？', kid: '（一格一格的。谁家孩子，在这儿量过个子。）', nail: '（一个钉子眼。）', crack: '（裂缝。烧的。）' };
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; L.update(dt); const mx = input.move?.x || 0; let b = input.buttons.has('interact'); if (g.auto && !over) { const q = real.find((r) => !found.has(r.k)); b = true; if (q) x += clamp(-1, 1, (q.x + .16 - x) * 4) * dt * 2; } else if (!over && Math.abs(mx) > .15) x += mx * dt * lerp(1.9, .85, near);
    x = clamp(X0 + .1, X1 - .1, x); near += ((b ? 1 : 0) - near) * Math.min(1, dt * 6); u.uL.value.set(x, Y + .06 + Math.sin(t * 1.7) * .012, 1 - near); u.uK.value = .5 + .2 * Math.sin(t * 9) * Math.sin(t * 5.3); lamp.position.set(x, Y - .02, WALL.z + lerp(.72, .11, near)); cam();
    const s = Math.sign(mx); if (s && s !== side) { side = s; passes++; } if (!hinted && t > 14 && !found.size) { hinted = 1; say('高适: 别照它的脸。从旁边照。', 3200); }
    let hit = null; if (near > .8 && !over) for (const q of all) { const d = Math.abs(q.x - x); if (d > .05 && d < .42 && !found.has(q.k) && (!hit || d < Math.abs(hit.x - x))) hit = q; } if (hit && hit === last) { if ((stay += dt) > (hit.k[0] === 'm' ? .55 : .8)) { stay = 0; found.add(hit.k); all.forEach((q, i) => { if (q.k === hit.k) u.uF.value[i] = hit.k[0] === 'm' ? 1 : .25; }); say(LINE[hit.k] || ''); g.audio.sfx(hit.k[0] === 'm' ? 'step_pebble' : 'page', .4); } } else stay = 0; last = hit;
    if (!over && real.every((q) => found.has(q.k))) { over = 1; setTimeout(() => done(), g.fast ? 50 : 2400); }
  });
  try { await end; } finally { over = 1; stop(); ui.interact(null); player.actor.g.visible = true; L.dispose(); w.scene.remove(m, lamp); m.geometry.dispose(); m.material.dispose(); player.lock(false); }
  f.qt_found = true; w.wall.draw(); return { result: 'win', stars: t < 25 ? 3 : t < 50 ? 2 : 1, score: Math.round(t), detail: [['找着', need + ' 道'], ['找了', Math.round(t) + ' 息'], ['别的印子', [...found].filter((k) => k[0] !== 'm').length + ' 处']] };
}
