// 玩法「摸黑过河」：月亮沉了，水上什么也看不见。推杆撑船；松手，船自己漂，才听得清。
// 钟一共敲七下（TOLLS）：每一下是一圈光从寺里推过来，听的人静着，圈过处就亮一亮。七下以后敲钟的人睡着了，只剩石埠上滚豆子的声音。
import { THREE, G, Layer, Snd, clamp, lerp, damp, wrap } from '../_kit.js';
import { afloat, land as deep, SHOALS } from './scene.js';
export const TOLLS = 7;
const FROM = [32.2, -7.2, -2.1], TO = [-4, -49], ROUTE = [[21, -14.5], [4, -15.5], [-3.6, -27], [2.6, -38], [0, -45], TO];
const BUMP = ['苇子刷了一脸。底下是泥。', '一只水鸟骂了一句，换了个地方睡。', '又是苇子。它们像是跟着船走。', '篙插进泥里，拔出来“啵”的一声。'];
export default async function run(ctx) {
  const { game: g, world: w, player, input } = ctx, L = new Layer(ctx), snd = new Snd(ctx), E = w.ear, me = player.actor, B = w.skiff, pole = w.pole; player.lock(true);
  const F0 = G.uFog.value.clone(), S = { x: FROM[0], z: FROM[1], h: FROM[2], vx: 0, vz: 0 }; let t = 0, stroke = 0, push = 0, n = 0, bellT = 2.6, beanT = 2, bumps = 0, bumpT = 0, bi = 0, way = 0, seen = 0, fishT = 0, brT = 0, land = 0, quiet = 0, listen = 0, heard = 0, over = 0, done; const end = new Promise((r) => { done = r; });
  w.skiffIdle = false; pole.visible = true; B.rotation.set(0, S.h, 0); w.follow(); w.cam.dist = 6.4; w.cam.yaw = S.h + Math.PI + .25; w.cam.pitch = .2; w.cam.snap = 1; me.fly = true; me.basePose = 'idle'; me.play('row', .3); const glim = w.lamp(S.x, 1.7, S.z, 4.6, '#8fb0d8', .75); // 水面返的一点天光：看得见自己和这条船，别的还是黑的
  E.hit = (q) => { if (q.id !== 'bell' || over) return; heard++; if (heard < 4) L.say('n', ['（一。）', '（二。）', '（三……苇子那边有东西在动。）'][heard - 1], { at: me, ms: heard > 2 ? 2600 : 1300, kind: 'think', dy: 1.9 }); };
  const stop = ctx.tick((dt) => {
    dt = Math.min(dt, .1); t += dt; const mv = input.move, a = w.cam.yaw; let x = mv.x, y = -mv.y, m = Math.hypot(x, y), tx = x * Math.cos(a) + y * Math.sin(a), tz = -x * Math.sin(a) + y * Math.cos(a);
    if (g.auto || land) { const P = land ? TO : ROUTE[way], dx = P[0] - S.x, dz = P[1] - S.z, d = Math.hypot(dx, dz); if (!land && d < 2.6 && way < ROUTE.length - 1) way++; tx = dx / (d || 1); tz = dz / (d || 1); m = d > (land ? .5 : 1) ? 1 : 0; }
    if (m > .15) { S.h += clamp(-1.5 * dt, 1.5 * dt, wrap(Math.atan2(tx, tz) - S.h)); if (stroke <= 0) { stroke = 1.35; push = .75; snd.play(Math.random() < .5 ? 'splash' : 'oar', .16, .8 + Math.random() * .2); } } stroke -= dt;
    if (push > 0) { push -= dt; const f = 4.6 * Math.max(.2, Math.cos(wrap(Math.atan2(tx, tz) - S.h))); S.vx += Math.sin(S.h) * f * dt; S.vz += Math.cos(S.h) * f * dt; }
    const dr = Math.exp(-dt * .62); S.vx *= dr; S.vz *= dr; const sp = Math.hypot(S.vx, S.vz), mx = land ? 1.5 : 3.3; if (sp > mx) { S.vx *= mx / sp; S.vz *= mx / sp; }
    // 拖得太久，水会帮一把
    if (t > 100 && !land) { const dx = TO[0] - S.x, dz = TO[1] - S.z, d = Math.hypot(dx, dz); S.vx += dx / d * dt * .5; S.vz += dz / d * dt * .5; }
    const nx = S.x + S.vx * dt, nz = S.z + S.vz * dt; bumpT -= dt;
    if (land || (nz < -44 && Math.abs(nx + 4) < 5 && nz > -50.4) || afloat(nx, nz)) { S.x = nx; S.z = nz; } else { /* 顺着滩边滑过去，不卡住 */ let gx = deep(S.x - .4, S.z) - deep(S.x + .4, S.z), gz = deep(S.x, S.z - .4) - deep(S.x, S.z + .4); const gl = Math.hypot(gx, gz); if (gl < 1e-4) { gx = -S.vx / (sp || 1); gz = -S.vz / (sp || 1); } else { gx /= gl; gz /= gl; } const into = Math.min(0, S.vx * gx + S.vz * gz); S.vx -= gx * into * 1.05; S.vz -= gz * into * 1.05; S.x += S.vx * dt + gx * dt * .7; S.z += S.vz * dt + gz * dt * .7; if (bumpT <= 0 && sp > .5) { bumpT = 5; bumps++; const reeds = SHOALS.some(([p, q, r]) => Math.hypot(S.x - p, S.z - q) < r + 2.5); snd.hiss(1500, .6, .5, .16, 0, .05); w.shake = g.settings?.shake === false ? 0 : .15; if (bumps === 2) g.audio.sfx('flock', .5); L.say('b', reeds ? BUMP[bi++ % BUMP.length] : '船底蹭着岸了。', { at: me, ms: 2300, kind: 'think', dy: 1.9 }); } }
    // 船、人、篙
    B.position.set(S.x, Math.sin(t * 1.3) * .03, S.z); B.rotation.set(Math.sin(t * 1.1) * .012, S.h, Math.sin(t * .9) * .025 + (push > 0 ? .03 : 0)); const s = Math.sin(S.h), c = Math.cos(S.h); me.pos.set(S.x - s * .95, .36 + B.position.y, S.z - c * .95); me.targetYaw = S.h; me.yaw += wrap(S.h - me.yaw) * damp(6, dt); me.moving = false; const pk = clamp(0, 1, stroke / 1.35), lean = push > 0 ? .5 : .22; pole.position.set(S.x - s * 1.05 + c * .42, -.35 + (push > 0 ? 0 : .55 * Math.sin(pk * Math.PI)), S.z - c * 1.05 - s * .42); pole.rotation.set(0, S.h, 0); pole.rotateX(lean); if (stroke <= 0) me.act?.setEffectiveTimeScale?.(.12); else me.act?.setEffectiveTimeScale?.(1);
    if (!input.look.dx && w.cam.idle > 1.2) w.cam.yaw += wrap(S.h + Math.PI - w.cam.yaw) * dt * (m > .15 ? .5 : .06);
    E.speed = m > .15 ? 2 : 0; if (E.still > .85) { listen += dt; quiet = 1; }
    // 钟
    bellT -= dt; const last = n >= TOLLS; if (!last && bellT <= 0) { n++; bellT = land ? 3.4 : clamp(7, 9.5, 9.5 - t * .03); w.api.toll(g, 1); E.lit = 1; } E.lit = Math.max(0, (E.lit || 0) - dt * .16); const sh = E.lit * lerp(.3, 1, E.still), f = sh * sh * (3 - 2 * sh); G.uFog.value.set(lerp(F0.x * .7, 22, f), lerp(F0.y * .62, 150, f), F0.z, lerp(.86, .3, f));
    if (last && !land && (beanT -= dt) <= 0) { beanT = 2.5; for (let i = 0; i < 3; i++) setTimeout(() => w.scene && E.emit((q, out, ac) => { const o = ac.createOscillator(), v = q.env(.5, ac.currentTime, .002, .05); o.frequency.value = 1500 + i * 260; o.connect(v); v.connect(out); o.start(); o.stop(ac.currentTime + .1); }, { at: { x: -4 + i * .4, z: -52 }, vol: .8, far: 90, color: '#d8b98a', reach: 46, w: .24, k: .9 }), i * 170); }
    if (last && !seen && bellT <= 0) { seen = 1; L.say('z', '（钟停了。……不对。还没敲完。）', { at: me, ms: 2800, kind: 'think', dy: 1.9 }); g.ui.goal?.('钟停了。听听石埠那边', null); }
    // 会骗人的灯
    fishT -= dt; brT -= dt; const fd = Math.hypot(S.x - w.fishBoat.position.x, S.z - w.fishBoat.position.z); if (fd < 8 && fishT < 0) { fishT = 14; L.say('f', bumps % 2 ? '寺里不点灯。点灯的是我。' : '又来一个冲着灯来的。鱼也这样。', { at: w.actors.get('granny') || w.fishBoat, ms: 2600, dy: 1.5 }); } if (t > 14 && Math.hypot(S.x - 38, S.z + 8) < 8 && brT < 0) { brT = 16; L.say('s', '这边是桥！你刚从这边走的！', { at: w.actors.get('soldier') || me, ms: 2400 }); }
    if (!land && Math.hypot(S.x - TO[0], S.z - TO[1]) < 3.4) { land = 1; g.ui.goal?.('到了', null); }
    if (land && last && !over) { land += dt; if (land > 2.6 && Math.hypot(S.x - TO[0], S.z - TO[1]) < 1.6) { over = 1; done(); } }
    glim.p.set(S.x + Math.sin(w.cam.yaw) * 1.6, 1.9, S.z + Math.cos(w.cam.yaw) * 1.6); L.update(dt);
  });
  ctx.hint('跟着钟声过河'); L.tip(input.touch ? '推杆撑船。松开手，船自己漂，听得清楚' : '方向键撑船。松开手，船自己漂，听得清楚', 6); setTimeout(() => !over && L.tip('钟声推过来的时候别动，看圈从哪边来', 5), 9000);
  try { await end; } finally { stop(); E.hit = null; E.speed = null; E.lit = 0; L.dispose(); w.lamps.splice(w.lamps.indexOf(glim), 1); w.lampT = 0; pole.visible = false; w.skiffIdle = true; me.fly = false; me.play('idle', .3); me.pos.set(-4, w.heightAt(-4, -52.6), -52.6); w.api.skiffTo(g, TO[0], TO[1], 90); w.light(w.era); w.cam.dist = 5; player.lock(false); }
  g.state.flags.fq_cross = Math.round(t); g.state.flags.fq_bumps = bumps; return { result: 'win', stars: bumps < 1 ? 3 : bumps < 4 ? 2 : 1, score: bumps, detail: [['碰着苇滩', bumps + ' 回'], ['停下来听', Math.round(listen) + ' 息'], ['用了', Math.round(t) + ' 息']] };
}
