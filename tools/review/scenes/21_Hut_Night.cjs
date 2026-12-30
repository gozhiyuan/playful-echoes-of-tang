const enter = require('./_enter.cjs');
module.exports = { title: '21 草堂夜话', max: 60, start: '起点：调试直接进第一章第三回，之后全是真按键', shows: '雪停了，草堂里点着灯。五十六岁的李白和宗氏、来请他出山的人，都在屋里真坐着、真说话。这一段以前是几张整屏插画。', setup: enter({ ch: 'ch1', flags: { c1_met: 1, c1_sc: 'v2' }, at: 'hide', era: 756, extra: { hour: 4 }, env: { time: 'dusk' }, node: 'ch1_v3' }),
  run: async (R) => { await R.roll(); await R.read({ max: 57, hold: .5 }); await R.sec(1); } };
