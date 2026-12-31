// 外传 · 黄鹤楼。传说李白看见墙上的诗，说：眼前有景道不得。这一篇讲他写不出来的那一天。
// 玩法：对壁 dui.js（他说一样，你在墙上找一样）、拼壁 pin.js（掉下来的墙皮补回去）。墙 bi.js；地方 scene.js；剧情 story.story（开头列着所有 flag）；怎么想的 docs/V2/x_huanghe.md。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
// 借来的身子：文件一到（models/<名>.glb），这里的 stand 自动让位
const MODELS = { hh_jiang: { stand: 'boatman' }, hh_cui: { stand: 'cenxun' } };
const M = { li: 'libai_old', jiang: 'hh_jiang', cui: 'hh_cui' };
addArt({
  x_huanghe_gap(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#d8cfba', .95, 3); g.save(); g.strokeStyle = '#8d7f66'; g.lineWidth = 1.2; g.globalAlpha = .6; for (let i = 0; i < 7; i++) { let x = (i * 83) % 300, y = (i * 137) % 420; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += Math.cos(i * 2 + k) * 26; y += Math.sin(i * 1.3 + k * .8) * 22; g.lineTo(x, y); } g.stroke(); } g.globalAlpha = .8; g.fillStyle = '#3b342b'; g.textAlign = 'center'; g.font = '44px "EOT Kai",KaiTi,serif'; [...'昔人已乘'].forEach((c, i) => g.fillText(c, 212, 62 + i * 50)); g.fillText('去', 212, 372); [...'此地空余'].forEach((c, i) => g.fillText(c, 112, 62 + i * 50)); g.globalAlpha = 1; g.fillStyle = '#a98a5e'; g.beginPath(); g.moveTo(176, 232); g.lineTo(206, 224); g.lineTo(246, 236); g.lineTo(252, 288); g.lineTo(240, 330); g.lineTo(204, 338); g.lineTo(174, 322); g.lineTo(168, 276); g.closePath(); g.fill(); g.strokeStyle = '#5d4629'; g.lineWidth = 3; g.stroke(); g.fillStyle = 'rgba(247,247,243,.85)'; for (const [x, y, r] of [[200, 290, 17], [180, 306, 22], [150, 318, 28], [112, 332, 32], [66, 346, 38]]) { g.beginPath(); g.ellipse(x, y, r * 1.5, r * .55, -.1, 0, 7); g.fill(); } g.restore(); },
  x_huanghe_bi(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#dfe3e0', .95, 3); g.save(); g.fillStyle = 'rgba(120,140,145,.35)'; for (let i = 0; i < 7; i++) { g.beginPath(); g.ellipse(150 + (i % 2 ? 40 : -40), 90 + i * 34, 190, 12, 0, 0, 7); g.fill(); } g.fillStyle = '#bcb49f'; for (let i = 0; i < 7; i++) g.fillRect(0, 250 + i * 25, 300 - i * 18, 25), g.fillStyle = i % 2 ? '#bcb49f' : '#a9a18d'; g.fillStyle = '#4a5560'; g.beginPath(); g.moveTo(120, 292); g.quadraticCurveTo(112, 214, 150, 204); g.quadraticCurveTo(190, 212, 186, 292); g.closePath(); g.fill(); g.fillStyle = '#e7d3b8'; g.beginPath(); g.ellipse(151, 188, 17, 20, 0, 0, 7); g.fill(); g.fillStyle = '#e9e7e0'; g.beginPath(); g.ellipse(151, 173, 18, 10, 0, 0, 7); g.fill(); g.strokeStyle = '#6b4a30'; g.lineWidth = 4; g.beginPath(); g.moveTo(176, 262); g.lineTo(212, 232); g.stroke(); g.restore(); },
});
const at = (id, name, model, L) => L.map(([a, pose, cond, talk, era = 760]) => ({ id, name, model, at: a, pose, era, ...(cond ? { if: cond } : {}), ...(talk ? { talk } : {}), wander: 0 }));
export default {
  id: 'huanghe', title: '黄鹤楼', poet: '崔颢', year: '乾元三年春', place: 'wuchang', unlock: 'reach.ch7', lead: { ch: 'ch6', hear: '夜里有鹤叫了一声，往东去了。', miss: '那天夜里有只鹤往东去了，你没到水边。' }, back: { road: 'x_huanghe_cui', text: '墙上漏风的那一块，你没有站住听过。' }, card: 'x_huanghe_gap',
  blurb: '他答应了题诗，酒也喝了，坐在半截台阶上不肯上楼。上头那面墙，已经有人了。', models: { ...MODELS },
  dye: { hh_jiang: ['#a79a80', '#6d5a44'], hh_cui: ['#6f8fa6', '#3a3034'] },
  scenes: { x_huanghe: () => import('./scene.js') },
  def: {
    id: 'huanghe', no: '外传', title: '黄鹤楼', sub: '乾元三年 · 春 · 江夏', scene: 'x_huanghe', variant: null, spawn: 'start', time: 'day', weather: 'fog', music: 'none', story, start: 'hh_start', reads: ['truth'], models: [...new Set([...Object.values(M), 'crane'])],
    v2: {
      eras: [760, 735], eraNames: { 760: '乾元三年春', 735: '从前，某一年春' }, cg: {},
      sound: ({ g, w }) => { const f = g.state.flags, up = f.hh_up, dusk = w.timeName === 'dusk'; return { amb: w.era === 735 ? { river_near: .2, grass_birds: .3 } : { river_near: up ? (f.hh_ww ? .3 : .16) : .3, wind_cloth: up ? .08 : .16 }, mus: w.era === 735 || dusk ? ['wenyue', { base: .24 }] : null }; },
    },
    actors: [
      ...at('libai', '李白', M.li, [['wall_li', 'idle', 'flag.hh_pin', 'hh_li4'], ['li_w', 'idle', 'flag.hh_up && !flag.hh_dui', 'hh_dui0'], ['li_w', 'idle', 'flag.hh_dui', 'hh_li3'], ['li', 'sit', 'flag.hh_saw', 'hh_li2'], ['li', 'sit', '!flag.hh_met', 'hh_li1'], ['li', 'sit']]),
      ...at('jiang', '泥水匠', M.jiang, [['jiang_w', 'idle', 'flag.hh_pin', 'hh_jiang3'], ['jiang', 'sit', 'flag.hh_dui', 'hh_jiang2'], ['jiang', 'sit', '', 'hh_jiang1']]),
      { id: 'he', name: '黄的鸟', model: 'crane', at: 'he', pose: 'idle', era: 760, wander: 0 },
      ...at('hh_cui', '崔颢', M.cui, [['cui', 'idle', '', '', 735]]),
    ],
    hotspots: [
      { id: 'he', at: 'he_me', r: 2.4, label: '水边有只鸟', node: 'hh_he', era: 760, if: '!flag.hh_he && !flag.hh_up' },
      { id: 'wall', at: 'wall_me', r: 1.9, label: '看墙上的字', node: 'hh_wall', era: 760, if: 'flag.hh_met && !flag.hh_saw' },
      { id: 'pai', at: 'pai', r: 1.7, label: '墙背后的木牌', node: 'hh_pai', era: 760, if: 'flag.hh_met && !flag.hh_pai && !flag.hh_bu', pri: .1 },
      { id: 'win_n', at: 'win_n', r: 1.5, label: '推开北边的窗', node: 'hh_win_n', era: 760, if: 'flag.hh_dui && !flag.hh_wn && !flag.hh_pin' },
      { id: 'win_s', at: 'win_s', r: 1.5, label: '推开南边的窗', node: 'hh_win_s', era: 760, if: 'flag.hh_dui && !flag.hh_sdone && !flag.hh_pin' },
      { id: 'gap', at: 'gap', r: 1.3, label: '补那两个字', node: 'hh_gap', era: 760, if: 'flag.hh_pin && !flag.hh_bu' },
    ],
    props: [{ id: 'hh_bi', at: 'libai/R', if: '!flag.hh_ban', model: 'brush' }, { id: 'hh_shi', at: 'li', if: '!flag.hh_up', model: 'shi_shi' }, { id: 'hh_hu', at: 'li+.52,.1,.3,y', if: '!flag.hh_up', model: 'wjug' }, { id: 'hh_wan', at: 'jiang/L', if: '!flag.hh_up', model: 'bowl' }, { id: 'hh_tong', at: 'tong', if: '!flag.hh_let', model: 'huitong' }, { id: 'hh_tong', at: 'tong2', if: 'flag.hh_let', model: 'huitong' }],
    gazes: [],
    goals: [
      { if: '!flag.hh_met', text: '台阶上坐着一个人', at: 'li_me', actor: 'libai' }, { if: '!flag.hh_saw', text: '上楼，看那首诗还在不在', at: 'wall_me' }, { if: '!flag.hh_up', text: '下去告诉他', actor: 'libai', at: 'li_me' }, { if: '!flag.hh_dui', text: '到窗口去', actor: 'libai', at: 'li_w' }, { if: '!flag.hh_pin', text: '开开窗，或者跟他说句话', actor: 'libai', at: 'li_w' }, { if: '!flag.hh_bu', text: '还缺两个字', at: 'gap' }, { if: '', text: '天黑了' },
    ],
    sides: [{ id: 'x_hh_s1', title: '水边的鸟', if: '!flag.hh_up', done: 'flag.hh_he || flag.hh_up', text: '雾里有一只大鸟，黄的。', at: 'he_me' }, { id: 'x_hh_s2', title: '另外两扇窗', if: 'flag.hh_dui', done: '(flag.hh_wn && flag.hh_sdone) || flag.hh_pin', text: '北边一扇，南边一扇，都关着。', at: 'win_n' }],
  },
  // 小道具：搁平的笔、掉下来的墙皮、两文钱
  props: {
    bi_ping: (T, N) => N.mesh([N.cyl(.0055, .0055, .2, { color: '#a98a55', rot: [0, 0, Math.PI / 2], pos: [0, .008, 0] }, 8), N.cyl(.0085, .0015, .045, { color: '#26221f', rot: [0, 0, Math.PI / 2], pos: [-.122, .009, 0] }, 8)]),
    qiangpi: (T, N) => N.mesh([N.box(.15, .11, .022, { color: '#d9d0bb', rot: [0, 0, .2], jitter: .3 }), N.box(.09, .07, .024, { color: '#cfc4aa', pos: [.06, .05, 0], rot: [0, 0, -.4], jitter: .3 }), ...[[-.03, .02, .5], [.02, -.01, -.4], [.0, .03, 1.3]].map(([x, y, a]) => N.box(.05, .011, .026, { color: '#2a2521', pos: [x, y, 0], rot: [0, 0, a] }))]),
    // 湿石头：他坐的那一块是干的，四周一圈水印；灰桶；抹子（柄在后头）；一串钱
    shi_shi: (T, N) => N.mesh(Array.from({ length: 13 }, (_, i) => { const a = (i / 12 - .5) * 3.5, r = .78 + (i % 3) * .34; return N.part(new T.CircleGeometry(.34 + (i * 7 % 4) * .05, 14).rotateX(-Math.PI / 2).scale(1.15, 1, .8), { color: i % 2 ? '#7d7768' : '#8a8374', pos: [Math.sin(a) * r, .008 + i * .0012, Math.cos(a) * r], jitter: .1 }); })),
    huitong: (T, N) => N.mesh([N.cyl(.2, .16, .34, { color: '#80603f', pos: [0, .17, 0] }, 12), N.cyl(.175, .175, .02, { color: '#f0ebde', pos: [0, .335, 0] }, 12), ...[.08, .27].map((y) => N.cyl(.187 + y * .06, .184 + y * .06, .025, { color: '#5b4330', pos: [0, y, 0] }, 12)), N.part(new T.TorusGeometry(.19, .011, 6, 16, Math.PI).rotateX(.95), { color: '#6b5036', pos: [0, .33, 0] })]),
    mozi: (T, N) => N.mesh([N.cyl(.013, .015, .12, { color: '#6b4a32', rot: [Math.PI / 2, 0, 0], pos: [0, 0, -.06] }, 7), N.box(.075, .008, .17, { color: '#8d9490', pos: [0, -.012, .1] }), N.box(.06, .012, .09, { color: '#f0ebde', pos: [0, .0, .12], jitter: .1 })]),
    qianchuan: (T, N) => N.mesh([...Array.from({ length: 9 }, (_, i) => N.part(new T.TorusGeometry(.0105, .005, 5, 14).rotateX(Math.PI / 2 + (i % 2 ? .12 : -.1)), { color: i % 2 ? '#9a7a45' : '#8a6c3c', pos: [0, -.03 - i * .009, 0] })), N.cyl(.002, .002, .16, { color: '#7a3b2c', pos: [0, -.05, 0] }, 4)]),
    wen2: (T, N) => N.mesh([[-.012, 0], [.014, .004]].map(([x, y]) => N.part(new T.TorusGeometry(.0088, .0042, 5, 18).rotateX(Math.PI / 2).scale(1, .5, 1), { color: '#9a7a45', pos: [x, y, 0] }))),
  },
  modes: { x_hh_dui: () => import('./dui.js'), x_hh_pin: () => import('./pin.js') },
  cast: {
    hh_jiang: { name: '泥水匠', model: M.jiang, portrait: 'hh_jiang', alive: '乾元年间', side: 'huanghe', bio: '刷过四回黄鹤楼的墙。不认得字，认得墙。按墙算工钱。' },
    hh_cui: { name: '崔颢', model: M.cui, portrait: 'hh_cui', alive: '约704—754', side: 'huanghe', bio: '汴州人。开元年间中了进士，后来跟着军队到过东北边上。留到今天的诗四十来首，人人背得出的，是写在墙上的那一首。' },
  },
  memos: {
    x_huanghe_huang: { who: 'libai', short: '墙上补的是“黄鹤”', line: '那两个字是我写的，三回黄鹤里有一回算我的。' }, x_huanghe_bai: { who: 'libai', short: '墙上补的是“白云”', line: '白云是你说的，字是我写的。要吵架，找你。' }, x_huanghe_kong: { who: 'libai', short: '那两个字空着', line: '空着好。我在那座楼上，就这两个字没写坏。' },
    x_huanghe_nan: { who: 'libai', short: '南边那扇窗，他自己开的', line: '没有人问我回哪儿。墙问了。' },
  },
  roads: {
    x_huanghe_cui: { ch: 'x_huanghe', hidden: true, text: '墙皮底下那一层，他正写到第五个字。', hint: '墙补齐以后，那块缺口漏风。别急着写。' },
    x_huanghe_nan: { ch: 'x_huanghe', hidden: true, text: '南边那扇窗，你没有替他开。他自己去开了。', hint: '雾散了以后，还有一扇窗关着。' },
  },
  askpoem: {
    x_huanghe: {
      poet: 'hh_cui', face: 'hh_cui', open: '问。我写完了，闲着。', close: '就这些？那我洗手去了。',
      asks: [
        { id: 'bai', q: '到底是“黄鹤去”，还是“白云去”？', about: [[0, 0, 7]], node: [
          { who: 'hh_cui', expr: 'normal', t: '你们那儿，写的是哪个？' }, { who: 'me', t: '书上印的是黄鹤。旧抄本上多半是白云。' }, { who: 'hh_cui', expr: 'smile', t: '两个都有人背？' },
          { choose: [{ t: '黄鹤的人多。', node: [{ who: 'hh_cui', expr: 'normal', t: '那就三个黄鹤。听着像是在喊它。' }] }, { t: '白云的更早。', node: [{ who: 'hh_cui', expr: 'normal', t: '早的不一定对，多的也不一定对。你站在楼上往外看看，看见什么算什么。' }] }] }],
          src: [{ tag: '史', t: '唐人选唐诗的几种本子，和敦煌的抄卷，第一句都作“白云去”。“黄鹤去”元明以后渐渐多起来，清代的选本多用它，今天的课本也是。', from: '《国秀集》《河岳英灵集》、敦煌伯 3619 等，据今人论文转引' }] },
        { id: 'lv', q: '前四句不合律，怎么也算第一？', about: [[1, 0, 7], [2, 0, 7]], node: [
          { who: 'hh_cui', expr: 'normal', t: '谁排的第一？' }, { who: 'me', t: '宋朝一个人，姓严。' }, { who: 'hh_cui', expr: 'smile', t: '我不认得他。替我谢谢他。' }, { who: 'me', t: '前四句几个字翻来覆去，对仗也不对。' },
          { choose: [{ t: '是故意的么？', node: [{ who: 'hh_cui', expr: 'normal', t: '头一回不是。写到第二回，看见了，没有舍得改。' }] }, { t: '后四句又很规矩。', node: [{ who: 'hh_cui', expr: 'normal', t: '前头是跑过来的，后头是站住了。站住了，自然就规矩了。' }] }] }],
          src: [{ tag: '史', t: '南宋严羽说：“唐人七言律诗，当以崔颢《黄鹤楼》为第一。”前四句重字多，平仄、对仗都不守常规，历来有人说好，也有人说它不能算律诗。', from: '严羽《沧浪诗话》；余据历代诗评转引' }] },
        { id: 'chun', q: '是“芳草”，还是“春草”？', about: [[5, 0, 4]], node: [
          { who: 'hh_cui', expr: 'normal', t: '我去的时候是春天。' }, { who: 'me', t: '我们背的是芳草萋萋。' }, { who: 'hh_cui', expr: 'normal', t: '……是比我那个香一点。' }],
          src: [{ tag: '史', t: '唐人的几种选本多作“春草”，通行本作“芳草”。谁改的，什么时候改的，说法不一。', from: '据今人校勘文字转引' }] },
      ],
    },
  },
  codex: {
    x_hh_yanqian: { title: '眼前有景道不得', type: '演', text: '说李白登楼，看见崔颢的诗，说“眼前有景道不得，崔颢题诗在上头”，这个故事最早见于宋人的笔记，离他们两百多年了。《唐诗纪事》用的是“世传”两个字，说他后来因此写了《登金陵凤凰台》，要比个高下。元人写《唐才子传》，说他“无作而去”。这句话本来像是谁随口编的顺口溜。这里把它写成一句交差的托词，是本作虚构。', src: '胡仔《苕溪渔隐丛话》引《该闻录》；计有功《唐诗纪事》；辛文房《唐才子传》。均据转引，未核原书' },
    x_hh_baiyun: { title: '白云，还是黄鹤', type: '疑', text: '第一句，唐朝人选的几种诗集都作“昔人已乘白云去”，其中《国秀集》编成的时候，崔颢还活着。敦煌的一份抄卷也是“白云”。写成“黄鹤”，今天能看到的，是元明以后才多起来的。可是主张“黄鹤”的人也有话说：李白学这首诗写《鹦鹉洲》，一连用了三个“鹦鹉”。游戏里看见他写“白云”，是演的，不能当证据。', src: '《国秀集》《河岳英灵集》《又玄集》《才调集》、敦煌伯 3619 等，据今人论文转引，未见原卷' },
    x_hh_yingwu: { title: '鹦鹉，鹦鹉，鹦鹉', type: '疑', text: '李白的《鹦鹉洲》，头三句用了三回“鹦鹉”，第七句第八句的意思也跟崔颢那首对得上，历来都说是学它写的。通行的说法，写在乾元三年，也就是上元元年的春天，他遇赦以后回到江夏的时候。是不是从黄鹤楼跑下来写的，没有人知道。', src: '诗见《全唐诗》；系年据今人年谱，据转引' },
    x_hh_libai: { title: '三登黄鹤楼', type: '史', text: '李白在江夏写过一首长诗，里头说“一忝青云客，三登黄鹤楼。顾惭祢处士，虚对鹦鹉洲”。他写到黄鹤楼的诗有十来首，送孟浩然的那一首最有名。写楼本身的，一首也没有。没有写，跟墙上那首诗有没有关系，他没有说过。', src: '《经乱离后天恩流夜郎忆旧游书怀赠江夏韦太守良宰》，见《全唐诗》' },
    x_hh_chui: { title: '捶碎黄鹤楼', type: '史', text: '“我且为君捶碎黄鹤楼，君亦为吾倒却鹦鹉洲”，是李白真写过的，见《江夏赠韦南陵冰》，也是遇赦以后在江夏写的。后来还有两句更响的，“一拳捶碎黄鹤楼，一脚踢翻鹦鹉洲”，那是和尚的话。集子里另有一首《醉后答丁十八以诗讥余捶碎黄鹤楼》，明代的杨慎说是宋朝人假造的，清代注李白集的王琦不同意，到今天没有定论。', src: '《全唐诗》；杨慎《升庵诗话》、王琦注，据转引' },
    x_hh_louming: { title: '黄的鹤', type: '疑', text: '楼为什么叫黄鹤楼，唐朝人就有两种说法。一种说仙人子安骑黄鹤经过这儿；一种说费祎成了仙，骑着黄鹤回来，在这儿歇过脚。也有人说，不过是因为底下这块石头叫黄鹄矶。江边的鹤是白的灰的，没有黄的。泥里站黄了，是本篇的虚构。', src: '《南齐书·州郡志》；阎伯理《黄鹤楼记》引《图经》，据转引' },
    x_hh_shouju: { title: '四面开门的楼', type: '史', text: '五年以后，永泰元年（765），有个叫阎伯理的人写过一篇《黄鹤楼记》，说州城西南角上有这么一座楼，“重檐翼馆，四闼霞敞；坐窥井邑，俯拍云烟”。四闼，就是四面都开着门。唐朝的楼什么也没有留下，后来重修过很多回，今天的楼也不在原来的地方。楼里当中有没有一面墙，墙上有没有诗，都是本篇的虚构。', src: '阎伯理《黄鹤楼记》（《文苑英华》），据转引' },
    x_hh_cuihao: { title: '崔颢', type: '史', text: '汴州人，开元十一年前后中了进士，天宝十三载（754）去世。史书上只有几句话，说他有才，品行不大好，爱赌爱喝酒。他和李白是同时的人，两个人见没见过，没有记载。这首诗写在哪一年，也没有记载，只知道天宝三载编的诗选里已经有它了。游戏里把那天挂在开元年间，没有依据。', src: '《旧唐书·文苑传》《新唐书·文艺传》，据转引；登第年份诸书不一' },
  },
  poems: {
    x_huanghe: { title: '黄鹤楼', author: '崔颢', year: '天宝三载以前', en_title: 'Yellow Crane Tower', side: 'huanghe', lines: ['昔人已乘黄鹤去', '此地空余黄鹤楼', '黄鹤一去不复返', '白云千载空悠悠', '晴川历历汉阳树', '芳草萋萋鹦鹉洲', '日暮乡关何处是', '烟波江上使人愁'], en: ['The man of old has gone, riding the yellow crane;', 'all that is left here is Yellow Crane Tower.', 'Once gone, the yellow crane does not come back;', 'a thousand years, the white clouds drift for nothing.', 'Clear over bright water, each tree of Hanyang;', 'thick and fragrant, the grass on Parrot Isle.', 'The sun is going down. Which way is home?', 'Mist and waves on the river bring a man to sorrow.'], fact: '据通行本。唐人选本和敦煌抄卷，首句多作“昔人已乘白云去”，第六句多作“春草萋萋”。游戏里墙上写的是“春草”。', lie: '“何处是”是个问句。他问的时候旁边站着人，那个人答不上来。诗里没有写。' },
    x_hh_yingwu: { title: '鹦鹉洲', author: '李白', year: '通行系在上元元年（760）春，江夏', en_title: 'Parrot Isle', side: 'huanghe', lines: ['鹦鹉来过吴江水', '江上洲传鹦鹉名', '鹦鹉西飞陇山去', '芳洲之树何青青', '烟开兰叶香风暖', '岸夹桃花锦浪生', '迁客此时徒极目', '长洲孤月向谁明'], en: ['The parrot came, and crossed the waters of Wu;', 'the isle in the river has kept the parrot\'s name.', 'The parrot flew west, home to Mount Long;', 'how green, how green, the trees on the scented isle.', 'Mist opens on orchid leaves, the wind warm and sweet;', 'peach blossom lines the banks, the waves run brocade.', 'An exile at such an hour looks as far as eyes can go;', 'over the long isle, for whom does the lone moon shine?'], fact: '据《全唐诗》。首句一本作“鹦鹉东过吴江水”。', lie: '“徒极目”。他那天看的是南边，上水。那扇窗他关了一整天。' },
  },
  cards: {
    x_huanghe_gap: { name: '缺的两个字', cat: 'ren', mood: 'jing', ch: 'x', side: 'huanghe', desc: '昔人已乘。底下那两个，让长史就着汤喝了。' },
    x_huanghe_bi: { name: '半截台阶', cat: 'ren', mood: 'qing', ch: 'x', side: 'huanghe', desc: '往上是楼，往下是路。都还没有走错。' },
  },
};
