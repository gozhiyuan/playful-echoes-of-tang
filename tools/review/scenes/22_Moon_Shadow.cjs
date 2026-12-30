const enter = require('./_enter.cjs');
module.exports = { title: '22 月下对影', max: 60, start: '起点：调试直接进第二章李白起舞那一段，之后全是真按键', shows: '李白在月下举杯、起舞、写诗。月亮在塔尖上，人影真的朝镜头这边倒。这一段以前是几张整屏插画。', setup: enter({ ch: 'ch2', flags: { c2_free: 1, c2_meet: 1, c2_drank: 1 }, at: 'gd_me', era: 743, extra: { hour: 2 }, env: { time: 'night' }, node: 'ch2_dance' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .6 }); await R.sec(1); } };
