const enter = require('./_enter.cjs');
module.exports = { title: '07 诗影选段：早发白帝城', max: 45, start: '起点：调试直接放片；选段从头放起，没有剪辑', shows: '影片在游戏里播放的样子（有字幕，没有操作界面）。声音是影片原来的音轨。', setup: enter({ ch: 'ch6', flags: { c6_met: 1, c6_boarded: 1 }, env: { time: 'night' } }),
  run: async (R) => { await R.g(() => { __game.cine('c6_baidi'); }); await R.sec(2); await R.until(() => !!document.querySelector('.cine'), 6); await R.roll(); await R.sec(45); } };
