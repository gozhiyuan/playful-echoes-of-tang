// 有人味：路过时抬头看一眼，站久了转过身来，说话时大家看着说话的人。只在自由走动时转身；剧情一开始就各归各位。
const ang = (a) => Math.atan2(Math.sin(a), Math.cos(a)), STAND = /^(idle|talk|think)/;
/** 每 0.12 秒对每个在场的人叫一次。d = 离玩家多远 */
export function noticed(g, a, d) {
  if (a === g.cat || a === g.pl || a.fly || a.mount || a.rider || a.path || !a.legs || a.entry?.turn === false || !STAND.test(a.basePose) || a._once || a._hold || g.modeOn) { a._ln = 0; if (a.path) a._home = undefined; return; } const p = g.pl, w = g.world, o = Math.abs(ang(Math.atan2(p.pos.x - a.pos.x, p.pos.z - a.pos.z) - (a._home ?? a.yaw)));
  // 站久了的人会动一动：掸掸衣裳、想想事情。手里拿着东西的、眼前有玩家的不做
  if (a._fid === undefined) a._fid = 6 + Math.random() * 20; if ((a._fid -= .12) < 0) { a._fid = 14 + Math.random() * 18; if (a.basePose === 'idle' && d > 3 && d < 16 && !a.entry?.hold && !a.held && !a.carry) { const [n, sec] = Math.random() < .5 ? ['dust', 1.8] : ['think', 4]; a.once(n, { sec }); return; } }
  if (d < 2.6) a._ln = Math.min(3, (a._ln || 0) + (p.vel < .8 ? .12 : .05)); else a._ln = Math.max(0, (a._ln || 0) - (d > 5 ? .2 : .04));
  if (a._home === undefined) { if (a._ln > .9 && o > .7) { a._home = a.targetYaw; a.faceTo(p.pos.x, p.pos.z); } } else if (d < 4.2) { const y = Math.atan2(p.pos.x - a.pos.x, p.pos.z - a.pos.z); if (Math.abs(ang(y - a.targetYaw)) > .6) a.targetYaw = y; a._back = w.time; } else if (w.time - (a._back || 0) > 2.2) { a.targetYaw = a._home; a._home = undefined; }
}
/** 剧情要开始了：转过身来的人回到原来的朝向（说话的那位不用） */
export function homeward(g, talk) { for (const a of g.world.actors.values()) { if (a._home !== undefined && a !== talk) a.targetYaw = a._home; a._home = undefined; a._ln = 0; } if (g.pl) g.pl.regard = null; }
/** 说话时：在场的人看着说话的，说话的看着听的人。剧本用 @look 点过名的不管 */
export function listen(g, a) { const w = g.world; if (w.scroll) return; for (const o of w.actors.values()) { if (o === a || !o.g.visible || !o.legs || !w.here(o)) continue; o.regard = Math.hypot(o.pos.x - a.pos.x, o.pos.z - a.pos.z) < 7 ? eyes(a) : null; } const t = a === g.pl ? g.talkTo : g.pl; a.regard = t && t !== a && Math.hypot(t.pos.x - a.pos.x, t.pos.z - a.pos.z) < 7 ? eyes(t) : null; }
export function disperse(g) { if (g.world) for (const o of g.world.actors.values()) o.regard = null; }
/** 看着某人的眼睛（跟着他走） */
export const eyes = (a) => a._eyes ||= { get x() { return a.pos.x; }, get z() { return a.pos.z; }, get eye() { return a.pos.y + (a.legs ? (a.eye || 1.45) * (/^(sit|kneel|drink|write|play|crouch|fish|warm)/.test(a.basePose) ? .62 : 1) : .3); } };
/** 玩家自己看什么：能搭话的人、能查看的东西 */
export function attend(g, best) { const w = g.world; if (!best || w.scroll) return null; if (best.talk) { let r = null, b = 9; for (const a of w.actors.values()) if (a !== g.pl && a.g.visible && a.entry?.talk && !a.path) { const d = Math.hypot(a.pos.x - g.pl.pos.x, a.pos.z - g.pl.pos.z); if (d < b) { b = d; r = a; } } return r && eyes(r); } const q = best.at; if (!q) return null; if (q.g) return eyes(q); return { x: q.x, z: q.z, eye: (q.y ?? w.heightAt(q.x, q.z)) + 1 }; }
