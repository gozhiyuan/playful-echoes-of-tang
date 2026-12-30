// 外传选一小段：直接进某一篇的某一节，读二十来秒
const enter = require('./_enter.cjs');
module.exports = ({ no, id, name, node, at, flags = {}, shows, secs = 22, hold = .7, pick }) => ({ title: `${no} 外传《${name}》`, max: secs + 6, start: '起点：调试直接进这篇外传的这一节，之后全是真按键', shows,
  setup: async (p) => { await enter({ ch: 'ch6' })(p); await p.evaluate(({ id, node, at, flags }) => { const g = __game, k = Object.values(g.book.encounters || g.book.packs || {}).find((x) => (x.id || x.def?.id || '').endsWith(id)); if (!k) throw new Error('没有外传 ' + id); g.runner.halt?.(); g.ui.endTalk(); g.ui.chapterCard = async () => {}; g.explore({ ...k.def, ...(node ? { start: node } : {}), ...(at ? { spawn: at } : {}), flags: { ...k.def.flags, ...flags } }); }, { id, node, at, flags }); await p.waitForFunction('__game.state._x&&__game.world&&__game.pl&&!__game._loading'); },
  run: async (R) => { await R.roll(); await R.read({ max: secs, hold, pick }); await R.sec(.8); } });
