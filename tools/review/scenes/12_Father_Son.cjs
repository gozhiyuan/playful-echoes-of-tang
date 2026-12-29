const enter = require('./_enter.cjs');
module.exports = { title: '12 伯禽回来', max: 60, start: '起点：调试直接进第七章“伯禽进门”那一段，之后全是真按键', shows: '当涂雪天，李白的儿子抱着药进门。三个选项里挑“把榻边的位子让给他”：台词、走位、李白抬手拍他的背。', setup: enter({ ch: 'ch7', flags: { c7_libai: 1, c7_xm: 1, tm_word: 1, c7_reply: 1 }, at: 'bedside', era: 762, env: { time: 'day' }, node: 'ch7_boqin' }), ready: '__game.actor("boqin_b")',
  run: async (R) => { await R.roll(); await R.read({ max: 56, hold: .9, pick: ['让给他'] }); await R.sec(1.5); } };
