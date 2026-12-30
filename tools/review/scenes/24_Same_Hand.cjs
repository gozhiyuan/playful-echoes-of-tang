const enter = require('./_enter.cjs');
module.exports = { title: '24 一般大的手', max: 60, start: '起点：调试直接进第六章白帝城夜里、火边那一段，之后全是真按键', shows: '五十九岁的李白说起三十四年前雾里的那一嗓子，挪过来拉住我的手，跟自己的比了比。看两个人伸手、手碰手、猫盘下来。', setup: enter({ ch: 'ch6', flags: { c6_night: 1 }, at: 'fire', era: 759, extra: { hour: 22 }, env: { time: 'night' }, node: 'ch6_echo' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .35 }); await R.sec(1); } };
