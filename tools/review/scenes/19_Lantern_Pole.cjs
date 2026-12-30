const enter = require('./_enter.cjs');
module.exports = { title: '19 挂灯', max: 60, start: '起点：调试直接进第二章挂灯那一段，之后全是真按键', shows: '小满踮脚挂灯，我扶着竹竿；指甲底下翘起一线，往上一掀，满街的灯和人都没了，剩一根裂了的竹竿、齐腰的草和烧剩的灯楼。', setup: enter({ ch: 'ch2', flags: { c2_lesson: 1, xiaoman_word: '月' }, at: 'pole', era: 743, extra: { hour: 1 }, env: { time: 'dusk' }, node: 'ch2_edge' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .7, pick: ['顺着往上'] }); await R.sec(1); } };
