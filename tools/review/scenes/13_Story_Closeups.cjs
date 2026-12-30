const enter = require('./_enter.cjs');
module.exports = { title: '13 剧情特写', max: 60, start: '起点：调试直接进第七章“把灯吹了”那一段（上回守过夜才有的隐藏段落），之后全是真按键', shows: '李白最后几夜里的一夜：灯一灭，月光照到床前，剧情特写在三维画面里展开、收回，接着是李白伸手去摸。看特写出没出来、字压没压住画。', setup: enter({ ch: 'ch7', flags: { c7_libai: 1, c7_xm: 1, tm_word: 1, c7_reply: 1, last_night: 'bed' }, at: 'bedside', era: 762, env: { time: 'night' }, node: 'ch7_deng' }), ready: '__game.actor("libai")',
  run: async (R) => { await R.roll(); await R.read({ max: 56, hold: .9, pick: ['是你'] }); await R.sec(1.5); } };
