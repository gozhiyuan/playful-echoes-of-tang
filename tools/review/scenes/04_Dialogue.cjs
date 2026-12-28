const enter = require('./_enter.cjs');
module.exports = { title: '04 对话与选择', max: 60, start: '起点：调试直接进第六章清早，之后全是真按键', shows: '走到李白跟前说话：台词、大像、选项、选完之后的反应。读得比平常快一点。', setup: enter({ ch: 'ch6', flags: { c6_met: 1 }, at: 'n_pier' }),
  run: async (R) => { await R.sec(1); await R.roll(); await R.sec(1); await R.walk('libai', { near: 1.6, max: 12 }); await R.sec(.4); await R.act(); await R.read({ max: 46, hold: .8 }); await R.sec(1); } };
