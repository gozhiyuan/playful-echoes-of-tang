const enter = require('./_enter.cjs');
module.exports = { title: '08 手机竖屏', mobile: true, max: 45, start: '起点：调试直接进第一章庐山脚下，之后全是触摸', shows: '竖屏 390×844：左手拖摇杆走，右手拖着转镜头，点按钮说话、选。', setup: enter({ ch: 'ch1', env: { time: 'day', music: 'lushan', paint: 0 } }),
  run: async (R) => { await R.sec(1); await R.roll(); await R.sec(1); await R.walk('granny', { near: 1.6, max: 16 }); await R.sec(.4); await R.act(); await R.read({ max: 24, hold: .8 }); await R.sec(1); } };
