// 小玩法一段：从进玩法前的那一节放起，真按键玩一遍，看完结果那几句话。keys 里是各玩法“像人那样”的按法，故意出一两回错
const save = require('./_save.cjs');
const hold = async (R, k, s) => { await R.p.keyboard.down(k); await R.sec(s); await R.p.keyboard.up(k); }, on = '!!__game.modeOn', live = (R) => R.g(on);
const press = async (R, s) => { if (!R.M) return hold(R, 'KeyE', s); await R.touchHold(s); };
const keys = {
  yinhe: async (R) => { await R.sec(2); for (let i = 0; i < 9 && await live(R); i++) { if (await R.g(() => [...document.querySelectorAll('.yh-a button')].some((e) => e.getClientRects().length))) { await R.sec(1.5); R.log('选第三个'); await R.key('Digit3'); await R.sec(1); continue; } await hold(R, i % 2 ? 'ArrowRight' : 'ArrowLeft', .4); R.log('按住，盯一滴'); await hold(R, 'KeyE', i ? 6 : 2.2); await R.sec(1); } },
  duiying: async (R) => { const K = ['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown']; for (let i = 0; await live(R); i++) await hold(R, K[i % 4], [1.6, .9, 1.3, .7][i % 4]), await R.sec(.5); },
  jingzuo: async (R) => { await R.sec(3); R.log('慢慢看'); await hold(R, 'ArrowRight', 1.4); await R.sec(3); await hold(R, 'ArrowLeft', 1.8); await R.sec(6); R.log('故意应一声'); await R.key('KeyE'); while (await live(R)) { await R.sec(4); await hold(R, 'ArrowRight', .5); } },
  beimoting: async (R) => { let k = 0; while (await live(R)) { if (!await R.until(() => !__game.modeOn || / now/.test(document.querySelector('.v2mode.cups')?.className || ''), 6)) continue; if (!await live(R)) break; if (++k === 4) { R.log('故意不接'); await R.sec(1.4); } await R.key('KeyE', .06); await R.until(() => !/ now/.test(document.querySelector('.v2mode.cups')?.className || ''), 2); } },
  jingniao: async (R) => { await R.sec(1.5); for (let i = 0; await live(R); i++) { if (i === 2) { R.log('故意一直爬'); await hold(R, 'KeyE', 4.5); R.log('火把来了，不动'); await R.sec(4.3); } else { await hold(R, 'KeyE', 1.2); await R.sec(.9); } } },
  rapids: async (R) => { for (let i = 0; await live(R); i++) { await R.sec(i ? 6 : 3); if (i < 3) { R.log('攥紧船帮'); await hold(R, 'KeyE', 1.8); R.log('松手'); } } },
  overboard: async (R) => { await R.sec(2); while (await live(R)) { await R.key('ArrowDown'); await R.sec(.7); await R.key('KeyE'); await R.sec(2.1); } },
  jiu: async (R) => { const ph = (x) => R.until(new Function(`return !__game.modeOn||__game.world._jiu?.ph==='${x}'`), 12); for (let i = 0; i < 7 && await live(R); i++) { if (!await ph('cut') || !await live(R)) break; /* 等卫八家那丛真能剪了才按 */ await R.sec(.5); if (i === 2) R.log('故意剪深'); await hold(R, 'KeyE', i === 2 ? 2.2 : 1); R.log('第 ' + (i + 1) + ' 丛'); await ph('say'); } },
  moon: async (R) => { while (await live(R)) { const ph = await R.g(() => __game.world._moon?.ph); if (ph === 'in') { await R.sec(3); await R.key('Space'); await R.sec(.7); } else { await hold(R, 'Space', 1.6); await R.sec(.9); } } },
  stroke: async (R) => { await R.sec(1); R.log('故意松早'); await hold(R, 'Space', .5); await R.sec(2); while (await live(R)) { await hold(R, 'Space', 3); await R.sec(.6); } },
  qiangshi: async (R) => { for (let i = 0; i < 4 && await live(R); i++) { await hold(R, i % 2 ? 'ArrowRight' : 'ArrowLeft', .8); await R.sec(3); } await R.key('KeyE'); await R.sec(1); } };
module.exports = ({ title, shows, mode, max = 45, pre = 14, hold: h = .35, mobile, pick, skip = 0, ...at }) => ({ title, max, mobile, shows, start: '起点：用一份真按键玩出来的存档，直接接到这一段；之后全是真按键', setup: save(at),
  run: async (R) => { if (skip) await R.read({ max: skip, hold: .05, pick, stop: on }); /* 铺垫太长的先快进，不进片子 */ await R.roll(); for (let i = 0; i < 3; i++) { await R.read({ max: pre, hold: h, pick }); if (await live(R)) { R.log('玩法开始 ' + await R.g('__game.modeId||""')); await keys[mode](R); R.log('玩法结束'); } else break; } await R.sec(1); } });
module.exports.keys = keys;
