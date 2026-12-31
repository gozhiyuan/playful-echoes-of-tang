// 外传 · 旗亭画壁。三个没钱的诗人躲在屏风后头听曲打赌；三十二年后，活到最后的那个回来结账。
// 玩法：听曲认诗 ting.js、拽袖子 xiu.js、侧光找刀痕 zhao.js、跟着尾音划一刀 hua.js。人声 voice.js（现合成）；地方 scene.js；剧情 story.story（开头列着所有 flag）；怎么想的 docs/V2/x_qiting.md。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
// 都是借来的身子：文件一到（models/<名>.glb），这里的 stand 自动让位
const MODELS = { qt_niangzi: { stand: 'tealady' }, qt_chl: { stand: 'peidi' }, qt_gao: { stand: 'villager_m' }, qt_zhi: { stand: 'cenxun' }, qt_gaolao: { stand: 'hanyu' }, qt_ji1: { stand: 'villager_f' }, qt_ji2: { stand: 'villager_f' }, qt_ji3: { stand: 'villager_f' }, qt_yue: { stand: 'boatman_young' }, qt_zhang: { stand: 'boatman' }, qt_bing: { stand: 'woodcutter' }, qt_shu: { stand: 'lishangyin' } };
const M = { chl: 'qt_chl', gao: 'qt_gao', zhi: 'qt_zhi', gaolao: 'qt_gaolao', shuang: 'qt_shuang', ji1: 'qt_ji1', ji2: 'qt_ji2', ji3: 'qt_ji3', yue: 'qt_yue', niang: 'huji', zhang: 'qt_zhang', niangzi: 'qt_niangzi', bing: 'qt_bing', shu: 'qt_shu' };
addArt({
  x_qiting_dao(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#d9c6a2', .95, 3); g.save(); g.fillStyle = '#6b4a36'; g.fillRect(0, 372, 300, 48); g.globalAlpha = .1; for (let i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#8a6a48' : '#fff6e0'; g.beginPath(); g.ellipse((i * 71) % 300, (i * 53) % 370, 40, 12, i, 0, 7); g.fill(); } g.globalAlpha = 1; const cut = (x, y, l, t) => { g.save(); g.translate(x, y); g.rotate(t); g.fillStyle = '#4a3020'; g.beginPath(); g.moveTo(-5, 0); g.quadraticCurveTo(6, l * .4, 0, l); g.quadraticCurveTo(-8, l * .5, -5, 0); g.fill(); g.strokeStyle = '#f6ead0'; g.lineWidth = 2; g.beginPath(); g.moveTo(3, 4); g.quadraticCurveTo(10, l * .4, 2, l - 3); g.stroke(); g.restore(); }; cut(84, 118, 128, -.04); cut(122, 126, 120, .05); cut(184, 120, 126, -.02); g.setLineDash([5, 7]); g.strokeStyle = '#8a6a48'; g.lineWidth = 2; g.beginPath(); g.moveTo(236, 124); g.lineTo(230, 244); g.stroke(); g.restore(); },
  x_qiting_jiao(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#e9dcc0', .95, 3); g.save(); g.fillStyle = '#7e2f22'; for (let i = 0; i < 5; i++) g.fillRect(10 + i * 68, 40, 8, 300); g.fillStyle = '#f3e8cd'; for (let i = 0; i < 4; i++) g.fillRect(20 + i * 68, 48, 56, 210); g.fillStyle = '#7e2f22'; g.fillRect(10, 40, 280, 9); g.fillRect(10, 256, 280, 9); g.fillStyle = '#86694c'; g.fillRect(0, 340, 300, 80); const foot = (x, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, 346, 17, 8, 0, 0, 7); g.fill(); g.fillRect(x - 9, 296, 14, 48); }; [['#4f7a5c', 42], ['#4f7a5c', 78], ['#7b7a72', 118], ['#7b7a72', 148], ['#9a7440', 190], ['#9a7440', 220]].forEach(([c, x]) => foot(x, c)); g.fillStyle = '#eef0f2'; for (const x of [250, 280]) { g.beginPath(); g.ellipse(x, 345, 18, 10, 0, 0, 7); g.fill(); g.fillStyle = '#5b7f9a'; g.fillRect(x - 12, 346, 24, 3); g.fillStyle = '#eef0f2'; } g.restore(); },
});
const at = (id, name, model, L) => L.map(([a, pose, cond, talk, era = 732]) => ({ id, name, model, ...({ shuang: { face: 'qt_shuang' }, niangzi: { face: 'qt_niangzi' } }[id] || {}), at: a, pose, era, ...(cond ? { if: cond } : {}), ...(talk ? { talk } : {}), wander: 0 }));
const F = 'flag.qt_feast', P2 = 'flag.qt_mid2', MID = 'flag.qt_mid', SAT = 'flag.qt_sat', IN = 'flag.qt_in';
export default {
  id: 'qiting', title: '旗亭画壁', poet: '王昌龄', year: '开元中，某年冬', place: 'changan', unlock: 'reach.ch5', lead: { ch: 'ch2', hear: '胡姬说，墙上三道杠，是写诗的打赌划的。', miss: '酒肆墙上有三道杠，你没问是谁划的。' }, back: { road: 'x_qiting_know', text: '那天，你没有问过那个梳双鬟的。' }, card: 'x_qiting_dao',
  blurb: '三个没钱的诗人躲在屏风后头，赌唱曲的姑娘会唱谁的诗。只有你知道谁赢。', models: { ...MODELS },
  dye: { qt_zhang: ['#5c6b52', '#8a5a34'], qt_gao: ['#8d8f94', '#4a4038'], qt_gaolao: ['#5d4470', '#c9a24e'], qt_ji1: ['#c9776a', '#e2b15a'], qt_ji3: ['#7f9a86', '#c8553a'], qt_yue: ['#6b5a7a', '#3a3034'], qt_bing: ['#8a7f6a', '#5a4a3c'] },
  props: {
    x_pao: (T, N) => N.mesh([[.36, .035, .28, '#8d8f94'], [.345, .03, .27, '#9a9ca1'], [.335, .03, .262, '#85878d']].map(([a, b, c, color], i) => N.box(a, b, c, { color, pos: [(i - 1) * .004, .018 + i * .032, 0], rot: [0, (i - 1) * .03, 0], jitter: .06 })).concat([N.box(.03, .008, .27, { color: '#4a4038', pos: [.02, .101, 0] }), N.box(.1, .01, .06, { color: '#6d6f76', pos: [-.09, .1, .09], rot: [0, .5, 0] })])),
    x_san: (T, N) => N.mesh([[0, 0, 0], [.018, .003, .008], [-.012, .003, .015]].map(([x, y, z]) => N.part(new T.TorusGeometry(.0095, .0042, 4, 14).rotateX(Math.PI / 2).scale(1, .5, 1), { color: '#a07a3c', pos: [x, y, z] }))),
    x_qian: (T, N) => N.mesh([[-.045, -.045], [.045, -.045], [-.045, .045], [.045, .045]].flatMap(([x, z], i) => [...Array(6)].map((_, j) => N.cyl(.031, .031, .01, { color: j % 2 ? '#a07a3c' : '#8a6a36', pos: [x + (j * 7 + i) % 3 * .0015, .006 + j * .011, z] }, 12)))),
  },
  scenes: { x_qiting: () => import('./scene.js') },
  def: {
    id: 'qiting', no: '外传', title: '旗亭画壁', sub: '开元中 · 某年冬 · 长安', scene: 'x_qiting', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'none', story, start: 'qt_start', reads: ['c2_liang'], models: [...new Set(Object.values(M))],
    v2: {
      eras: [732, 764], eraNames: { 732: '开元中，某年冬', 764: '广德二年冬' }, cg: {},
      sound: ({ g, w }) => { const f = g.state.flags, late = w.era === 764, sing = w.voice?.on || w.lute?.on; return { amb: late ? { wind_cloth: .34, kettle: .1 } : !f.qt_in ? { crowd_lantern: .12, wind_cloth: .22 } : { banquet: f.qt_feast ? .34 : sing ? .06 : .3, kettle: sing ? .12 : .24 }, mus: late && f.qt_seen ? ['wenyue', { base: .22 }] : null }; },
    },
    actors: [
      ...at('chl', '王昌龄', M.chl, [['f_a', 'drink', F], ['s_chl', 'sit', P2], ['bet_chl', 'idle', MID + ' && !flag.qt_ya', 'qt_bet'], ['bet_chl', 'idle', MID], ['s_chl', 'sit', SAT], ['counter_b', 'idle', IN, 'qt_chl0'], ['gate_a', 'idle']]),
      ...at('gao', '高适', M.gao, [['f_b', 'drink', F], ['s_gao', 'sit', P2], ['bet_gao', 'sit', MID, 'qt_gao1'], ['s_gao', 'sit', SAT], ['counter_c', 'idle', IN, 'qt_gao0'], ['gate_b', 'idle']]),
      ...at('zhi', '王之涣', M.zhi, [['f_c', 'drink', F], ['s_zhi', 'sit', P2], ['porch', 'idle', MID, 'qt_zhi1'], ['s_zhi', 'sit', SAT], ['counter_d', 'idle', IN, 'qt_zhi0'], ['gate_c', 'idle']]),
      ...at('niang', '胡姬', M.niang, [['f_z', 'idle', F], ['niang_b', 'crouch', MID, 'qt_niang1'], ['niang', 'idle', IN, 'qt_niang0'], ['in', 'shiver']]),
      ...at('qt_zhang', '掌柜', M.zhang, [['zhang', 'idle']]),
      ...at('shuang', '双鬟', M.shuang, [['f_n', 'sit', F], ['j4', 'sit', P2], ['shuang', 'idle', MID, 'qt_shuang'], ['j4', 'sit', SAT]]),
      ...at('qt_ji1', '唱曲的', M.ji1, [['j1', 'sit', SAT]]), ...at('qt_ji2', '唱曲的', M.ji2, [['j2', 'play', SAT]]), ...at('qt_ji3', '唱曲的', M.ji3, [['j3', 'sit', SAT]]), ...at('qt_yue', '伶官', M.yue, [['j5', 'sit', SAT]]),
      { id: 'donkey', name: '驴', model: 'donkey', at: 'donkey', pose: 'idle', era: 732, wander: 0 },
      ...at('gaolao', '高适', M.gaolao, [['keep_gao', 'idle', 'flag.qt_paper && !flag.qt_seen', 'qt_gao2', 764], ['late_gao', 'idle', '', '', 764]]),
      ...at('niangzi', '掌柜娘子', M.niangzi, [['keep', 'idle', '', '', 764]]), ...at('qt_bing', '老兵', M.bing, [['bing', 'sit', 'flag.qt_paper && !flag.qt_seen', 'qt_bing', 764], ['bing', 'sit', '', '', 764]]), ...at('shu', '抄书人', M.shu, [['shu', 'write', 'flag.qt_paper && !flag.qt_seen', 'qt_shu', 764], ['shu', 'write', '', '', 764]]),
    ],
    props: [
      { id: 'qt_hu', at: 's_seat+-.25,0,.1', if: `${MID} && !${F}`, model: 'wjug' }, { id: 'qt_pao', at: 's_seat+.3,0,.05', if: `${MID} && !${F}`, model: 'x_pao' },
      { id: 'qt_wan', at: 'shuang/R', if: `${MID} && !${P2}`, model: 'bowl' }, { id: 'qt_bing1', at: 'qt_bing/R', if: 'flag.qt_paper && !flag.qt_seen', model: 'bread' },
    ],
    hotspots: [
      { id: 'sit', at: 's_seat', r: 1.7, label: '到火盆边坐下', node: 'qt_sit', era: 732, if: 'flag.qt_in && !flag.qt_sat' },
      { id: 'wait', at: 's_seat', r: 1.5, label: '坐回去，等她唱', node: 'qt_wait', era: 732, if: 'flag.qt_mid && flag.qt_ya && !flag.qt_mid2' },
      { id: 'zhao', at: 'wall_b', r: 1.7, label: '举灯看墙', node: 'qt_zhaon', era: 764, if: 'flag.qt_paper && !flag.qt_seen' },
    ],
    gazes: [],
    goals: [
      { if: '!flag.qt_in', text: '三个人，一扇门' }, { if: '!flag.qt_sat', text: '到火盆边坐下', at: 's_seat' }, { if: '!flag.qt_mid', text: '听她们唱' }, { if: '!flag.qt_ya', text: '你押哪一边', at: 'bet_chl', actor: 'chl' }, { if: '!flag.qt_mid2', text: '等那个梳双鬟的', at: 's_seat' }, { if: '!flag.qt_late', text: '喝酒' },
      { if: '!flag.qt_paper', text: '他来结账' }, { if: '!flag.qt_seen', text: '墙上原来有东西', at: 'wall_b' }, { if: '', text: '把账结清' },
    ],
    sides: [{ id: 'x_qt_s1', title: '看雪的人', if: 'flag.qt_mid', done: 'flag.qt_z1 || flag.qt_mid2', text: '王之涣一个人站到檐底下去了。', at: 'porch_me' }, { id: 'x_qt_s2', title: '从凉州来的', if: 'flag.qt_paper', done: 'flag.qt_b1 || flag.qt_seen', text: '火边上有个老兵在烤饼。', at: 'bing_me' }, { id: 'x_qt_s3', title: '记旧事的人', if: 'flag.qt_paper', done: 'flag.qt_w1 || flag.qt_seen', text: '有个年轻人在记长安的旧事。', at: 'shu_me' }],
  },
  modes: { x_qt_ting: () => import('./ting.js'), x_qt_xiu: () => import('./xiu.js'), x_qt_zhao: () => import('./zhao.js'), x_qt_hua: () => import('./hua.js') },
  cast: {
    chl: { name: '王昌龄', model: M.chl, portrait: 'qt_chl', alive: '约698—约757', side: 'qiting', bio: '字少伯。进士出身，做过校书郎、江宁丞、龙标尉。七言绝句写得好，人称“诗家夫子”。爱当裁判，裁到自己头上就多算一道。' },
    gao: { name: '高适', model: M.gao, portrait: 'qt_gao', alive: '约700—765', side: 'qiting', bio: '字达夫。二十岁到长安求官，没有求着，回宋州种了好些年地。话少，数字记得清。这一天，袖子里一文钱也没有。' },
    zhi: { name: '王之涣', model: M.zhi, portrait: 'qt_zhi', alive: '688—742', side: 'qiting', bio: '字季凌，绛州人。做过衡水主簿，叫人说了坏话，不干了。写过很多诗，留下来六首。嗓门大。' },
    shuang: { name: '双鬟', model: M.shuang, portrait: 'qt_shuang', alive: '开元年间', side: 'qiting', bio: '故事里没有写她的名字，只写了她的发式。四个人里头，她最后一个唱。' }, qt_zhang: { name: '掌柜', model: M.zhang, portrait: 'boatman', side: 'qiting', bio: '酒肆的掌柜。诗不收。' },
    gaolao: { name: '高适', model: M.gaolao, portrait: 'qt_gaolao', alive: '约700—765', side: 'qiting', bio: '三十二年以后。做过节度使，封了渤海县侯。来结一壶酒的账。' }, niangzi: { name: '掌柜娘子', model: M.niangzi, portrait: 'qt_niangzi', alive: '广德年间', side: 'qiting', bio: '在一面旧墙底下搭了个草棚子卖酒。替人看着一只瓦罐。' }, qt_bing: { name: '老兵', model: M.bing, portrait: 'woodcutter', alive: '广德年间', side: 'qiting', bio: '从凉州走回来的，走了四个月。会唱一支曲子，不知道是谁写的。' }, shu: { name: '抄书人', model: M.shu, portrait: 'lishangyin', alive: '广德年间', side: 'qiting', bio: '在记长安的旧事。记得很勤，名字老是写错。' },
  },
  memos: {
    x_qiting_yet: { who: 'chl', short: '有一首，他说想不起来', line: '有个人看我的眼神，像是知道我明天写什么。' }, x_qiting_o: { who: 'zhi', short: '你先告诉他了', line: '六首。够了。省纸。' },
    x_qiting_bill: { who: 'gaolao', short: '账结清了', line: '十一壶。我说是九壶，他也没有帮我说话。' }, x_qiting_blank: { who: 'gaolao', short: '那一道还空着', line: '空着。他就还欠我们一刀。' }, x_qiting_long: { who: 'gaolao', short: '他替王之涣划了一道', line: '比那两道都长。气死他们。' }, x_qiting_robe: { who: 'gaolao', short: '你赢走一件袍子', line: '那天跑回去，跑到一半，不冷了。' },
  },
  roads: {
    x_qiting_bill: { ch: 'x_qiting', text: '三个人里活到最后的那个，回来结了账。', hint: '下小雪，三个人，一壶赊来的酒。' }, x_qiting_told: { ch: 'x_qiting', hidden: true, text: '你先告诉了他。曲子唱起来的时候，他只“哦”了一声。', hint: '檐底下那个人，嗓门小了一半。' },
    x_qiting_know: { ch: 'x_qiting', hidden: true, again: true, text: '屏风底下八只脚，那边早就看见了。她们也在打赌。', hint: '再来一回，去问问那个梳双鬟的。' },
  },
  askpoem: {
    x_qiting: {
      poet: 'chl', face: 'qt_chl', open: '问吧。我这个人，最喜欢人家问我的诗。', close: '没有了？再想想。总还有不懂的。',
      asks: [
        { id: 'wu', q: '是“夜入吴”，还是“夜入湖”？', about: [[0, 0, 7]], node: [
          { who: 'chl', expr: 'normal', t: '哪个写着“湖”？' }, { who: 'me', t: '有的书上。还有写“寒雨连天”的。' }, { who: 'chl', expr: 'normal', t: '……都是雨，都到了，都是夜里。' },
          { choose: [{ t: '“吴”大。一整片地方都在下雨。', node: [{ who: 'chl', expr: 'smile', t: '这个人懂。那就“吴”。' }] }, { t: '“湖”看得见。', node: [{ who: 'chl', expr: 'normal', t: '夜里，下着雨，你看得见湖？' }] }] }],
          src: [{ tag: '史', t: '这首诗的第一句，各本不同。《集异记》里歌女唱的、今天课本用的，是“寒雨连江夜入吴”；《全唐诗》一系的本子，有作“寒雨连天夜入湖”的。', from: '《全唐诗》异文；薛用弱《集异记》（据通行本）' }] },
        { id: 'xin', q: '为什么要洛阳的亲友问起你？', about: [[2, 0, 7], [3, 0, 7]], node: [
          { who: 'chl', expr: 'normal', t: '我让人贬了。洛阳那边，话传得不好听。' }, { who: 'me', t: '说你什么？' }, { who: 'chl', expr: 'normal', t: '说我不拘小节。小节是什么，他们又不肯说。' },
          { choose: [{ t: '所以“一片冰心”是替自己辩。', node: [{ who: 'chl', expr: 'smile', t: '辩？辩就输了。我就是托人带句话：我还是那样。' }] }, { t: '他们要是不问呢？', node: [{ who: 'chl', expr: 'normal', t: '……你这个人，跟达夫一样，不会聊天。' }] }] }],
          src: [{ tag: '史', t: '史书说王昌龄“不护细行，屡见贬斥”，具体什么事没有写。这首诗通行系在他做江宁丞的时候，辛渐从润州渡江北上去洛阳，他送到芙蓉楼。', from: '《旧唐书·文苑传》，据转引；系年据今人年谱，据转引' }] },
        { id: 'lou', q: '芙蓉楼在哪儿？', about: [[1, 0, 7]], node: [
          { who: 'chl', expr: 'normal', t: '润州。城西北，靠着江。' }, { who: 'me', t: '有个地方说，在你后来去的龙标。那儿也有一座芙蓉楼。' }, { who: 'chl', expr: 'normal', t: '龙标？我怎么会去那种地方？' }, { who: 'narr', t: '我没有接话。' }],
          src: [{ tag: '疑', t: '芙蓉楼旧址通行说法在润州（今江苏镇江）。湖南洪江黔城也有芙蓉楼，因为王昌龄后来贬作龙标尉，当地纪念他。诗里说“入吴”“楚山”“洛阳”，多数人认为是镇江那一座。', from: '《元和郡县图志》记润州芙蓉楼，据转引' }] },
      ],
    },
  },
  codex: {
    x_qt_jiyi: { title: '旗亭画壁', type: '疑', text: '故事见唐人薛用弱的《集异记》，离开元年间已经有八九十年。说的是天寒微雪，三位诗人到旗亭赊酒，碰上梨园伶官会宴，躲在一边拥着炉火听，约定谁的诗入歌多就算谁赢。王昌龄两首，高适一首。王之涣指着最好的那个双鬟说，她要是不唱我的，我终身不跟你们争。唱出来果然是。他就笑那两个：“田舍奴，我岂妄哉！”屏风、刀子、按手印、谁活到最后谁结账，都是本篇的虚构。', src: '薛用弱《集异记》，据通行本转述，未核善本' },
    x_qt_nianfen: { title: '年月对不上', type: '疑', text: '明代的胡应麟就说过这个故事不可信，后来的人也一条一条对过。王昌龄《芙蓉楼送辛渐》，通行系在他任江宁丞的时候，约在开元末到天宝初，而王之涣天宝元年二月就去世了。高适哭的那位梁九，去世的年份也有争论。三个人能不能凑到一张桌子上，凑到一起的那天有没有这四首诗，都说不准。这里把年份挂在开元二十年前后，是为了跟这本书别处的说法接上，没有依据。', src: '胡应麟《少室山房笔丛》及今人考辨，据转引，未核原书' },
    x_qt_yiwen: { title: '唱出来的，和写下来的', type: '史', text: '歌女唱的四首，跟《全唐诗》里的字不全一样。唱“夜台何寂寞，犹是子云居”，集子里是“夜台今寂寞，独是子云居”；唱“强将团扇共徘徊”，集子里是“且将团扇暂裴回”。王之涣那首，《全唐诗》作“黄河远上白云间”，末句是“春光不度玉门关”；另一处收在乐府里，题作《出塞》，头一句是“黄沙直上白云间”，末句是“春风”。到底是黄河还是黄沙，吵到今天。高适那首本来二十四句，她们只唱头四句。', src: '《全唐诗》两处所收文本；薛用弱《集异记》，据通行本' },
    x_qt_yuegong: { title: '唱诗', type: '史', text: '唐代的歌手常把当时人写的绝句拿来配曲子唱，长诗就截四句。曲名是曲名，词是词：《凉州词》是一支从凉州传来的曲子，王翰填过，王之涣填过，别人也填过。王之涣的墓志是他同时代的人写的，据说上面有这样的话：他的诗“传乎乐章，布在人口”。所以别的都可能出于虚构，他的诗真的有人唱。双鬟和她的姐姐们也在打赌，是本篇的虚构。', src: '靳能撰王之涣墓志，据今人引文转引，未见拓本；王翰《凉州词》见《全唐诗》' },
    x_qt_zhang: { title: '一笔账', type: '演', text: '《集异记》里只说他们“贳酒小饮”，贳就是赊。后来谁付的钱，书上没有写。十一文一壶、十一壶、按手印，是本篇的虚构。', src: '薛用弱《集异记》，据通行本；余为本作虚构' },
    x_qt_gaoshi: { title: '诗人里头做官最大的', type: '史', text: '高适年轻时穷，在宋州种过地，也靠朋友接济。快五十岁才得了个封丘县尉，干了不久就辞了。安史之乱起来，他跟着哥舒翰守潼关，后来一路做到淮南、剑南的节度使，回长安任左散骑常侍，封渤海县侯。《旧唐书》说：“有唐已来，诗人之达者，唯适而已。”', src: '《旧唐书·高适传》，据转引' },
    x_qt_liangzhou: { title: '凉州没了', type: '史', text: '安史之乱时，河西的精兵调进内地去打仗，吐蕃一城一城地往东占。广德元年（763）十月，吐蕃人进过长安，待了十几天。广德二年（764），凉州陷落。从这一年起，差不多有一百年，“凉州词”里的凉州不在唐朝手里。', src: '《资治通鉴》广德元年、二年，据转引' },
    x_qt_si: { title: '三个人后来', type: '史', text: '王之涣，天宝元年（742）二月死在文安县尉任上，五十五岁，见他的墓志。王昌龄，晚年贬龙标尉，安史之乱里往家乡走，路过亳州，被刺史闾丘晓杀了，约在至德二载（757）前后。不久闾丘晓因为贻误军机，被张镐下令打死，临死求饶，说家里还有老人要养。张镐说，王昌龄的老人，谁来养？高适，永泰元年（765）正月死在长安。广德二年的冬天，离那时候没有几天了。', src: '靳能撰王之涣墓志；《新唐书·文艺传》；《旧唐书·高适传》。均据转引；王昌龄卒年诸说不一' },
    x_qt_ming: { title: '王涣之', type: '疑', text: '《集异记》的通行本子里，这位诗人的名字印作“王涣之”，前后两个字颠倒了。不知道是薛用弱写错的，还是后来抄的人抄错的。游戏里那个抄书人是虚构，写错的名字是真的。', src: '薛用弱《集异记》通行本，据转引' },
    x_qt_liu: { title: '六首', type: '史', text: '王之涣当年很有名，写的诗应当不少，留到今天的，《全唐诗》里只有六首：《登鹳雀楼》《送别》《凉州词二首》《宴词》《九日送别》。其中《登鹳雀楼》，也有别的书说不是他写的。', src: '《全唐诗》；《登鹳雀楼》作者异说见《国秀集》，据转引' },
  },
  poems: {
    x_qiting: { title: '芙蓉楼送辛渐二首 · 其一', author: '王昌龄', year: '约开元末至天宝初，江宁丞任上', en_title: 'Seeing Off Xin Jian at Lotus Tower, I', side: 'qiting', lines: ['寒雨连江夜入吴', '平明送客楚山孤', '洛阳亲友如相问', '一片冰心在玉壶'], en: ['Cold rain joined the river and came by night into Wu;', 'at daybreak I see you off. The hills of Chu stand alone.', 'If friends and kin in Luoyang ask about me,', 'say: one heart of ice, in a jar of jade.'], fact: '《全唐诗》一系的本子有作“寒雨连天夜入湖”的。', lie: '那天在酒肆里听见，他说想不起来是哪天写的。照年份，他还没有写。' },
    x_qt_changxin: { title: '长信秋词五首 · 其三', author: '王昌龄', year: '作年不详', en_title: 'Autumn Song of Changxin Palace, III', side: 'qiting', lines: ['奉帚平明金殿开', '且将团扇暂裴回', '玉颜不及寒鸦色', '犹带昭阳日影来'], en: ['Broom in hand at dawn, the golden hall swings open;', 'she takes her round fan and paces a while.', 'A face of jade is no match for the cold crow:', 'it still carries sunlight from Zhaoyang Palace on its wings.'], fact: '据《全唐诗》。“裴回”就是徘徊。《集异记》里唱作“强将团扇共徘徊”。', lie: '第三支曲子。他听到一半，嘴角就压不住了。' },
    x_qt_ku: { title: '哭单父梁九少府', author: '高适', year: '作年不详', en_title: 'Weeping for Liang the Ninth of Shanfu', side: 'qiting', lines: '开箧泪沾臆 见君前日书 夜台今寂寞 独是子云居 畴昔探云奇 登临赋山水 同舟南浦下 望月西江里 契阔多别离 绸缪到生死 九原即何处 万事皆如此 晋山徒峨峨 斯人已冥冥 常时禄且薄 殁后家复贫 妻子在远道 弟兄无一人 十上多苦辛 一官恒自哂 青云将可致 白日忽先尽 唯有身后名 空留无远近'.split(' '), en: ['I open the box and tears wet my breast:', 'here is the letter you sent the other day.', 'The house of night is quiet now;', 'only you live there, like Ziyun in his lane.', 'Once we went looking for strange clouds,', 'climbed high and wrote of hills and water,', 'shared a boat below the southern shore,', 'watched the moon in the western river.', 'So many partings, so long apart;', 'so closely bound, through life to death.', 'Where are the Nine Plains?', 'All things come to this.', 'The hills of Jin rise high for nothing;', 'the man himself has gone into the dark.', 'In life his pay was always thin;', 'in death his house is poorer still.', 'His wife and children are on a far road;', 'of brothers he had not one.', 'Ten petitions, and much bitterness;', 'one small post, and he would laugh at himself.', 'The blue clouds were almost in reach', 'when the white sun suddenly went down.', 'Only a name is left behind him,', 'left to no purpose, near and far.'], fact: '据《全唐诗》，二十四句。《集异记》里只唱头四句，“今寂寞，独是”唱作“何寂寞，犹是”。', lie: '王昌龄说，唱四句，只能算六分之一道。' },
  },
  cards: {
    x_qiting_dao: { name: '三道', cat: 'ren', mood: 'hao', ch: 'x', side: 'qiting', desc: '王昌龄两道，高适一道。还有一个人的，光顾着笑，忘了。' },
    x_qiting_jiao: { name: '八只脚', cat: 'ren', mood: 'jing', ch: 'x', side: 'qiting', desc: '屏风只挡到小腿。有一双鞋，她们没见过那种样子。' },
  },
};
