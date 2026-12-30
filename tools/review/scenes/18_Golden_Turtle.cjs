const enter = require('./_enter.cjs');
module.exports = { title: '18 贺知章的桌子', max: 60, start: '起点：调试直接进第二章，贺知章招手叫人坐下，之后全是真按键', shows: '上元夜的酒肆：坐下、解金龟、倒酒、碰杯。人物是新骨架，手里的东西都是真拿着。', setup: enter({ ch: 'ch2', flags: { c2_free: 1 }, at: 'seat', era: 743, extra: { hour: 5 }, env: { time: 'night' }, node: 'ch2_he_sit' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .6 }); await R.sec(1); } };
