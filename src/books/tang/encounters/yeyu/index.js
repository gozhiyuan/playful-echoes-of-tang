// 外传 · 夜雨寄北（李商隐）。写给谁、哪一年，学者至今没有定论；本作不替他说。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
import { addPoints, onFlags, sounds } from '../_kit.js';
import { room, blank, P0, POOL, LIFT } from './set.js';
const M = { li: 'lishangyin', she: 'villager_f', friend: 'villager_m' };
function setup(w, game) {
  const [x, z] = P0, y = 17 + LIFT, R = room(w), q = 3.5, sx = POOL[0] + Math.sin(q) * 3.1, sz = POOL[1] + Math.cos(q) * 3.1;
  addPoints(w, {
    x_yy_in: [-15.2, 26.2, 75], x_yy_edge: [x - .6, z + 1.9, 180], x_yy_edge2: [x - 1.5, z + 1.2, 140], x_yy_me: [x - 1.28, z, 90], x_yy_li: [x + 1.28, z, 270], x_yy_ta: [x - 1.28, z, 90], x_yy_desk: [x, z - .1, 0, y], x_yy_candle: [x + .5, z - .28, 0, y + .34],
    x_yy_out: [x - 3.6, z + 4.6, 140], x_yy_pool: [sx, sz, q * 57.3 - 180], x_yy_poolc: [...POOL, q * 57.3, 17.2], x_yy_vat: [-16.1, 37.6, 220], x_yy_vatc: [-17, 36.6, 40, 17.4], x_yy_draft: [x - 1.5, z - 1.1, 215], x_yy_draftc: [x - 1.9, z - 1.8, 30, y], x_yy_leave: [-14.6, 28.6, 10],
  });
  Object.assign(w.shots ||= {}, { 'x_yy_desk wide': [[-13.6, 19.1, 38.7], [-13.4, 18.15, 33.4], 46], 'x_yy_desk mid': [[-11.7, 18.55, 37], [-13.5, 18, 33.7], 46], 'x_yy_desk near': [[-13.3, 18.95, 35.75], [-13.3, 17.72, 34], 40], 'x_yy_draft near': [[-13.55, 18.8, 32.3], [-14.9, 18.3, 33], 42], 'x_yy_poolc over': [[-7, 19.7, 35], [-9.2, 17.25, 29.7], 42], 'x_yy_yuan wide': [[-19.8, 19.1, 24.6], [-13.6, 18.1, 31.6], 48] });
  w.lamp(x + .5, y + .95, z - .28, 6.5, '#ffb866', 1.25);
  // 漏雨声：将来那一头没有雨，就停
  const au = sounds(game); let dt0 = 1, quiet = false; (w.api ||= {}).yyDrip = () => au.drip(4, .2); w.onUpdate((t, dt) => { if ((dt0 -= dt) < 0) { dt0 = .5 + Math.random() * .9; if (!quiet && !game.modeOn && !game.paused) au.drip(Math.random() * 5 | 0, .05); } });
  onFlags(w, game, (f) => { quiet = !!f.yy_future; const win = !!(f.yy_future || f.yy_window); R.F.visible = win; R.to = f.yy_w1 ? .19 : 0; });
  w.api.yyBlank = () => { for (const k of ['she', 'friend']) blank(w.actors.get('ta_' + k), game.state.flags.yy_warm); };
}
addArt({
  x_xichuang(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#26323f', .78, 3); b.soft(b.blob(168, 262, 120, 120, .2), '#e6a552', .55, 34); g.save(); g.fillStyle = 'rgba(246,226,176,.88)'; g.fillRect(74, 92, 152, 178); g.strokeStyle = 'rgba(58,38,30,.9)'; g.lineWidth = 7; g.strokeRect(74, 92, 152, 178); g.lineWidth = 2.6; g.beginPath(); for (let i = 1; i < 6; i++) { g.moveTo(74 + i * 25.4, 92); g.lineTo(74 + i * 25.4, 270); } for (let i = 1; i < 6; i++) { g.moveTo(74, 92 + i * 29.6); g.lineTo(226, 92 + i * 29.6); } g.stroke(); g.fillStyle = '#efe2c6'; g.fillRect(143, 296, 13, 62); g.fillStyle = '#ffd46a'; g.beginPath(); g.ellipse(149, 284, 6, 14, 0, 0, 7); g.fill(); g.strokeStyle = 'rgba(205,220,228,.35)'; g.lineWidth = 1.2; g.beginPath(); for (let i = 0; i < 46; i++) { const X = (i * 67) % 300, Y = (i * 113) % 400; g.moveTo(X, Y); g.lineTo(X - 5, Y + 24); } g.stroke(); g.restore(); },
});
const xin = (N, L) => N.mesh([N.box(.21, .004, .29, { color: '#f1e7cf' }), ...L.flatMap((n, c) => Array.from({ length: n }, (_, i) => N.box(.016 + (i * 5 + c) % 3 * .003, .002, .018, { color: '#3a332e', pos: [.075 - c * .046, .003, -.115 + i * .034] })))]);
export default {
  id: 'yeyu', title: '夜雨寄北', poet: '李商隐', year: '大中年间（847—858）', place: 'gorge', unlock: 'reach.ch7', lead: { ch: 'ch6', hear: '白帝城的积雨里，映着一扇点蜡烛的窗。', miss: '石阶的积雨里有一扇窗，你没有低头。' }, card: 'x_xichuang',
  blurb: '漏雨的亭子里有人写信。信上问归期，他写的是归期以后。', models: M,
  def: {
    id: 'yeyu', no: '外传', look: 'v2', title: '夜雨寄北', sub: '大中年间 · 秋 · 巴山', scene: 'gorge', variant: null, spawn: 'x_yy_in', time: 'night', weather: 'rain', music: 'none', story, start: 'yy_start', setup, models: Object.values(M),
    actors: [
      { id: 'li', name: '李商隐', model: M.li, at: 'x_yy_li', pose: 'sit', if: '', talk: 'yy_li' },
      ...['she', 'friend'].map((k) => ({ id: 'ta_' + k, name: '那个人', model: M[k], at: 'x_yy_ta', pose: 'sit', if: `flag.yy_future && flag.x_yy_guess=='${k}'` })),
    ],
    props: [
      { id: 'yy_cd', at: 'x_yy_candle', if: '', model: 'x_candle' }, { id: 'yy_letter', at: 'x_yy_desk+0,.41,0', if: '!flag.yy_leak', model: 'xin0', scale: 1.3 },
      ...[[-.55, .1], [-.3, -.2], [.12, .2], [.42, .12], [-.62, -.22]].map(([a, b], i) => ({ id: 'yy_b' + i, at: `x_yy_desk+${a},.4,${b}`, if: '!flag.yy_leak', model: 'bowl' })), { id: 'yy_cup1', at: 'x_yy_desk+-.35,.41,.05', if: 'flag.yy_look || flag.yy_future', model: 'cup' }, { id: 'yy_cup2', at: 'x_yy_desk+.4,.41,.05', if: 'flag.yy_future', model: 'cup' },
      ...[[-.2, .5], [.3, .35], [.05, .8]].map(([a, b], i) => ({ id: 'yy_p' + i, at: `x_yy_draftc+${a},.02,${b}`, if: '!flag.yy_draft', model: 'zhituan', rot: i * 50 })),
    ],
    hotspots: [
      { id: 'pool', at: 'x_yy_pool', r: 2.6, label: '池水', node: 'yy_pool', if: 'flag.yy_look && !flag.yy_pool' }, { id: 'vat', at: 'x_yy_vat', r: 2.6, label: '缸', node: 'yy_vat', if: 'flag.yy_look && !flag.yy_vat' }, { id: 'draft', at: 'x_yy_draft', r: 1.9, label: '纸团', node: 'yy_draft', if: 'flag.yy_look && !flag.yy_draft' },
    ],
    gazes: [],
    goals: [
      { if: '!flag.yy_met', text: '进亭子躲躲雨', at: 'x_yy_edge', actor: 'li' }, { if: 'flag.yy_look && !flag.yy_pool', text: '池水涨到哪一级了？去数数', at: 'x_yy_pool' }, { if: 'flag.yy_look && !flag.yy_vat', text: '雨打在什么上头？顺着声音找', at: 'x_yy_vat' }, { if: 'flag.yy_look && !flag.yy_draft', text: '他写过哪些日子？架子底下有纸团', at: 'x_yy_draft' }, { if: '', text: '回去告诉他', at: 'x_yy_edge', actor: 'li' },
    ],
    sides: [],
  },
  props: {
    // 信纸：xin0 只写了五个字，xin1 写满四行；剪烛花的剪子；揉掉的纸
    xin0: (T, N) => xin(N, [5]), xin1: (T, N) => xin(N, [7, 7, 7, 7]),
    jianzi: (T, N) => N.mesh([...[-1, 1].flatMap((s) => [N.box(.012, .125, .004, { color: '#8d9496', pos: [s * .007, .1, s * .002], rot: [0, 0, s * .11] }), N.box(.009, .07, .005, { color: '#4a4644', pos: [s * .013, .012, s * .002], rot: [0, 0, s * -.32] }), N.part(new T.TorusGeometry(.021, .0045, 6, 14), { color: '#4a4644', pos: [s * .026, -.036, 0] })]), N.cyl(.005, .005, .012, { color: '#c9b27a', pos: [0, .042, 0], rot: [Math.PI / 2, 0, 0] }, 8)]),
    zhituan: (T, N) => { const g = new T.IcosahedronGeometry(.062, 2), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 1 + .22 * Math.sin(x * 97 + y * 61) * Math.cos(z * 83 - y * 47); p.setXYZ(i, x * k, y * k * .8 + .045, z * k); } g.computeVertexNormals(); return N.mesh([N.part(g, { color: '#e9dfc4', jitter: .12 })]); },
    x_candle: (T, N) => { const g = new T.Group(); g.add(N.mesh([N.cyl(.1, .12, .03, { color: '#4a3d35', pos: [0, .015, 0] }, 14), N.cyl(.022, .026, .3, { color: '#e9d9b4', pos: [0, .17, 0] }, 10)]), N.mesh([N.ball(.026, { color: '#ffd878', scale: [.75, 1.9, .75], pos: [0, .37, 0] }, 2)], N.solidMat({ emissive: 1 }))); return g; } },
  modes: { x_leak: () => import('./leak.js') },
  trials: { x_leak: { title: '接漏', place: 'gorge', scene: 'gorge', variant: null, at: 'start', time: 'night', weather: 'rain', desc: '屋顶漏了五处，碗只有一只。别让雨落在信上。', stars: ['接到雨小', '花了不到七处', '几乎没湿'], unit: '处', low: true, unlock: 'flag.x_yeyu_done' } },
  cast: { li: { name: '李商隐', model: M.li, portrait: M.li, alive: '约813—约858', side: 'yeyu', bio: '字义山，号玉谿生。一辈子在别人幕府里写公文，走了很多地方，写信问他哪天回去的人总也等不到。诗写得极美，也极不肯说清楚。许多首索性就叫《无题》。' } },
  codex: {
    x_yy_who: { title: '寄北，还是寄内', type: '疑', text: '南宋洪迈编《万首唐人绝句》，题目作《夜雨寄内》，“内”就是妻子；通行的李商隐诗集多作《夜雨寄北》，那可以是妻子，也可以是长安的朋友。清人冯浩主张寄内，也有学者依行踪认为写在妻子去世以后，是寄友人的。至今没有定论，本作不替他说。', src: '洪迈《万首唐人绝句》；冯浩《玉谿生诗集笺注》' },
    x_yy_wife: { title: '大中五年', type: '史', text: '李商隐的妻子王氏在大中五年（851）去世。那年稍后，他应柳仲郢之聘去东川梓州，路上遇雪，写道：“剑外从军远，无家与寄衣。”如果《夜雨寄北》写在这以后，西窗下就不会是她了。', src: '李商隐《悼伤后赴东蜀辟至散关遇雪》及《房中曲》；诸家年谱' },
    x_yy_ba: { title: '哪一座巴山', type: '疑', text: '“巴山”可以专指川陕之间的大巴山，也可以泛指巴蜀的山。诗里只说有山、有雨、有一口池子。有人说在梓州，有人说在夔峡一带。本作让这座漏雨的亭子落在三峡上口，只是取其中一说的方便。', src: '历代笺注' },
    x_yy_twice: { title: '写了两遍的雨', type: '史', text: '绝句只有二十八个字，一般避免重复。这首诗却把“巴山夜雨”原样写了两遍，“期”字也重了一回。头一次是眼前的雨，后一次是将来谈起的雨。同四个字，隔着一段还没有发生的时间。', src: '原诗' },
    x_yy_yan: { title: '灯那头的人', type: '演', text: '漏雨的亭子、倒扣的缸、纸团上的日子、灯那头没有脸的人，都是本作虚构。蜡烛倒是真的要剪：旧时烛芯不会自己烧尽，长了就结成烛花，火光变暗，得有人不时去剪。所以“剪烛”，说的是坐得很晚。', src: '本作虚构；剪烛为古代日用常识' },
  },
  poems: { x_yeyu: { title: '夜雨寄北', author: '李商隐', year: '大中年间，确年不详', en_title: 'Sent North on a Night of Rain', side: 'yeyu', lines: ['君问归期未有期', '巴山夜雨涨秋池', '何当共剪西窗烛', '却话巴山夜雨时'], en: ['You ask me when I will return: there is no date.', 'On Ba Mountain the night rain swells the autumn pool.', 'When shall we trim the candle together at the west window', 'and talk of this hour, of night rain on Ba Mountain?'], fact: '题目一作《夜雨寄内》。写给谁，写于何年，均有争议。', lie: '亭子其实漏了五处。石阶是别人替他数的。' } },
  cards: {
    x_louyu: { name: '漏雨', cat: 'shui', mood: 'qi', ch: 'x', side: 'yeyu', desc: '五处漏，一只碗。听久了，居然成调。' },
    x_guiqi: { name: '归期', cat: 'ren', mood: 'qing', ch: 'x', side: 'yeyu', desc: '写了好些个日子。划得最重的那个，写的是“快了”。' },
    x_xichuang: { name: '西窗', cat: 'ren', mood: 'jing', ch: 'x', side: 'yeyu', desc: '窗子先来了。墙没有来。' },
  },
};
