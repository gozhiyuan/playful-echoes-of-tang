// 外传 · 枫桥夜泊（张继）。一夜都在听：先哄睡一河的声音，再跟着钟撑船过河，最后自己去敲。
// 地方 scene.js；听 ../_ear.js；过河 pole.js；敲 bell.js；剧情 story.story（开头列着所有 flag）。人物模型都是借来的替身，换 M 就换人。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
const M = { zhang: 'peidi', boatman: 'boatman', snore: 'villager_m', niang: 'villager_f', granny: 'granny', soldier: 'soldier_tang', boy: 'fq_boy', monk: 'fq_master', song1: 'cenxun', song2: 'hezhizhang' };
addArt({
  x_yeban(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#1c2738', .82, 3); g.save(); g.strokeStyle = 'rgba(242,220,166,.5)'; for (let i = 0; i < 7; i++) { g.lineWidth = 2.4 - i * .26; g.globalAlpha = .85 - i * .1; g.beginPath(); g.ellipse(150, 176, 62 + i * 34, 20 + i * 15, 0, 0, 7); g.stroke(); } g.globalAlpha = 1; g.fillStyle = '#54624f'; g.beginPath(); g.moveTo(122, 176); g.bezierCurveTo(130, 158, 124, 92, 150, 88); g.bezierCurveTo(176, 92, 170, 158, 178, 176); g.closePath(); g.fill(); g.strokeStyle = 'rgba(214,206,160,.6)'; g.lineWidth = 2; for (const y of [120, 150, 164]) { g.beginPath(); g.moveTo(129, y); g.quadraticCurveTo(150, y + 6, 171, y); g.stroke(); } g.fillStyle = '#121826'; g.beginPath(); g.moveTo(70, 336); g.quadraticCurveTo(150, 362, 232, 334); g.quadraticCurveTo(214, 366, 150, 368); g.quadraticCurveTo(92, 366, 70, 336); g.fill(); g.beginPath(); g.ellipse(150, 336, 42, 20, 0, Math.PI, 0); g.fill(); g.fillStyle = '#ffce7a'; g.beginPath(); g.arc(206, 326, 4.5, 0, 7); g.fill(); g.restore(); b.soft(b.blob(206, 326, 26, 26, .2), '#e6a552', .4, 16); },
});
const piao = (T, N, dou) => { const g = [N.part(new T.LatheGeometry([[0, -.062], [.04, -.056], [.068, -.03], [.076, 0], [.071, 0], [.063, -.028], [.037, -.05], [0, -.055]].map((q) => new T.Vector2(...q)), 18).translate(0, 0, .19), { color: '#c4a468' }), N.cyl(.012, .017, .2, { color: '#b3935a', pos: [0, .004, .03], rot: [Math.PI / 2, 0, 0] }, 7)]; if (dou) for (let i = 0; i < 16; i++) { const a = i * 2.4, r = .013 * Math.sqrt(i); g.push(N.ball(.012, { color: i % 3 ? '#d9b45c' : '#c79f48', pos: [Math.cos(a) * r, -.018, .19 + Math.sin(a) * r] }, 1)); } return N.mesh(g); };
export default {
  id: 'fengqiao', title: '枫桥夜泊', poet: '张继', year: '天宝十五载（756）前后', place: 'suzhou', unlock: 'reach.ch5', lead: { ch: 'ch5', hear: '姓陈的捎话说，苏州半夜还有人敲钟。', miss: '有人从苏州捎了话来，你走了才到。' }, back: { road: 'x_fengqiao_stay', text: '那天夜里，你没有留在船上。' }, card: 'x_yeban',
  blurb: '一船人都睡了，有一个没有。半夜，对岸有人敲钟。', models: { fq_zhang: { stand: M.zhang }, fq_boy: { stand: 'child' }, fq_master: { stand: 'monk' } }, dye: { fq_zhang: ['#5f7388', '#23262e'] }, scenes: { x_fengqiao: () => import('./scene.js') },
  def: {
    id: 'fengqiao', no: '外传', title: '枫桥夜泊', sub: '天宝十五载 · 秋 · 苏州城外', scene: 'x_fengqiao', variant: null, spawn: 'start', time: 'night', weather: 'none', music: 'none', story, start: 'fq_start', models: [...new Set(Object.values(M))],
    v2: {
      eras: [756, 1083], eraNames: { 756: '今夜', 1083: '三百二十七年后，也是半夜' },
      cg: { x_fq_boat: { art: 'cg/x_fq_boat', focus: [.6, .5], focusP: [.3, .5, .76], how: 'push' }, x_fq_bell: { art: 'cg/x_fq_bell', focus: [.5, .4], focusP: [.22, .5, .78], how: 'pull' } },
      sound: ({ g, w }) => { const f = g.state.flags, s = w.era === 1083, q = f.fq_quiet && !f.fq_boat && !s; return { amb: s ? { boat: .45, night: .3, watch: .2 } : f.fq_home ? { boat: .5, river_near: .15 } : f.fq_land ? { night: .3, cricket: .2 } : { boat: q ? .16 : .42, night: q ? .1 : .28, cricket: q ? 0 : .2 }, mus: f.fq_poemed && !s ? ['kongshan', { base: .4 }] : f.fq_bet && s ? ['kongshan', { base: .35, gone: .3 }] : null }; },
    },
    actors: [
      { id: 'zhang', name: '张继', model: 'fq_zhang', face: 'zhangji', at: 'zhang', pose: 'sleep', era: 756, if: 'flag.fq_home && flag.fq_n==108', talk: 'fq_zhang', wander: 0 },
      { id: 'zhang', name: '张继', model: 'fq_zhang', face: 'zhangji', at: 'zhang', pose: 'sit', era: 756, talk: 'fq_zhang', wander: 0 },
      { id: 'boatman', name: '船家', model: M.boatman, at: 'boatman', pose: 'idle', era: 756, if: 'flag.fq_home', wander: 0 },
      { id: 'boatman', name: '船家', model: M.boatman, at: 'boatman', pose: 'sleep', era: 756, wander: 0 },
      { id: 'snore', name: '打鼾的客人', model: M.snore, at: 'snore', pose: 'sit', era: 756, if: 'flag.fq_home', wander: 0 },
      { id: 'snore', name: '打鼾的客人', model: M.snore, at: 'snore', pose: 'sleep', era: 756, talk: 'fq_snore', wander: 0 },
      { id: 'niang', name: '邻船的娘子', model: M.niang, at: 'niang', pose: 'sit', era: 756, wander: 0 },
      { id: 'granny', name: '渔婆', model: M.granny, at: 'fish', pose: 'sit', era: 756, wander: 0 },
      { id: 'soldier', name: '守桥的兵', model: M.soldier, at: 'soldier', pose: 'idle', era: 756, wander: 0 },
      { id: 'boy', name: '小和尚', model: M.boy, face: 'fq_boy', at: 'boy', pose: 'sleep', era: 756, if: 'flag.fq_rang', wander: 0 },
      { id: 'boy', name: '小和尚', model: M.boy, face: 'fq_boy', at: 'boy', pose: 'sleep', era: 756, talk: 'fq_boy1', wander: 0 },
      { id: 'master', name: '老和尚', model: M.monk, face: 'fq_master', at: 'pillar', pose: 'idle', era: 756, if: 'flag.fq_rang', wander: 0 },
      { id: 'song1', name: '圆脸客人', model: M.song1, at: 'song_a', pose: 'sit', era: 1083, wander: 0 },
      { id: 'song2', name: '瘦客人', model: M.song2, at: 'song_b', pose: 'sit', era: 1083, wander: 0 },
      { id: 'song_monk', name: '寺僧', model: M.monk, at: 'song_monk', pose: 'idle', era: 1083, wander: 0 },
    ],
    hotspots: [
      { id: 'ladle', at: 'ladle', r: 3, label: '磕船的东西', node: 'fq_ladle_n', era: 756, if: 'flag.fq_met && !flag.fq_ladle' },
      { id: 'clap', at: 'clap', r: 3.2, label: '那条渔船', node: 'fq_clap_n', era: 756, if: 'flag.fq_met && !flag.fq_clap' },
      { id: 'crow', at: 'crow', r: 3, label: '树上那一团', node: 'fq_crow_n', era: 756, if: 'flag.fq_met && !flag.fq_crow' },
      { id: 'door', at: 'village', r: 2.6, label: '草房的门', node: 'fq_door_n', era: 756, if: 'flag.fq_met && !flag.fq_door && !flag.fq_boat && !flag.fq_home' },
      { id: 'bridge', at: 'bridge', r: 3, label: '守桥的兵', node: 'fq_bridge', era: 756, if: 'flag.fq_ring && !flag.fq_bridge_ok && !flag.fq_home' },
      { id: 'skiff', at: 'skiff', r: 3, label: '小划子', node: 'fq_skiff', era: 756, if: 'flag.fq_bridge_ok && !flag.fq_boat' },
      { id: 'master', at: 'pillar', r: 2.2, label: '柱子后头', node: 'fq_master_n', era: 756, if: 'flag.fq_rang && !flag.fq_master' },
      { id: 'back', at: 'land', r: 2.4, label: '解开划子', node: 'fq_back', era: 756, if: 'flag.fq_rang && !flag.fq_home' },
      { id: 'stele', at: 'stele', r: 2.6, label: '碑', node: 'fq_stele', era: 1083, if: 'flag.fq_bet && !flag.fq_over' },
    ],
    props: [
      ...['R', 'L'].map((h) => ({ id: 'fq_mu' + h, at: 'granny/' + h, if: '!flag.fq_clap && !flag.fq_home', model: 'bangzi' })), { id: 'fq_wa', at: 'niang/L', if: '', model: 'babe', scale: .85 },
      { id: 'fq_xie', at: 'ladle_c+-.55,-.42,1.25,y', if: '!flag.fq_home', model: 'shoes', scale: .62 }, { id: 'fq_bei', at: 'ladle_c+-1.5,-.42,1.7,y', if: '!flag.fq_home', model: 'beidie' },
      { id: 'fq_bowl1', at: 'beans', if: '', model: 'bowl', scale: 1.7 }, { id: 'fq_bowl2', at: 'beans+.32,.06,.1,y', if: '', model: 'bowl', scale: 1.7 }],
    gazes: [],
    goals: [
      { if: '!flag.fq_met', text: '黑' }, { if: '!flag.fq_ladle || !flag.fq_clap || !flag.fq_crow', text: '站住，听。哪几样在响？' }, { if: '!flag.fq_ring', text: '回船上告诉他', at: 'zhang_me', actor: 'zhang' },
      { if: 'flag.fq_home && !flag.fq_songtime', text: '他还醒着么', at: 'zhang_me', actor: 'zhang' }, { if: '!flag.fq_home && !flag.fq_bridge_ok', text: '桥在东头。去对岸看看谁在敲钟', at: 'bridge' }, { if: '!flag.fq_home && !flag.fq_boat', text: '桥底下有条小划子', at: 'skiff' }, { if: '!flag.fq_home && !flag.fq_rang', text: '进寺里看看', at: 'boy', actor: 'boy' }, { if: '!flag.fq_home', text: '回船上去，跟张继对账', at: 'land' },
      { if: '', text: '岸上立了块碑', at: 'stele' },
    ],
    sides: [
      { id: 'x_fq_s1', title: '每九下，停一下', if: 'flag.fq_s1', done: 'flag.fq_awake', text: '卖漆的打鼾有数。等河上都静了，再去听一回。', at: 'snore_me' },
    ],
  },
  // 小道具：葫芦瓢（bean=1 里头盛着黄豆）、敲鱼的木头、一颗黄豆、刁斗、鱼
  props: {
    piao: (T, N) => piao(T, N, 0), piao_dou: (T, N) => piao(T, N, 1),
    bangzi: (T, N) => N.mesh([N.cyl(.021, .024, .27, { color: '#8a6a48', jitter: .2 }, 9), N.cyl(.019, .019, .275, { color: '#b99768' }, 9)]),
    dou1: (T, N) => N.mesh([N.ball(.017, { color: '#d9b45c' }, 2)]),
    diaodou: (T, N) => N.mesh([N.part(new T.LatheGeometry([[0, 0], [.085, .006], [.1, .05], [.1, .1], [.094, .1], [.092, .05], [.075, .016], [0, .012]].map((q) => new T.Vector2(...q)), 18).translate(0, -.1, -.34), { color: '#6c5f4a' }), N.cyl(.011, .013, .3, { color: '#5a4e3c', pos: [0, -.02, -.12], rot: [Math.PI / 2, 0, 0] }, 7), ...[0, 2.1, 4.2].map((a) => N.cyl(.008, .006, .06, { color: '#5a4e3c', pos: [Math.sin(a) * .06, -.125, -.34 + Math.cos(a) * .06] }, 5))]),
    beidie: (T, N) => N.mesh([0, 1, 2].map((i) => N.box(.62 - i * .02, .075, .42 - i * .015, { color: ['#6f7a74', '#8b8672', '#7a6f63'][i], pos: [0, .04 + i * .078, 0], rot: [0, (i - 1) * .04, 0], jitter: .2 }))),
    yu: (T, N) => N.mesh([N.ball(.05, { color: '#aeb9be', scale: [.5, 1, 2.4] }, 2), N.ball(.03, { color: '#8a979e', scale: [.25, 1.5, .9], pos: [0, 0, -.13] }, 1)]),
  },
  modes: { x_fq_pole: () => import('./pole.js'), x_fq_bell: () => import('./bell.js') },
  trials: { x_fq_pole: { title: '摸黑过河', place: 'suzhou', scene: 'x_fengqiao', variant: null, at: 'skiff', time: 'night', weather: 'none', desc: '月亮沉了。跟着钟声，把小划子撑到寺门口。', stars: ['到了', '没碰着几回苇子', '一回也没碰着'], unit: '回', low: true, unlock: 'flag.x_fengqiao_done' } },
  cast: { zhang: { name: '张继', model: 'fq_zhang', portrait: 'zhangji', alive: '生卒年不详', side: 'fengqiao', bio: '字懿孙，襄州人。天宝年间中了进士，不久长安陷落，他往东南走。后来在洪州管过几年钱粮。留下来的诗不多，二十八个字让他出了名。那一夜他没有睡着。' } },
  memos: {
    x_fengqiao_foot: { who: 'zhang', short: '你踩过他的脚', line: '有人踩了我一脚，坐下来，陪我听了一夜。' },
    x_fengqiao_plank: { who: 'zhang', short: '你踩响了那块板', line: '我说别踩。他偏要踩。一船人翻了个身。' },
    x_fengqiao_count: { who: 'zhang', short: '说好了回来对账', line: '有个人替我数过钟。' },
    x_fengqiao_n107: { who: 'zhang', short: '少敲了一下', line: '还差一下。我不急。' },
    x_fengqiao_n108: { who: 'zhang', short: '一百零八下，敲满了', line: '上船第五夜，我睡着了。' },
    x_fengqiao_n109: { who: 'zhang', short: '多出来的那一下', line: '多的那一下，我收着了。' },
    x_fengqiao_stay: { who: 'zhang', short: '你没有过河，陪他坐着', line: '原来都没睡。' },
  },
  roads: {
    x_fengqiao_107: { ch: 'x_fengqiao', text: '少敲了一下。有人等那一下，等到天亮。', hint: '数错一下，会怎样？' },
    x_fengqiao_108: { ch: 'x_fengqiao', text: '一百零八下，敲满了。他睡着了。', hint: '过河的时候，认真数一数。' },
    x_fengqiao_109: { ch: 'x_fengqiao', text: '多敲了一下。不是给庙里的。', hint: '绳子还在你手里。' },
    x_fengqiao_snore: { ch: 'x_fengqiao', hidden: true, text: '打鼾的那位没有睡。他打鼾，是为了让别人睡。', hint: '有一种声音，每九下停一下。' },
    x_fengqiao_master: { ch: 'x_fengqiao', hidden: true, text: '听不见的老和尚问：响么？', hint: '钟亭的柱子后头。' },
    x_fengqiao_stay: { ch: 'x_fengqiao', hidden: true, again: true, text: '没有过河。一河的人，一人一下，替那孩子敲满了。', hint: '这回不去了，行不行？' },
  },
  askpoem: {
    x_fengqiao: {
      poet: 'zhang', face: 'zhangji', open: '（他闭着眼）问吧。声音小点。', close: '……没有了？那我接着睡。',
      asks: [
        { id: 'yue', q: '月亮落了，乌鸦叫了，怎么又是“夜半”？天不是该亮了么？', about: [[0, 0, 4], [3, 0, 2]], node: [
          { who: 'zhang', expr: 'normal', t: '初几？' }, { who: 'me', t: '……初七八？半个月亮。' }, { who: 'zhang', expr: 'normal', t: '半个月亮，半夜就落。它不陪你熬到天亮。' },
          { choose: [
            { t: '那乌鸦呢？', node: [{ who: 'zhang', expr: 'normal', t: '它本来睡着。有人把它吵醒了。' }, { who: 'narr', t: '他睁开一只眼睛，看了看我。' }] },
            { t: '人家说你是天快亮才写的。', node: [{ who: 'zhang', expr: 'smile', t: '写，是天快亮写的。听，是半夜听的。' }, { who: 'zhang', expr: 'normal', t: '账不能记成同一笔。' }] } ] }],
          src: [{ tag: '疑', t: '有人从“月落乌啼”推出诗写在天将亮时，“夜半钟”是倒着追述的。也有人认为就是半夜：上弦月本来就在夜半前后落下。', from: '清黄生等人的读法；上弦月夜半而落是天文常识，用在这里是本作的推算' }] },
        { id: 'chou', q: '“对愁眠”，谁对着谁？', about: [[1, 0, 7]], node: [
          { who: 'zhang', expr: 'normal', t: '你昨晚坐在这儿。你说。' },
          { choose: [
            { t: '树和灯，对着你。', node: [{ who: 'zhang', expr: 'normal', t: '它们倒不愁。它们就是在那儿。' }, { who: 'zhang', expr: 'normal', t: '在那儿就够了。总得有个东西在那儿。' }] },
            { t: '树对着灯。没你什么事。', node: [{ who: 'narr', t: '他想了一会儿。' }, { who: 'zhang', expr: 'smile', t: '这个好。那我就能睡了。' }] } ] },
          { who: 'me', t: '可你明明没睡，怎么写了个“眠”？' }, { who: 'zhang', expr: 'normal', t: '躺着，闭着眼，数。旁人看着，就是眠。' }],
          src: [{ tag: '疑', t: '“对愁眠”历来有几种读法：树与灯伴着满怀愁绪的人入睡；人对着树与灯，怀愁不能睡；也有后出的传说把“愁眠”当作山名。最后一种没有可靠的早期依据。', from: '历代注本；山名说见后世地方传说' }] },
        { id: 'zhong', q: '有人会说，半夜没有人敲钟。', about: [[3, 0, 4]], node: [
          { who: 'zhang', expr: 'normal', t: '谁说的？' }, { who: 'me', t: '一位很有学问的人。三百年以后。' }, { who: 'zhang', expr: 'normal', t: '三百年以后，他不睡觉，跟我争这个？' },
          { choose: [
            { t: '争了一百多年。好些人替你作证。', node: [{ who: 'zhang', expr: 'smile', t: '那他们都听见了。' }, { who: 'zhang', expr: 'normal', t: '……替我谢谢那位没听见的。' }] },
            { t: '他觉得你是为了句子好听。', node: [{ who: 'zhang', expr: 'normal', t: '好听是好听。可它要是不响，我写什么？' }] } ] }],
          src: [{ tag: '史', t: '欧阳修说这一联“句则佳矣，其如三更不是打钟时”。后来叶梦得等人说，苏州的寺院确实半夜打钟。', from: '欧阳修《六一诗话》；叶梦得《石林诗话》' }] },
      ],
    },
  },
  codex: {
    x_fq_san: { title: '三更不是打钟时', type: '史', text: '北宋欧阳修在《六一诗话》里说，诗人有时贪求好句，道理讲不通，举的例子里就有“夜半钟声到客船”：句子是好，可三更不是打钟的时候。后来叶梦得在《石林诗话》里说，欧公大概没有到过吴中，如今苏州的山寺，确实半夜打钟。这桩小官司断断续续打了几百年。', src: '欧阳修《六一诗话》；叶梦得《石林诗话》（本作据转引，未能核对原书版本）' },
    x_fq_youren: { title: '还有谁听见过', type: '史', text: '替张继作证的人，搬出了不少唐人的句子：张继的朋友皇甫冉有“夜半隔山钟”，于鹄有“应听缑山半夜钟”，白居易有“半夜钟声后”，许浑有“月照千山半夜钟”。看来半夜的钟，不止响过一处。《南史》里还有个读书人丘仲孚，据说每晚读到半夜钟响才停。', src: '皇甫冉《秋夜宿严维宅》；于鹄《送宫人入道归山》；白居易《宿蓝溪对月》；许浑《寄题华严韦秀才院》，均见《全唐诗》。丘仲孚事据宋人诗话转引' },
    x_fq_bang: { title: '他到底中没中', type: '疑', text: '今天常听人说，张继落了榜，坐船回家，愁得睡不着。可是《唐诗纪事》等书说他登了天宝年间的进士，一般认为是天宝十二载（753）。两三年后安禄山起兵，长安陷落，不少读书人往东南逃。他路过苏州，多半是在那个时候。愁是有的，不像是因为落榜。也有人说他后来铨选没有选上，没有确证。', src: '计有功《唐诗纪事》；《新唐书·艺文志》' },
    x_fq_feng: { title: '江枫，还是江村', type: '疑', text: '宋人的记载里，这一句也有作“江村渔火对愁眠”的。清末俞樾给寒山寺重写诗碑，在碑阴写了一段话，说“江枫渔火”四个字很可疑，宋人旧本作“江村”。通行的本子还是“江枫”。本作收诗时用通行的字，把另一个字留给碑边上吵架的人。《全唐诗》的一种本子还作“江枫渔父”。', src: '龚明之《中吴纪闻》；俞樾寒山寺诗碑碑阴题记（据转引）' },
    x_fq_bridge: { title: '封桥', type: '疑', text: '流行的说法是，这座桥夜里封起来不许走，本名“封桥”，因为张继的诗才改写成“枫桥”。也有人说，早就两个字混着用。这一夜守桥的兵和他的困惑是本篇的虚构。', src: '地方志与通行说法，来历不一' },
    x_fq_temple: { title: '那时候叫寒山寺么', type: '疑', text: '寺里的旧说：原名妙利普明塔院，后来因为寒山子住过，改叫寒山寺。寒山子是什么时候的人，学者说法差得很远。张继那年，寺门上写的是哪几个字，没有人说得准。也有人把“寒山寺”读成“寒山里的一座寺”。', src: '姚广孝《寒山寺重兴记》等；今人考辨' },
    x_fq_108: { title: '一百零八下', type: '疑', text: '寺钟敲一百零八下，是后来通行的规矩，解释也不止一种：有的说合一年的月、节气与候，有的说一下去一样烦恼。唐代这座寺半夜敲几下，没有记载。拿黄豆数钟，是本篇的虚构。', src: '郎瑛《七修类稿》等后世记载' },
    x_fq_moon: { title: '月落的时辰', type: '疑', text: '月亮快落了，可以是天快亮，也可以是半夜，要看初几。初七初八的上弦月，正好在夜半前后落下去。照这样算，“月落”和“夜半”不打架。也有学者算过，认为那一声其实在后半夜。诗没有留下日子，两种都只是推算。', src: '上弦月升落为天文常识；用于此诗是本作推算。另有今人简锦松的计算，结论不同' },
    x_fq_wuti: { title: '乌啼', type: '疑', text: '乌鸦夜里也叫。受了惊，或者月亮忽明忽暗，一树都会乱起来。古乐府就有《乌夜啼》。苏州后来有乌啼山、乌啼桥，有人拿它们来解诗，多半是先有诗，后有地名。', src: '《乐府诗集》有《乌夜啼》；地名说出自后世' },
    x_fq_night: { title: '夜航船上的人', type: '演', text: '卖漆的客人、邻船的娘子、渔婆、守桥的兵、空村里从里头闩上的门，都是本篇的虚构。756年前后，北方人成批地往江南逃，是真的。他们夜里睡没睡着，史书没有写。', src: '本作虚构；士人南奔见两《唐书》及唐人诗文' },
    x_fq_year: { title: '哪一年的秋天', type: '疑', text: '这首诗没有写年月。一般放在安史之乱初起、张继避到吴越的那几年。本作取天宝十五载（756），也就是至德元载的秋天。最早收它的唐人选本《中兴间气集》里，题目作《夜泊松江》。', src: '高仲武《中兴间气集》（据转引）；诸家系年' },
    x_fq_cun: { title: '几处有新烟', type: '史', text: '张继在苏州还写过一首《阊门即事》：“耕夫召募逐楼船，春草青青万顷田。试上吴门窥郡郭，清明几处有新烟。”种地的人都征去当水兵了，田里长满了草。清明本该家家重新生火，他登上城门一看，冒烟的没有几家。', src: '张继《阊门即事》，见《全唐诗》' },
    x_fq_yan: { title: '看得见的声音', type: '演', text: '水上那一圈一圈的光，只有玩这个游戏的人看得见。声音在空气里一秒走三百多米，这里放慢了，好让你看清它从哪边来。', src: '本作虚构' },
  },
  poems: { x_fengqiao: { title: '枫桥夜泊', author: '张继', year: '天宝末至至德年间，确年不详', en_title: 'Night Mooring by Maple Bridge', side: 'fengqiao', lines: ['月落乌啼霜满天', '江枫渔火对愁眠', '姑苏城外寒山寺', '夜半钟声到客船'], en: ['The moon goes down, crows cry, frost fills the sky;', 'river maples and fishing lights face a sleepless sorrow.', 'Outside the walls of Gusu, from Cold Mountain Temple,', 'the midnight bell comes as far as the traveller’s boat.'], fact: '第二句一作“江村渔火”。唐人选本题作《夜泊松江》。半夜有没有钟，宋人争了很久。', lie: '那一夜，河上没睡的不止他一个。敲钟的人，他也没有写。' } },
  cards: {
    x_yuhuo: { name: '渔火', cat: 'ren', mood: 'jing', ch: 'x', side: 'fengqiao', desc: '一盏，不肯靠岸。寺里不点灯，点灯的是她。' },
    x_wuti: { name: '乌啼', cat: 'mu', mood: 'qi', ch: 'x', side: 'fengqiao', desc: '先飞了一只，然后是剩下的十只。' },
    x_yeban: { name: '夜半钟', cat: 'tian', mood: 'qing', ch: 'x', side: 'fengqiao', desc: '敲给没睡的人。没睡的人都以为，只有自己没睡。' },
  },
};
