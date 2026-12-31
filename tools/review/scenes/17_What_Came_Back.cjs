const enter = require('./_enter.cjs');
module.exports = { title: '17 桌上多出来的东西', max: 50, start: '起点：调试直接进尾声早上，之后全是真按键', shows: '外婆的书旁边多了一本线装的书、一个小手卷、一叠信。书摊得开，里头就是玩家自己那本；手卷上是玩家写的诗。', setup: enter({ ch: 'ch8', flags: { c8_scroll: 1, c8_peel: 1, c8_keeps_on: 1, verse_ch1: ['空山不见人', '月照松间雪', '有客叩柴门', '灯花落未知'], verse_c6: ['大江流日夜', '孤舟听雨眠', '故人千里外', '酒冷不须添'], w8_in: 1 }, at: 'm_book', era: 2026, env: { time: 'dawn' }, node: 'ch8_keeps' }),
  run: async (R) => { await R.roll(); await R.read({ max: 46, hold: .8, pick: ['翻开', '解开', '看看那叠信', '放回去'] }); await R.sec(1); } };
