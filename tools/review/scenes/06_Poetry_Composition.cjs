const enter = require('./_enter.cjs');
module.exports = { title: '06 作诗', max: 60, start: '起点：调试直接进第六章夜泊作诗这一段，之后全是真点击', shows: '写一首自己的诗：选想说什么、起头、接句、炼字，最后李白说的话。选项不挑好的点，按顺序轮着点。', setup: enter({ ch: 'ch6', flags: { c6_met: 1, c6_boarded: 1, _haul: 1 }, images: ['yuan', 'gudeng', 'gusong', 'feiliu', 'huangniu', 'qianhen'], env: { time: 'night' }, node: 'ch6_verse' }),
  run: async (R) => { await R.sec(1.5); await R.roll(); await R.read({ max: 16, hold: .5, stop: () => !!document.querySelector('.cmp') }); await R.compose({ max: 34 }); await R.read({ max: 12, hold: .9 }); } };
