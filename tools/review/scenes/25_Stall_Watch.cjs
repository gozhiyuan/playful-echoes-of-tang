const enter = require('./_enter.cjs');
module.exports = { title: '25 守摊', max: 60, start: '起点：调试直接进第五章掀开草、看见正月十六的那一刻，之后全是真按键', shows: '草底下是十四年前的灯市。十岁的小满趴在摊子上睡着了，手里攥着个铜钱。走过去，把灯芯拨亮。', setup: enter({ ch: 'ch5', flags: {}, at: 'start', era: 743, env: { time: 'night' }, node: 'ch5_first743' }),
  run: async (R) => { await R.roll(); await R.read({ max: 34, hold: .6 }); await R.sec(.8); await R.walk('xm_me', { near: .7, max: 14 }); await R.sec(.4); await R.act(); await R.read({ max: 58 - R.t, hold: .7, pick: ['把灯芯拨亮'] }); await R.sec(1.2); } };
