// 玩法「护静」：她弹到最紧的地方，停了。这一段静是她弹的，你替她守着。
// 甲板上的东西一样一样要响：墨圈往里收，收到头就响。走过去按住它。江心的月亮越静越圆，响一下就碎。
// 头一回响，大家只当没听见；第二回，桌边那只银瓶真的掉下来——静就断在那儿。
import { THREE, Layer, rawMat, clamp, lerp } from '../_kit.js';
import { DECK } from './scene.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const THINGS = {
  cup: { p: [.35, -.35], h: 1.1, say: '（杯子在往桌边滚。）', act: '按住杯子', ok: '（抓着了。）', miss: ['clink', 1.3, '叮——'] },
  pot: { p: [-3.45, -.7], h: 1.3, say: '（壶要开了。）', act: '提起壶盖', ok: '（烫。没出声。）', miss: ['clink', .7, '噗噜噜噜'] },
  boy: { p: [2.2, .9], h: 1.5, say: '（那孩子鼻子痒了。）', act: '捏住他的鼻子', ok: '（他拿眼睛谢我。）', miss: ['hit_wood', 1.8, '阿——嚏！'], who: 'boy', pose: 'shake' },
  ke: { p: [-2.2, -.65], h: 1.5, say: '（客人要站起来问能不能走。）', act: '按他坐下', ok: '（他坐回去了。这是第五回。）', miss: ['creak', 1, '我能走——'], who: 'ke' },
  chuan: { p: [-3.55, .25], h: 2, say: '（船夫吸了口气，要叫好。）', act: '捂他的嘴', ok: '（一嘴的胡椒味。）', miss: ['hit_wood', 1, '好！！'], who: 'chuan', pose: 'cheer' },
  rub: { p: [.85, -1.45], h: 1.1, say: '（两条船要碰上了。）', act: '伸脚抵住', ok: '（抵住了。鞋湿了一只。）', miss: ['creak', .6, '嘎——'] },
  bai: { p: [.45, .75], h: 1.4, say: '（白居易要吸鼻子。）', act: '递给他袖子', ok: '（他拿我的袖子擦了。）', miss: ['breath', 1, '哧溜——'], who: 'bai', pose: 'wipe' },
};
const PLAN = [['cup', .8], ['boy', 3.4], ['pot', 6.6], ['rub', 9.6], ['ke', 12.2], ['chuan', 15], ['bai', 17.6]], LAST = 21.5;
const FR = 'uniform float uK,uA;uniform vec3 uC;void main(){vec2 p=(vUv-.5)*2.;float n=texture2D(uNoise,p*.35).r-.5,d=length(p)+n*.06,r=mix(.2,.95,1.-uK);float a=smoothstep(.055,.0,abs(d-r))+smoothstep(.05,.0,abs(d-.17))*.8+smoothstep(r,0.,d)*.1;gl_FragColor=vec4(uC,a*uA);}';
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), E = w.ear, LU = w.lute, me = player.actor, B = w.boat, act = (id) => w.actors.get(id), f = g.state.flags, drunk = f.pp_drink === 'me', WIN = drunk ? 3.9 : 4.7;
  let t = -1, T = 0, i = 0, miss = 0, kept = 0, hold = 0, near = null, over = 0, brk = 0, warn = 0, pre = 0, done; const live = w.tasks = [], end = new Promise((r) => { done = r; }), done_ = new Set(), at = (k) => { const q = THINGS[k]; return V(B.x + q.p[0], DECK + .06, B.z + q.p[1]); };
  const ring = (k) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.3, 2.3).rotateX(-Math.PI / 2), rawMat({ transparent: true, uniforms: { uK: { value: 0 }, uA: { value: 0 }, uC: { value: new THREE.Color('#ffe9bd') } }, vert: 'void main(){vUv=uv;vec4 w=modelMatrix*vec4(position,1.);vWP=w.xyz;vec4 mv=viewMatrix*w;vD=length(mv.xyz);gl_Position=projectionMatrix*mv;}', frag: FR, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 })); m.renderOrder = 13; m.position.copy(at(k)); w.add(m); return m; };
  // 机位：从南舷外高处看整条甲板，月亮在她身后的江心；竖屏就跟着人左右挪
  const cam = (cut) => { const port = w.camera.aspect < 1, o = port && w.tasks?.[0]?.m?.position, x = o ? me.pos.x + Math.max(-2, Math.min(2, (o.x - me.pos.x) * .55)) : lerp(B.x + .2, me.pos.x, port ? .8 : .22), a = V(x - (port ? .6 : 1.4), port ? 8.3 : 5.7, B.z + (port ? 8.2 : 7.6)), l = V(x + .5, port ? .5 : .7, B.z - (port ? 1.7 : 1.5)); w.shot(a, l, port ? 48 : 46, port ? 2.4 : 4); if (cut) w.cut(); w.cam.yaw = Math.atan2(a.x - l.x, a.z - l.z); };
  me.basePose = 'idle'; me.play('idle', .2); cam(1); w.moonK = .35; LU.play('choke'); w.hush = true;
  const settle = (o, good) => { live.splice(live.indexOf(o), 1); w.scene.remove(o.m); o.m.geometry.dispose(); o.m.material.dispose(); const a = o.q.who && act(o.q.who); if (a) { a.act?.setEffectiveTimeScale?.(1); a.play(a.basePose, .3); } if (good) { kept++; if (!done_.has(o.k)) { done_.add(o.k); L.say('ok', o.q.ok, { at: me, ms: 1500, kind: 'think' }); } } };
  const noise = (o) => { miss++; const [id, r, x] = o.q.miss; E.emit(id, { at: o.m.position, vol: .8, rate: r, far: 60, color: '#ffffff', reach: 34, w: .5, k: 1.2 }); L.say('x' + o.k, x, { at: o.q.who ? act(o.q.who) : o.m.position, ms: 1500, dy: o.q.h }); w.moonK = miss > 1 ? 0 : .25; settle(o, false); if (miss >= 2) { over = 1; brk = 1.1; } else setTimeout(() => !over && w.scene && L.say('n', '（她没有抬头。手指还按在弦上。）', { at: act('ppnu') || me, ms: 2200, kind: 'think', dy: 1.4 }), 900); };
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; cam();
    if (t < 4.2) { if (t > 2.6) LU.slow = 1; if (!pre && t > 1) { pre = 1; ui.goal?.('水流不动了', null); } }
    else if (!T && !over) { LU.stop(); T = .001; ui.goal?.('静。别让它断了', null); L.tip(input.touch ? '哪儿要响，走过去，点圆钮' : '哪儿要响了，走过去，按 E（或空格）', 5); for (const a of w.actors.values()) if (a !== me && a.basePose !== 'play') a._talk = 0; }
    if (T && !over) {
      T += dt; while (i < PLAN.length && T > PLAN[i][1]) { const k = PLAN[i++][0], q = THINGS[k]; if (k === 'bai' && f.pp_drink === 'bai') q.p = [.45, .75]; const o = { k, q, t: 0, m: ring(k) }; live.push(o); L.say('w' + k, q.say, { at: q.who ? act(q.who) || o.m.position : o.m.position, ms: 2600, kind: 'think', dy: q.h }); const a = q.who && act(q.who); if (a && q.pose) { a.play(q.pose, .3); a.act?.setEffectiveTimeScale?.(.18); } }
      near = null; let bd = 1.15; for (const o of [...live]) { o.t += dt; const k = o.t / WIN; o.m.material.uniforms.uK.value = k; o.m.material.uniforms.uA.value = clamp(0, .95, o.t * 2) * (k > .7 ? .7 + .3 * Math.sin(o.t * 18) : 1); const d = Math.hypot(me.pos.x - o.m.position.x, me.pos.z - o.m.position.z); if (d < bd) { bd = d; near = o; } if (o.t >= WIN) { noise(o); if (over) break; } }
      if (g.auto && live[0] && !over && !g.autoLose) { const q = live[0].m.position, dx = q.x - me.pos.x, dz = q.z - me.pos.z, d = Math.hypot(dx, dz); if (d > .3) { me.pos.x += dx / d * Math.min(d, dt * 4); me.pos.z += dz / d * Math.min(d, dt * 4); } }
      const b = g.auto ? !!near : input.buttons.has('interact'); if (b && near && !hold && !over) { hold = 1; me.once?.('reach'); g.audio.sfx('cloth', .12); settle(near, true); near = null; } if (!b || g.auto) hold = 0; if (!over) ui.interact(near ? near.q.act : null);
      w.moonK += (clamp(0, 1, .3 + T / LAST * .85 - miss * .18) - w.moonK) * Math.min(1, dt * .9); if (w.cupAt) w.cupAt.rotation.y += dt * (live.some((o) => o.k === 'cup') ? 5 : 0); if (!over && T > LAST) { over = 2; ui.interact(null); done('win'); }
    }
    if (over === 1 && (brk -= dt) <= 0) { over = 3; ui.interact(null); w.api.ewer(g); setTimeout(() => done('lose'), 650); } L.update(dt);
  });
  let r; try { r = await end; } finally { over = over || 9; stop(); for (const o of [...live]) settle(o, false); ui.interact(null); L.dispose(); w.hush = false; me.basePose = 'idle'; }
  const sec = Math.max(1, Math.round(Math.min(T, LAST))); f.pp_jing = r; f.pp_hush = sec; f.pp_kept = kept; f.pp_miss = miss; return { result: r, stars: r !== 'win' ? 1 : miss ? 2 : 3, score: sec, detail: [['静了', sec + ' 息'], ['按住', kept + ' 样'], ['漏掉', miss + ' 样']] };
}
