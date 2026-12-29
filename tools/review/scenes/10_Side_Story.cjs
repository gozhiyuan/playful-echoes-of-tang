// 外传选段：SIDE=fengqiao（换一篇就换这个）。从外传的开头放起，读得比平常快一点
const enter = require('./_enter.cjs'), id = process.env.SIDE || 'fengqiao';
module.exports = { title: '10 外传选段：' + ({ fengqiao: '枫桥夜泊', qiting: '旗亭画壁', xuetao: '筹边楼', baixue: '白雪歌' }[id] || id), max: 60, start: '起点：调试直接进外传开头（平时从舆图或主线里的引子进），之后全是真按键', shows: '一篇外传的开头：人物、台词、选择、选完的反应。',
  setup: async (p) => { await enter({ ch: 'ch6' })(p); await p.evaluate((id) => { const g = __game, k = Object.values(g.book.encounters || g.book.packs || {}).find((x) => (x.id || x.def?.id || '').endsWith(id)); if (!k) throw new Error('没有外传 ' + id); g.runner.halt?.(); g.ui.endTalk(); g.explore(k.def || k); }, id); await p.waitForFunction('__game.state._x&&__game.world&&__game.pl&&!__game._loading'); },
  run: async (R) => { await R.roll(); await R.read({ max: 58, hold: 1.1 }); await R.sec(1.5); } };
