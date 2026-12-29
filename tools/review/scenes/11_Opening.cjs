const enter = require('./_enter.cjs');
module.exports = { title: '11 开场', max: 60, start: '起点：调试跳过标题和报名字，直接进序章第一句；之后全是真按键', shows: '序章头一分钟：雪夜的修复室，走到书桌前，润纸，小周的电话按了免提，手里一边刷一边听。', setup: enter({ ch: 'ch0', start: true, images: [], env: { time: 'night', music: 'studio', paint: 1 } }), ready: '!!__game.pl',
  run: async (R) => { await R.roll(); await R.read({ max: 16, hold: 1 }); await R.sec(1.2); await R.look(-160, 0, 1.4); await R.look(160, 0, 1); await R.walk('desk', { near: .9, max: 8, cam: false }); await R.sec(.5); await R.key('KeyE');
    while (R.t < 57) { await R.read({ max: 12, hold: .9 }); if (R.t < 57) { await R.sec(.6); const at = await R.g(() => { const g = __game; return g.playing && !g.runner.busy && !g.modeOn ? 1 : 0; }); if (at) await R.key('KeyE'); } } } };
