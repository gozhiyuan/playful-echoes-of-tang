const enter = require('./_save.cjs');
module.exports = { title: '52 手机逛长安', mobile: true, max: 32, start: '起点：真玩出来的存档，直接进第二章长安；之后全是触摸', shows: '竖屏：上元夜的街上走一段，人多、灯多，看摇杆、镜头、提示和按钮挤不挤。', setup: enter({ save: 'gongyue.ch1' }),
  run: async (R) => { await R.g(() => { __game.runner.halt?.(); __game.ui.endTalk(); }); await R.sec(.6); await R.roll(); await R.sec(.6); await R.walk('xiaoman', { near: 1.7, max: 12 }); await R.sec(.3); await R.act(); await R.read({ max: 16, hold: .5 }); } };
