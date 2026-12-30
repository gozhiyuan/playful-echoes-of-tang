const enter = require('./_enter.cjs');
module.exports = { title: '15 茱萸', max: 60, start: '起点：调试直接进第三章“蒲团底下”那一段，之后全是真按键', shows: '辋川。蒲团底下压着五枝茱萸，王维的母亲念那首《九月九日忆山东兄弟》，问哪个字是说她的。蒲团拿在手里，茱萸递过来，她夹着蒲团走开。', setup: enter({ ch: 'ch3', flags: { c3_arrived: 1, c3_met_wang: 1, c3_peidi: 1, c3_pine_sat: 1 }, at: 'pine_seat', era: 744, extra: { hour: 2 }, env: { time: 'day' }, node: 'ch3_jiu' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .55, pick: ['亲', '写给您的'] }); await R.sec(1); } };
