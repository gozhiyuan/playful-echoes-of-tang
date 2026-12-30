const enter = require('./_enter.cjs');
module.exports = { title: '20 月下长桌', max: 60, start: '起点：调试直接进第七章的隐藏段落，条件都已摆成满足，之后全是真按键', shows: '隐藏段落。李白、王维、杜甫、贺知章、十岁的小满坐在一张长桌边；李白和王维中间隔一只杯子，谁也不看谁。', setup: enter({ ch: 'ch7', flags: { banquet: 1, c7_ink: 1, ww_friend: 'friend', c7_reply: 1, one_more_day: 1, silence: 'mediated' }, at: 'banq_me', era: 762, env: { time: 'night' }, node: 'ch7_table' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .5 }); await R.sec(1); } };
