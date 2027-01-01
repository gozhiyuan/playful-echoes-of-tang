// 第三章 空山（V2 长卷 'wangchuan'）。剧本 ch3_v2.story。开发时地址加 ?v2=ch3。
// 744 秋是默认层；揭开是 758：庄子已经舍作寺院，王维人在长安，偶尔回来坐坐。
// 能不能成朋友，由怎么待着决定，见剧本文件头的 c3_q1–c3_q6。
// 玩法 @mode jingzuo（modes/jingzuo_s.js）：坐着，看光走过来。result 'still' 坐住了 ｜ 'loud' 没坐住。都接得上。
// 给长卷：点位左右次序见 scrolls/wangchuan.js。
const D = '!flag.c3_poem';
export default {
  ready: true, id: 'ch3', no: '第三章', title: '空山', sub: '天宝三载 · 秋 · 辋川',
  scroll: 'wangchuan', scene: 'wangchuan', world: '3d', variant: null, spawn: 'start', time: 'day', weather: 'fog', music: 'none', battery: 24,
  start: 'ch3_start', paint: 'full', hours: 4, composePoet: 'wangwei', letters: ['wangwei', 'peidi'], juan: { to: 72, pics: ['cg/c3_deer', ["flag.ww_friend=='friend'", 'cg/c3_zhuli'], ["flag.ww_friend!='friend'", 'cg/c3_moss'], 'cg/c3_seat'] },
  actors: [
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'ww', pose: 'sit', era: 744, if: '!flag.c3_met_wang', talk: 'ch3_wangwei', wander: 0 },
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'ww', pose: 'sit', era: 744, talk: 'ch3_wangwei', wander: 0 },
    { id: 'peidi', name: '裴迪', model: 'peidi', at: 'peidi', pose: 'crouch', era: 744, if: 'flag.c3_met_wang', talk: 'ch3_peidi', wander: 0 },
    { id: 'woodcutter', name: '樵夫', model: 'woodcutter', at: 'woodcutter', pose: 'idle', era: 744, if: 'flag.c3_peidi', talk: 'ch3_woodcutter', wander: 0 },
    { id: 'cui', name: '老夫人', model: 'cui', at: 'pine_m', pose: 'sit', era: 744, if: 'flag.c3_met_wang && !flag.c3_pine_sat && hour>0', talk: 'ch3_pine', wander: 0 },
    { id: 'deer', name: '鹿', model: 'deer', at: 'deer', pose: 'idle', era: 744, if: 'flag.c3_deer_here && !flag.c3_deer', talk: 'ch3_moss', wander: 0 },
    // 758
    { id: 'monk_boy', name: '小和尚', model: 'monk_boy', at: 'monk', pose: 'idle', era: 758, talk: 'ch3_o_monk', wander: 0 },
    { id: 'deer2', name: '鹿', model: 'deer', at: 'gate3', pose: 'idle', era: 758, if: "flag.leave_gap=='open' && !flag.c3_poem", talk: 'ch3_o_fence', wander: 0 },
    { id: 'deer3', name: '鹿', model: 'deer', at: 'deer_b', pose: 'idle', era: 758, if: "flag.leave_gap=='open' && !flag.c3_poem", talk: 'ch3_o_fence', wander: 0 },
    { id: 'deer4', name: '鹿', model: 'deer', at: 'deer_c', pose: 'idle', era: 758, if: "flag.leave_gap=='open' && !flag.c3_poem", talk: 'ch3_o_fence', wander: 0 },
  ],
  hotspots: [
    { id: 'bridge', at: 'bridge', r: 1.8, era: 744, label: '木板桥', node: 'ch3_h_bridge', if: D },
    { id: 'stream', at: 'stream', r: 1.8, era: 744, label: '溪边', node: 'ch3_stream', if: 'flag.c3_met_wang && ' + D },
    { id: 'pine', at: 'pine', r: 1.8, era: 744, label: '老松', node: 'ch3_pine', if: 'flag.c3_met_wang && ' + D },
    { id: 'hut', at: 'hut', r: 1.6, era: 744, label: '竹里馆', node: 'ch3_h_hut', if: 'flag.c3_met_wang && ' + D },
    { id: 'bamboo', at: 'window', r: 1.5, era: 744, label: '一根竹鞭', node: 'ch3_bamboo', if: 'flag.c3_met_wang && ' + D },
    { id: 'fence', at: 'fence', r: 1.8, era: 744, label: '鹿柴', node: 'ch3_fence', if: D },
    { id: 'tracks', at: 'tracks', r: 1.4, era: 744, label: '湿泥', node: 'ch3_tracks', if: D },
    { id: 'moss', at: 'stone', r: 2.2, era: 744, label: '林中石头', node: 'ch3_moss' },
    // 758
    { id: 'o_stream', at: 'stream', r: 1.8, era: 758, label: '溪边', node: 'ch3_o_stream' },
    { id: 'o_pine', at: 'pine', r: 1.8, era: 758, label: '老松', node: 'ch3_o_pine' },
    { id: 'o_hut', at: 'hut', r: 1.8, era: 758, label: '佛堂', node: 'ch3_o_hut' },
    { id: 'o_fence', at: 'fence', r: 2, era: 758, label: '旧栅栏', node: 'ch3_o_fence' },
    { id: 'o_stone', at: 'stone', r: 2.2, era: 758, label: '林中石头', node: 'ch3_o_stone' },
  ],
  gazes: [{ image: 'kongshan', at: 'notch', y: 5, r: 1, era: 744, if: 'flag.c3_met_wang && ' + D, range: 16, node: 'ch3_got_kongshan' }],
  onEra: [{ era: 758, if: "flag.c3_fresh=='bamboo' || flag.c3_fresh=='gate'", node: 'ch3_see' }],
  goals: [
    { if: '!flag.c3_met_wang', text: '往竹林里走走。慢一点', at: 'ww', actor: 'wangwei', era: 744 },
    { if: '!flag.c3_peidi', text: '循着声音，把裴迪找回来', at: 'peidi', actor: 'peidi', era: 744 },
    { if: 'hour>0 && !flag.c3_poem', text: '找个地方坐坐。坐哪儿都行', at: 'ww', actor: 'wangwei', era: 744 },
    { if: '!flag.c3_poem', text: '日头低了。去林子里那块石头', at: 'stone', era: 744 },
    { if: 'flag.c3_poem', text: '跟他们道个别', at: 'bridge', era: 744 },
  ],
  sides: [
    { id: 's3_tracks', title: '另外半头鹿', if: 'flag.c3_peidi && !flag.c3_poem', done: 'flag.c3_tracks_told', text: '裴迪差一首《鹿柴》。栅栏那头的湿泥上，好像有点什么。', at: 'tracks' },
    { id: 's3_pine', title: '一百文', if: "flag.c3_pine=='asked' || flag.c3_pine=='known'", done: "flag.c3_pine=='done'", text: '樵夫收了三年钱，不砍一棵不想砍的树。去问问为什么。', at: 'pine' },
  ],
  needs: {
    points: ['deer_b', 'deer_c', 'start', 'stream', 'bridge', 'pine', 'pine_m', 'pine_seat', 'path', 'zhuli', 'cup', 'ww', 'hut', 'window', 'listen', 'qin', 'monk', 'fence', 'gate3', 'woodcutter', 'tracks', 'peidi', 'peidi_n', 'deer', 'seat_l', 'stone', 'seat_r', 'notch', 'cup2', 'deer_a', 'deer_s', 'deer_x'],
    panels: ['valley', 'zhuli', 'luzhai', 'moss'],
    cg: [],
    items: ['zhu', 'douzhou', 'jiangdie', 'sheet', 'inkstick', 'teapot', 'scroll', 'knife', 'purse', 'sapling', 'zhuyu', 'zhuyu_zhi', 'putuan', 'broom', 'qin'],
  },
  // 听山：when 是先后。say=自己过去的声音；ask=等人应一声的声音（应了，光就往回缩一缩）；ans=应了以后的回话
  lines: {
    jingzuo: [
      { who: 'wangwei', when: 'open', t: '看着就是。' },
      { who: 'peidi', when: 'ask1', t: '贾兄——！你那边有没有——！' },
      { who: 'peidi', when: 'ans1', t: '有还是没有——！什么叫“这边”——！' },
      { who: 'player', when: 'ask2', t: '有只蚊子，落在手背上。', btn: '拍它' },
      { who: 'player', when: 'ans2', t: '拍着了自己。整座林子都听见了。' },
      { who: 'woodcutter', when: 'ask3', t: '往右——！是羊——！' },
      { who: 'woodcutter', when: 'ans3', t: '……城里来的，别添乱——！' },
      { who: 'player', when: 'ask4', t: '我忽然想起一句话，很想现在就说。', btn: '说给他听' },
      { who: 'wangwei', when: 'ans4', t: '嗯。' },
      { who: 'wangwei', when: 'end', t: '……来了。' },
    ],
  },
  models: ['prop_qin', 'granny', 'child'],
  add: {
    props: (() => {
      // 平放在松针上的茱萸：梗、叶子、一簇红果子
      const zhi = (N, x, a, k = 1) => { const c = Math.cos(a), s = Math.sin(a), P = (u, v, y = 0) => [x + (u * c + v * s) * k, .014 + y, (v * c - u * s) * k]; return [N.tube([P(0, .13), P(.004, .02, .006), P(-.004, -.12, .004)], [.0045, .004, .003], { color: '#6b4a34' }, 6), ...[[1, .05], [-1, .01], [1, -.04], [-1, -.075]].map(([q, v], i) => N.ball(.03, { color: i % 2 ? '#5f7f3e' : '#4d6d36', pos: P(q * .03, v), rot: [0, a + q * .9, 0], scale: [.42, .14, 1.15] }, 2)), ...[[0, -.115], [.017, -.1], [-.016, -.098], [.007, -.083], [-.012, -.128], [.02, -.122]].map(([u, v], i) => N.ball(.0125, { color: i % 2 ? '#c5301f' : '#a82a20', pos: P(u, v, .008 + (i % 3) * .005) }, 2))]; };
      return { zhuyu_zhi: (T, N) => N.mesh(zhi(N, 0, .12), N.sharedMat()) };
    })(),
    models: { cui: { stand: 'granny' }, monk_boy: { stand: 'child' } },   // 还没有这两位的模型，先请人顶着
    cards: {
      zhuying: { name: '竹影', cat: 'mu', mood: 'jing', ch: 3, hidden: false, desc: '一竿一竿绿起来，绿到他袖子边上，停住。' },
      renyu: { name: '人语', cat: 'ren', mood: 'qi', ch: 3, hidden: false, desc: '山把吵架声还了回来，丢了几个字。' },
      luji: { name: '鹿迹', cat: 'mu', mood: 'jing', ch: 3, hidden: true, desc: '两瓣两瓣的，在这儿站了很久，看人走来走去。' },
      songzi: { name: '松子', cat: 'mu', mood: 'qing', ch: 3, hidden: true, desc: '三颗，搁在手心里，还是温的。' },
    },
    cast: {
      cui: { name: '老夫人', model: 'cui', portrait: 'cui', alive: '生卒不详', codex: false, bio: '王维的母亲，崔氏。信佛三十多年，穿粗布，吃素，爱山林清静。史书没有留下她的名字。' },
      monk_boy: { name: '小和尚', model: 'monk_boy', portrait: 'monk_boy', alive: '虚构', fict: true, codex: false, bio: '虚构。庄子舍作寺院以后来的，扫地，不爱背经。' },
      deer: { name: '鹿', model: 'deer', portrait: 'deer', alive: '虚构', fict: true, codex: false },
    },
    codex: {
      c3_shizhuang: { title: '施庄为寺', type: '疑', text: '王维上过一道表，请把山庄捐作寺院，说竹林果园都是亡母坐过、走过的地方。通行的说法是安史乱后，乾元元年前后。哪一年、是不是就是辋川这一处，学者有不同看法。寺里的小和尚是本作演绎。', src: '王维《请施庄为寺表》；《旧唐书·王维传》；今人考证诸说' },
      c3_zhuliguan: { title: '竹里馆', type: '史', text: '“独坐幽篁里，弹琴复长啸。深林人不知，明月来相照。”《辋川集》二十首之一。长啸不是喊叫，是撮口吹出长长的声音，魏晋人喜欢在山里这样做。那天晚上竹子外头站着一个人，是本作演绎。', src: '王维《辋川集·竹里馆》' },
      c3_jiuri: { title: '忆山东兄弟', type: '疑', text: '王维自注“时年十七”，那时他一个人在长安。“山东”是华山以东，他家在蒲州。他是长子，史书说他有四个弟弟，父亲大概死得早，“亲”字古书里多指父母。崔氏怎么读这首诗，没有人记过，是本作虚构。', src: '王维《九月九日忆山东兄弟》原注；《旧唐书·王维传》；《新唐书·宰相世系表》' },
    },
    poems: {
      c3_zhuliguan: { title: '竹里馆', author: '王维', year: '辋川时期，作年不详', en_title: 'The Lodge in the Bamboo',
        lines: ['独坐幽篁里', '弹琴复长啸', '深林人不知', '明月来相照'],
        en: ['I sit alone in the dark bamboo,', 'play the zither, and whistle long.', 'Deep in the grove, no one knows I am here;', 'the bright moon comes to shine on me.'],
        fact: '《辋川集》二十首之一。长啸是撮口吹出长长的声音。', lie: '“深林人不知”。竹子外头站着一个。' },
      c3_jiuri: { title: '九月九日忆山东兄弟', author: '王维', year: '原注“时年十七”，开元初年，长安', en_title: 'On the Ninth of the Ninth, Thinking of My Brothers East of the Mountains',
        lines: ['独在异乡为异客', '每逢佳节倍思亲', '遥知兄弟登高处', '遍插茱萸少一人'],
        en: ['Alone, a stranger in a strange land,', 'at every festival I miss my own twice over.', 'Far off, I know, my brothers climb the height,', 'all wearing dogwood sprigs, and one of us not there.'],
        fact: '“山东”是华山以东，指家乡蒲州。重阳登高，插茱萸避邪。“亲”字古书里多指父母。', lie: '题目上说忆兄弟。有一个字不是说兄弟的，他没有告诉她。' },
    },
  },
};
