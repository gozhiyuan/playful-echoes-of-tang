// 从真按键通关时留下的存档（out/routes/saves/<路线>.<章>.json 是走完那一章、刚进下一章的那一刻）接着放，可以跳到本章某一节。
const fs = require('fs'), path = require('path');
module.exports = ({ save, ch, node, at, era, hour, flags = {}, env, by }) => async (p) => {
  const d = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../../../out/routes/saves', save + '.json'), 'utf8')), sv = d.snap || d.state || d;
  await p.evaluate(async () => { try { const t = await import('/src/ui/tips.js'); for (const k of ['read', 'walk', 'peel', 'hour', 'word']) t.seenTip(k); } catch { } });
  await p.evaluate(({ sv, ch, flags, env, hour }) => { const g = __game; g._lt = {}; g.state = { ...JSON.parse(JSON.stringify(g.state)), ...sv, chapter: ch || sv.chapter, at: null, ...(hour == null ? {} : { hour }), env: { ...sv.env, ...env }, flags: { ...sv.flags, ['_st_' + (ch || sv.chapter)]: true, ...flags } }; g.enter(true).catch((e) => console.error(e.stack)); }, { sv, ch, flags, env, hour });
  await p.waitForFunction('__game.world?.v2&&__game.pl&&__game.playing&&!__game._loading');
  if (at || era) await p.evaluate(async ({ at, era }) => { const g = __game, w = g.world; if (era && w.era !== era) w.era = era; w.solids?.(); w.refresh?.(); await g.sync(); if (at) typeof at === 'string' ? (w.points[at] || console.error('没有这个点位', at), w.place(g.pl, at)) : g.pl.pos.set(at[0], w.hf(at[0], at[1]), at[1]); w.follow(); w.cam.snap = 1; }, { at, era });
  if (by) await p.evaluate((by) => { const g = __game, w = g.world, a = w.actors.get(by).pos, x = a.x + .7, z = a.z + .2; g.pl.pos.set(x, w.hf(x, z), z); g.pl.yaw = g.pl.targetYaw = Math.atan2(a.x - x, a.z - z); g.pl.setPose('sit'); w.follow(); w.cam.snap = 1; }, by); // 正常玩到这里，人已经坐在他旁边
  if (node) await p.evaluate((n) => { const g = __game; g.runner.halt?.(); g.ui.endTalk(); setTimeout(() => g.start(n), 3600); }, node);
};
