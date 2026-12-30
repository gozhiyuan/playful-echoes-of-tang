const enter = require('./_enter.cjs');
module.exports = { title: '27 梦里飞过镜湖', max: 40, start: '起点：调试直接进第四章补篇“过湖”那一段，之后全是真按键', shows: '李白的梦：两个人踩着月光飞过镜湖，落地时水边有个老头在钓月亮。', setup: enter({ ch: 'ch4b', flags: { tm_sleep: 1, m_moon: 1 }, at: 'lake_me', era: 1, extra: { hour: 3 }, env: { time: 'night' }, node: 'tm_fly' }),
  run: async (R) => { await R.roll(); await R.read({ max: 34, hold: .7, pick: ['你慢点'] }); await R.sec(1.5); } };
