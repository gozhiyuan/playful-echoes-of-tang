// 玩法「移船」：按住拉缆，船就过去。只有她弹着的时候能拉；她一停，江上什么都听得见。
// 停之前弦会先慢下来（有时候慢了又不停——转轴拨弦）。松了手，船还要自己滑一截。被听见三回，她就开口了。
import { THREE, Layer, clamp, lerp, damp } from '../_kit.js';
import { BA, BB } from './scene.js';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export default async function run(ctx) {
  const { game: g, world: w, player, input, ui } = ctx, L = new Layer(ctx), E = w.ear, LU = w.lute, me = player.actor, B = w.boat, D = Math.hypot(BB[0] - BA[0], BB[1] - BA[1]), act = (id) => w.actors.get(id); player.lock(true);
  let s = clamp(0, D, Math.hypot(B.x - BA[0], B.z - BA[1])), v = 0, t = 0, ph = 'play', pt = 5, slow = 0, heard = 0, caught = 0, cd = 0, cycle = 0, glide = 0, over = 0, wash = 0, held = 0, tt = 0, stops = 0, done; const end = new Promise((r) => { done = r; }), ST = ['sad', 'dance', 'low', 'high', 'ying', 'mix'];
  me.basePose = 'idle'; me.play('hold', .3); LU.play('sad'); w.moonK = .4;
  const SAY = [
    [['bai', '（压着嗓子）嘎——嘎。'], ['me', '（他学的是水鸟。水鸟听了都不会认。）', 1]],
    [['chuan', '是水獭！'], ['bai', '水獭不会说“是水獭”。']],
    [['pipa', '过来就过来。别学水獭。']]];
  const hearUs = () => { caught++; heard = 0; cd = 3.2; v *= .3; E.emit('splash', { at: { x: B.x + 4, z: B.z }, vol: .7, far: 60, color: '#ffffff', reach: 30, w: .5 }); w.moonK = .1; const p = act('pipa'); if (p) p.look = me.pos; SAY[Math.min(2, caught - 1)].forEach(([who, x, th], i) => setTimeout(() => w.scene && !(over && who !== 'pipa') && L.say(who, x, { at: who === 'me' ? me : act(who) || me, ms: 2600, kind: th ? 'think' : '', dy: who === 'bai' || who === 'pipa' ? 1.35 : 2 }), i * 1700)); if (caught >= 3) { over = 1; LU.stop(); setTimeout(() => { over = 2; LU.play('dance'); }, 2600); } };
  const cam = (dt, cut) => { const p = V(B.x + 5.3, 0, B.z), port = w.camera.aspect < 1, k = s / D, h = V(9.4, 1, -15.2), a = V(p.x - (port ? 5.6 : 4.4) - 1.2 * k, 3.1 + .5 * (1 - k), p.z + (port ? 5.4 : 4.4)), l = V(lerp(p.x, h.x, .55), .9, lerp(p.z, h.z, .5)); w.shot(a, l, port ? 46 : 42, 3); if (cut) w.cut(); w.cam.yaw = Math.atan2(a.x - l.x, a.z - l.z); };
  cam(0, 1);
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; pt -= dt; cd -= dt;
    if (!over) {
      if (ph === 'play' && pt <= 0) { ph = 'slow'; pt = 1.15; slow = 1; LU.slow = 1; }
      else if (ph === 'slow' && pt <= 0) { if (cycle > 1 && cycle % 3 === 2 && !w._feint) { w._feint = 1; ph = 'play'; pt = 2.6; LU.slow = 0; L.say('n', '（慢了，又没停。在调弦。）', { at: me, ms: 1800, kind: 'think' }); } else { w._feint = 0; ph = 'rest'; pt = 1.7 + (cycle * 7 % 4) * .32; stops++; LU.stop(); const p = act('pipa'); if (p) p.look = V(B.x + 4, 1, B.z); if (stops === 1) L.say('n', '（停了。）', { at: me, ms: 1300, kind: 'think' }); } }
      else if (ph === 'rest' && pt <= 0 && cd < 1.2) { cycle++; ph = 'play'; pt = 3.6 + (cycle * 5 % 4) * .55; LU.play(ST[cycle % ST.length]); const p = act('pipa'); if (p) p.look = null; }
    }
    const b = g.auto ? !over && ph === 'play' && pt > .1 && g.autoLose !== 1 || (g.autoLose === 1 && !over) : input.buttons.has('interact'), pull = b && !over && cd <= 0; held = pull ? held + dt : 0;
    v += pull ? (1 - v) * dt * 1.5 : -v * Math.min(1, dt * 2.1); if (over === 1) v *= 1 - Math.min(1, dt * 3); if (over === 2) { v += (2.6 - v) * dt * 1.5; if (s >= D - .1) { over = 3; LU.stop(); setTimeout(() => done('lose'), 500); } } s = Math.min(D, s + v * dt * 1.02);
    if (ph === 'rest' && !over && cd <= 0) { const n = v - .17; if (n > 0) { heard += n * dt * (pull ? 3 : 1.5); glide += dt; } if (heard > .34) hearUs(); } else heard = Math.max(0, heard - dt * .15);
    const k = s / D; B.to(lerp(BA[0], BB[0], k), lerp(BA[1], BB[1], k), false); me.pos.set(B.x + 5.1, w.heightAt(B.x + 5, B.z), B.z + .1); me.targetYaw = me.yaw = 2.6; me.moving = false; if (pull && held < .1 && me.clip !== 'haul') me.play('haul', .2); if (!pull && me.clip === 'haul' && v < .4) me.play('hold', .3); me.act?.setEffectiveTimeScale?.(pull ? 1 : .2);
    if (v > .25 && (wash -= dt) <= 0) { wash = .7; E.emit(ph === 'rest' ? 'splash' : 'oar', { at: { x: B.x + 6, z: B.z - 1 }, vol: .12 + .3 * v * (ph === 'rest' ? 1 : .4), far: 30, color: ph === 'rest' ? '#ffffff' : '#7f9bb0', reach: ph === 'rest' ? 16 : 7, w: .24, k: v }); }
    w.moonK += ((ph === 'rest' ? 1 - clamp(0, 1, v * 1.3 + heard) : .35) - w.moonK) * Math.min(1, dt * 2); E.speed = 0;
    ui.interact(over ? null : ph === 'rest' ? (v > .17 ? '松手！' : '别动') : ph === 'slow' ? '慢了……' : '按住，拉缆'); if ((tt -= dt) <= 0 && !over) { tt = 1; ui.goal?.(`把船移过去　还有 ${Math.max(1, Math.round((D - s) * .33))} 丈`, null); }
    cam(dt); L.update(dt); if (!over && s >= D - .05) { over = 1; LU.stop(); LU.hit('one'); setTimeout(() => done('win'), 900); }
  });
  L.tip(input.touch ? '她弹的时候，按住圆钮拉缆。弦一慢就松手' : '她弹的时候，按住 E（或空格）拉缆。弦一慢就松手', 6);
  let r; try { r = await end; } finally { over = 1; stop(); ui.interact(null); LU.stop(); E.speed = null; w.hush = false; const p = act('pipa'); if (p) p.look = null; L.dispose(); B.to(...BB); me.play('idle', .3); me.pos.set(B.x + 4.2, w.heightAt(B.x + 4, B.z), B.z - .4); player.lock(false); }
  const f = g.state.flags; f.pp_caught = caught; f.pp_yi = Math.round(t); return { result: r, stars: r !== 'win' ? 1 : caught ? 2 : 3, score: caught, detail: [['被听见', caught + ' 回'], ['等她停过', stops + ' 回'], ['用了', Math.round(t) + ' 息']] };
}
