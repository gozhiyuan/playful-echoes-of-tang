const enter = require('./_enter.cjs');
module.exports = { title: '05 暗处的发现：没响的井', max: 60, start: '起点：调试直接进第六章，人在城头，时间停在三十四年前；之后全是真按键', shows: '年轻时往井里扔一颗石子，没响。揭回三十四年后，走近井边，听见它落到底。再从城墙滑下去。没有任何提示会说这里有东西。',
  setup: enter({ ch: 'ch6', flags: { c6_met: 1, _peel: true }, at: [-13, 25], env: { era: 725 } }),
  run: async (R) => { const T = (id) => R.g((id) => { const t = __game.world.touch?.find((x) => x.id === id); return t && (typeof t.at === 'string' ? [__game.world.points[t.at].x, __game.world.points[t.at].z] : t.at); }, id), go = async (id, o) => { const q = await T(id); if (!q) { R.log('找不到 ' + id); return; } await R.walk(q, { near: 1.2, max: 14, ...o }); };
    await R.sec(1); await R.roll(); await R.sec(1); await go('c6_well'); await R.sec(.6); await R.key('KeyE'); await R.sec(5.5); await R.key('KeyE'); await R.sec(4.5);
    R.log('按住 F，揭回三十四年后'); await go('c6_shout', { near: 1.4 }); await R.hold(['KeyF'], 1.3); await R.sec(3.5); await go('c6_well', { near: 1.6 }); await R.sec(6);
    await go('c6_slide'); await R.sec(.6); await R.key('KeyE'); await R.sec(9); } };
