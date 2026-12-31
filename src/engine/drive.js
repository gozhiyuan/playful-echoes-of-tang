// 玩家怎么走：起步有劲、停步有余势、转弯走弧线，直着走一会儿自然加快；撞墙顺着滑。V1 与三维章共用，长卷另走 scroll/。
const clamp = (a, b, x) => Math.max(a, Math.min(b, x)), ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), to = (v, t, d) => v < t ? Math.min(t, v + d) : Math.max(t, v - d);
/** 手感全在这张表里：米每秒、米每二次方秒、弧度每秒 */
export const FEEL = { slow: .7, walk: 2.15, brisk: 3.15, run: 5.2, accel: 12, brake: 15, runAccel: 10, turnWalk: 10.5, turnRun: 6, briskAfter: .8, briskIn: 1.3, dead: .12 };
/** 剧本让玩家自己走的那几步（@goto me 某处 &）还没走完，戏就散了，玩家又按了方向：平地一按就归玩家；长卷里正上下台阶（rise）就先走完，最多再等 LED 秒。
 *  不管的话两股劲对拉，人钉在半当中。给真 = 这一帧还是剧本带着走。长卷、三维都先过这一关 */
export const LED = 2;
export function led(g, dt, inp) {
  const p = g.pl; if (!p?.path || g.gazing || Math.hypot(inp.move.x, inp.move.y) < FEEL.dead) return false; if (p._led !== p.path) { p._led = p.path; p._ledT = 0; }
  if (p.rise && (p._ledT += dt) < LED) { p.moving = false; return true; } p.rise = null; p.stop(); return false;
}
export function drive(g, dt, inp) {
  const p = g.pl, w = g.world, F = FEEL; if (!p || dt <= 0) return; const s = p.wk ||= { v: 0, h: p.yaw, w: 0, b: 0, x: p.pos.x, z: p.pos.z, t: -1, stuck: 0 };
  if (w.time - s.t > .25 || w.time < s.t || Math.hypot(p.pos.x - s.x, p.pos.z - s.z) > .3) { s.v = s.w = s.b = s.stuck = s.yt = 0; s.h = p.yaw; s.st = 0; } s.t = w.time;
  let { x, y } = inp.move; y = -y; const m = Math.hypot(x, y), go = !g.gazing && m >= F.dead, run = go && inp.buttons.has('run'); let vt = 0, err = 0;
  if (go) {
    if (p.basePose !== 'idle') p.basePose = 'idle'; const a = w.cam.yaw, dir = Math.atan2(x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)), mag = clamp(0, 1, (m - F.dead) / (.94 - F.dead)); if (s.v < .05 && !p.moving) s.h = p.yaw; err = ang(dir - s.h);
    s.st = Math.abs(err) < .6 && mag > .92 && s.v > 1 && !g.near?.talk ? (s.st || 0) + dt : 0; s.b = clamp(0, 1, s.b + dt / (s.st > F.briskAfter ? F.briskIn : -.5));
    vt = (run ? F.run * Math.max(.6, mag) : F.slow + (F.walk - F.slow) * mag + (F.brisk - F.walk) * s.b) * (g.speedK || 1); const e = Math.abs(err); vt *= e > 2 ? .12 : Math.max(.4, Math.cos(e * .65)); { const h = w.heightAt(p.pos.x + Math.sin(s.h) * .5, p.pos.z + Math.cos(s.h) * .5) - w.heightAt(p.pos.x, p.pos.z); vt *= clamp(.68, 1.04, 1 - Math.max(-.1, Math.min(.6, h * 2)) * .5); }
    const fast = clamp(0, 1, (s.v - F.walk) / (F.run - F.walk)), W = F.turnWalk + (F.turnRun - F.turnWalk) * fast; s.w += (clamp(-W, W, err * 13) - s.w) * (1 - Math.exp(-dt * 26)); let d = s.w * dt; if (Math.abs(d) > e) d = err; s.h = ang(s.h + d);
  } else { s.b = Math.max(0, s.b - dt * 2); s.w = 0; s.st = 0; }
  s.v = to(s.v, vt, dt * (vt < s.v ? F.brake : run ? F.runAccel : F.accel)); if (!go && s.v < .12) s.v = 0; const x0 = p.pos.x, z0 = p.pos.z;
  if (s.v > 0) w.tryMove(p.pos, Math.sin(s.h) * s.v * dt, Math.cos(s.h) * s.v * dt); // 顺墙滑由 tryMove 负责
  const R = .75 - .42 * clamp(0, 1, ((s.jam || 0) - .2) / .5); // 平时隔着一步绕人；窄处让人堵住了，就侧身挤过去
  if (go || s.v > 0) for (const o of w.actors.values()) if (o !== p && o !== g.cat && o.g.visible && !o.path && w.here(o)) { const ax = p.pos.x - o.pos.x, az = p.pos.z - o.pos.z, q = Math.hypot(ax, az); if (q < R && q > .01 && Math.abs(p.pos.y - o.pos.y) < 1.2) w.tryMove(p.pos, ax / q * (R - q), az / q * (R - q)); }
  const got = Math.hypot(p.pos.x - x0, p.pos.z - z0) / dt; if (s.v > .4 && got < s.v * .3) { s.stuck += dt; s.v = Math.max(.4, got, s.v - dt * 20); } else s.stuck = 0; s.jam = clamp(0, 1, (s.jam || 0) + (go && got < vt * .4 ? dt : -dt * .7)); s.x = p.pos.x; s.z = p.pos.z;
  if (go || s.v > 0) s.yt = .4; if (s.yt > 0) { s.yt -= dt; const h = w.heightAt(p.pos.x, p.pos.z); p.pos.y += (h - p.pos.y) * (1 - Math.exp(-dt * (Math.abs(h - p.pos.y) > .5 ? 22 : 14))); }
  p.moving = s.v > .15; p.running = run; p.moveSp = Math.min(s.v, got); if (go || s.v > 0) p.yaw = p.targetYaw = s.h;
  if (p.moving && s.stuck < .18) { p.wasM = true; p.play(run ? 'run' : 'walk'); if ((g.saveT = (g.saveT || 0) + dt) > 25) { g.saveT = 0; g.save(); } } else if (p.wasM) { p.wasM = false; p.play(p.basePose); }
}
/** 脚下是什么：场景可在定义里写 step，平台写 surf，或给 w.surf = (x,z) => 'grass'；下了雪的场景给 w.snowy = () => 真假，室内木地板不受它管 */
const SURF = { grass: ['step_grass', 1, 1], earth: ['step_stone', .55, .82], stone: ['step_stone', 1, 1], wood: ['step_wood', 1, 1], snow: ['step_snow', 1, 1], water: ['splash', .3, 1.35] }, HOME = { studio: 'wood', changan: 'earth' };
export function surfaceAt(w, x, z) { const k = w.surf?.(x, z); if (k) return k; const d = w.deckAt?.(x, z); if (d) return d.surf || 'wood'; if (w.snowy?.(x, z)) return 'snow'; return (w.def?.step || '').replace('step_', '') || HOME[w.def?.id] || 'grass'; }
/** 一只脚落地：左右脚音高略不同，跑得快踩得重；别人走近也听得见 */
export function footfall(g, a, foot, k, w) {
  const me = a === g.pl; if (!g.audio.ctx || w !== g.world || w.scroll || g.fast || a.kind === 'cat') return; if (me ? !(a.path || (a.wk && w.time - a.wk.t < .1)) : (g.modeOn && a.kind !== 'horse') || !g.pl) return; let v = me ? .24 + .05 * Math.min(4, a.vel || 0) : .15; if (!me) { const d = Math.hypot(a.pos.x - g.pl.pos.x, a.pos.z - g.pl.pos.z); const far = a.kind === 'horse' ? 38 : 9; if (d > far) return; if (far > 9) v = a.rider ? 1 : .35; /* 马蹄重，走远了一声比一声小，三四十米外才没有 */ v *= (1 - d / far) ** (far > 9 ? 1.5 : 1); }
  const s = SURF[surfaceAt(w, a.pos.x, a.pos.z)] || SURF.grass; g.audio.sfx(s[0], v * s[1] * (k || 1), s[2] * (foot ? 1.035 : .965) * (.96 + Math.random() * .08));
}
