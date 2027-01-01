// 章末：纸色盖上来 → 手卷 → 舆图点亮、小结、下一步 → 按“往下走”
const save = require('./_save.cjs');
module.exports = ({ title, shows, ch, to, mobile, max = 34, scroll = 15, ...at }) => ({ title, max, mobile, shows, start: '起点：一份真按键走完这一章的存档，从离开这一章那一刻放起', setup: save({ ...at, ch }),
  run: async (R) => { await R.g(() => { __game.runner.halt?.(); __game.ui.endTalk(); }); await R.roll(); await R.sec(.6); await R.g((to) => { __game.gotoChapter(to).catch((e) => console.error(e.stack)); }, to); let j = 0;
    while (!await R.until(() => !!document.querySelector('.cend'), 1)) { if (++j > 40) return R.log('章末那一页没出来'); if (j === scroll) { R.log('收起手卷'); await R.click('.juan-f button', '收起'); } }
    R.log('章末那一页'); await R.sec(8.5); await R.click('.cend .zm-go'); R.log('往下走'); await R.sec(3); } });
