// 关卡「不动」：替他拿着钓竿。雪片子砸得浮子乱跳，都不是鱼。你越不动，看见的地方越大。
import { THREE, Layer, Snd, Rings, clamp, lerp, smooth, damp } from '../_kit.js';
import { boat, on, BOAT, SIT } from './set.js';
const HEAR = [[.12, '水在石头底下走。'], [.27, '雪落在蓑衣上，沙，沙。'], [.42, '远处的狗不叫了。'], [.57, '听得见自己喘气。'], [.72, '再远，就什么也没有了。']], NO = ['……雪。', '又是雪。', '你再提，鱼就认得你了。', '雪。跟你说了。'];
export default async function run(ctx) {
  const { game: g, world: w, player, ui } = ctx, L = new Layer(ctx, true), snd = new Snd(ctx), N = w.N, st = boat(w), me = player.actor, rings = new Rings(w, 5); player.lock(true);
  const seat = on(-1), liu = w.actors.get('liu'); if (!liu) { me.pos.set(seat[0], SIT, seat[1]); } me.targetYaw = Math.PI; me.path = null; me.basePose = 'fish'; me.play('fish'); g.stage.hold(['me', 'fishrod']);
  const F = new THREE.Vector3(seat[0] - .35, 0, seat[1] - 3.1), flt = N.mesh([N.ball(.055, { color: '#c0452f', scale: [1, 1.3, 1], pos: [0, .05, 0] }, 2), N.cyl(.012, .012, .2, { color: '#f0e6cf', pos: [0, .15, 0] }, 6)]); flt.position.copy(F); flt.scale.setScalar(1.9); w.add(flt);
  let k = 0, t = 0, nib = 3.4, jig = 0, wrong = 0, dive = 0, bite = 0, got = false, hi = 0, done, mvT = 0, over = 0, cd = 0; const end = new Promise((r) => { done = r; });
  const pull = () => { if (over || cd > 0) return; cd = 1; me.once('startle', { sec: .5 }); snd.play('splash', .35); rings.emit(F.x, F.z, 1.6, '#f3eee2', 1, .7); if (bite > 0) { got = true; over = 1.4; bite = 0; g.stage.fx(['splash', 'me+0,.3,2.2', '1']); L.say('me', '……有了。', { at: null, ms: 1600 }); return; } wrong++; k = Math.max(0, k - .3); hi = HEAR.findIndex((h) => h[0] > k); if (hi < 0) hi = 0; L.say('liu', NO[(wrong - 1) % 4], { at: liu, ms: 1700, dy: 1.3 }); st.rock = 1; };
  const off = ctx.input.on('interact', pull); L.tip('什么也别按。浮子整个沉下去，再提竿（E）', 6); ctx.hint('替他拿一会儿钓竿');
  const c0 = new THREE.Vector3(.5, 2.5, 3), c1 = new THREE.Vector3(30, 17, 27), C = new THREE.Vector3(), T = new THREE.Vector3();
  const stop = ctx.tick((dt) => {
    t += dt; cd -= dt; const mv = !g.auto && Math.hypot(ctx.input.move.x, ctx.input.move.y) > .25; if (mv) { mvT += dt; k = Math.max(0, k - dt * .22); st.rock = Math.max(st.rock, .5); if (mvT > .5) { mvT = -3; L.say('liu', '别晃。', { at: liu, ms: 1200, dy: 1.3 }); } } else if (!over) k = Math.min(1, k + dt / (32 - Math.min(10, wrong * 2)));
    if (hi < HEAR.length && k > HEAR[hi][0]) L.say('far', HEAR[hi++][1], { kind: 'far', ms: 2600 });
    // 假动静：越往后越像
    nib -= dt; if (nib < 0 && !bite && !over && k < .84) { nib = 2.6 + Math.random() * 2.6; jig = .5; rings.emit(F.x, F.z, .7, '#f3eee2', .8, .5); snd.tone(900, 500, .05, .07); } jig = Math.max(0, jig - dt);
    if (k > .88 && !over && !dive) { dive = 1; bite = 2.8; snd.tone(210, 90, .3, .3, 'sine'); rings.emit(F.x, F.z, 2.6, '#e9e2d2', 1.6, .9); L.tip('沉下去了', 2); } if (bite > 0) { ui.interact('提竿'); bite -= dt; if (g.auto && bite < 1.6) pull(); if (bite <= 0 && !got) { over = 2; L.say('liu', '走了。', { at: null, ms: 1600 }); } } else ui.interact(null);
    if (over) { over -= dt; if (over <= 0) done(); } flt.position.y = lerp(flt.position.y, bite > 0 ? -.4 : .01 + Math.sin(t * 1.7) * .012 + (jig ? Math.sin(t * 46) * .035 * jig * 2 : 0), damp(14, dt));
    const e = got ? .06 : smooth(.05, .95, k); C.copy(c0).lerp(c1, e * e); C.x += BOAT.x; C.z += BOAT.z; T.set(BOAT.x - .8 - e * 5.6, .4 + e * 1.7, BOAT.z - 1.5 - e * 6.2); w.shot(C, T, lerp(46, 40, e), t < .1 ? 60 : got ? 3 : 1.6); if (t < .1) w.cut(); if (g.audio) snd.level?.(1 - k * .6); ctx.meter(k, k > .8 ? '静' : ''); rings.update(dt); L.update(dt);
  });
  try { await end; } finally { stop(); off(); ui.interact(null); ctx.meter(null); L.dispose(); rings.dispose(); w.scene.remove(flt); me.basePose = 'sit'; me.play('sit'); g.stage.hold(['me', 'none']); player.lock(false); }
  g.state.flags.jx_fish = got; g.state.flags.jx_wrong = wrong; return { result: 'win', stars: !got ? 1 : wrong ? wrong < 3 ? 2 : 1 : 3, score: Math.max(0, 100 - wrong * 15 - (got ? 0 : 20)), detail: [['空提', wrong + ' 次'], ['鱼', got ? '一条，很小' : '走了']] };
}
