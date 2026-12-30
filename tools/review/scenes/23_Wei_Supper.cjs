const enter = require('./_enter.cjs');
module.exports = { title: '23 卫八家的饭', max: 60, start: '起点：调试直接进第六章外传《卫八处士》吃饭那一段，之后全是真按键', shows: '春韭、黄粱饭、一桌子人。碗、锅、酒壶都是真摆在桌上的东西，热气也是。', setup: enter({ ch: 'ch6b', flags: { w8_in: 1, w8_hall: 1 }, at: 't_me', era: 759, env: { time: 'night' }, node: 'w8_meal' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .6 }); await R.sec(1); } };
