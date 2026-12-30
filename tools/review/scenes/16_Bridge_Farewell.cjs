const enter = require('./_enter.cjs');
module.exports = { title: '16 桥头送别', max: 60, start: '起点：调试直接进第三章送别那一段，之后全是真按键', shows: '王维慢慢走到桥头，裴迪追过来报信，王维真的送过了桥，在柳树底下作了个揖。', setup: enter({ ch: 'ch3', flags: { c3_arrived: 1, c3_met_wang: 1, c3_peidi: 1, c3_lq: 1 }, at: 'bridge', era: 744, extra: { hour: 3 }, env: { time: 'day' }, node: 'ch3_farewell' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .6 }); await R.sec(1); } };
