// 诗影小样：FILM=c4_jiangjinjiu V=1 node tools/review/rec.cjs film <输出目录> --dry   （V 选第几种走法，见下表）
// 放的是剧情里的那一版（有短版就是短版），旗标照这一路的选择给。只用来看镜头，不出成片。
const enter = require('./_enter.cjs'), id = process.env.FILM || 'c4_jiangjinjiu', v = +(process.env.V || 0);
const T = {
  c0_open: ['ch0', [{ c0_lifted: true }]],
  c1_lushan: ['ch1', [{ told_line: true, c1_shoe: true }, { c1_waited: true, c1_shoe: true }]],
  x_huixiang: ['ch2', [{ c2_hz_home: true }]],
  c2_yuexia: ['ch2', [{ c2_danced: true, c2_jug: true, silence: 'mediated' }, { c2_danced: true, silence: 'asked' }]],
  c3_luzhai: ['ch3', [{ c3_deer: 'kept' }, { c3_deer: 'called' }]],
  x_weicheng: ['ch3', [{ ww_friend: 'guest' }]],
  c4_jiangjinjiu: ['ch4', [{ c4_remember: 'me', c4_hair: 'pulled', c4_coat: 'sell' }, { c4_remember: 'children', c4_hair: 'kept', c4_coat: 'keep' }]],
  c5_chunwang: ['ch5', [{ c5_dawn: true, c5_fire: 'lantern' }, { c5_dawn: true, burned: true }]],
  c6_baidi: ['ch6', [{ leave_word: '归' }, { leave_tree: 'tree' }]],
  c7_wenyue: ['ch8', [{ last_night: 'moon' }, { last_night: 'bed' }, { c8_dream: true }]],
}, [ch, ways] = T[id];
module.exports = { title: '诗影小样：' + id, max: 64, fps: +(process.env.FPS || 6), w: 640, h: 360, /* 只为看镜头：一秒推 6 格、小画面，慢机器上也几分钟一部。要正常录就 FPS=24 */ start: '起点：调试直接放片，旗标 ' + JSON.stringify(ways[v]), shows: '剧情里放的那一版。', setup: enter({ ch, flags: ways[v], body: process.env.BODY || 'm' }),
  run: async (R) => { await R.g((id) => { __game.cine(id); }, id); await R.sec(1); await R.until(() => !!document.querySelector('.cine'), 8); await R.roll(); for (let i = 0; i < 64; i++) { await R.sec(1); if (!await R.g(() => !!document.querySelector('.cine'))) break; } R.log('放完'); } };
