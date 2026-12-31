const enter = require('./_enter.cjs');
module.exports = { title: '26 嵩山夜宴', max: 46, start: '起点：调试直接进第四章露台上那一段，之后全是真按键', shows: '元丹丘家的酒席散到露台上，李白、杜甫、岑勋都在。看几个人同桌的坐姿、眼神、手里的酒。', setup: enter({ ch: 'ch4', flags: { c4_met: 1, c4_met_dufu: 1, c4_feast: 1, c4_libai: 1, c4_dufu: 1 }, at: 'seat_me', era: 745, env: { time: 'night' }, node: 'ch4_feast' }),
  run: async (R) => { await R.roll(); await R.read({ max: 40, hold: .6 }); await R.sec(1); } };
