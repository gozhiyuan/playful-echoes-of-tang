// 外传 · 题都城南庄（崔护）。同一扇门去两次，隔一年。第一年替他磨蹭，第二年隔着墙找，去年和今年差了哪几样。
// 地方 scene.js；磨蹭 cup.js；一车花过去 cart.js；趴墙头 wall.js；第三句那两个字 ti.js（界面在 src/compose/lian/）；剧情 story.story（开头列着所有 flag）。
// 人物都是借来的身子（下面 models、dye），正主的模型一到自动换。
import story from './story.story?raw';
export default {
  id: 'zhuang', title: '题都城南庄', poet: '崔护', year: '作年不详（本作放在贞元十一、十二年，795—796）', place: 'changan', unlock: 'reach.ch5', card: 'x_taozhi',
  lead: { ch: 'ch5', hear: '城根下只剩一扇门，字是湿的：“去年今日”。', miss: '金光门外剩着一扇门，有人刚写了四个字。' }, back: { road: 'x_zhuang_call', text: '那车花从你跟前过去，你没有出声。' },
  blurb: '他来讨过一杯水。第二年再来，门锁着。', models: { cuihu: { stand: 'peidi' }, cuihu_new: { stand: 'peidi' }, shiyi: { stand: 'teagirl' }, laowei: { stand: 'villager_m' } }, dye: { cuihu: ['#8d8a7a', '#4a4038'], cuihu_new: ['#4f7f9a', '#2d2a30'], shiyi: ['#a86a4a', '#5f7a5a'], laowei: ['#6b6f62', '#4a3a2c'] }, scenes: { x_zhuang: () => import('./scene.js') },
  props: {
    x_zhi3: (T, N) => N.mesh([-1, 0, 1].flatMap((i) => [N.tube([[i * .012, -.07, 0], [i * .014, 0, .004 * i], [i * .022, .08, .006]], [.0045, .004, .003], { color: i ? '#7d5f48' : '#8a6d52' }, 5), N.ball(.006, { color: '#8fae6a', pos: [i * .018, .035 + i * .01, .006], scale: [.7, 1.5, .7] }, 1)])),
    x_suo: (T, N) => N.mesh([N.part(new T.BoxGeometry(.15, .07, .045), { color: '#7d6a4a', pos: [0, -.04, 0] }), N.tube([[-.055, 0, 0], [-.055, .05, 0], [0, .075, 0], [.055, .05, 0], [.055, 0, 0]], [.009, .009, .009, .009, .009], { color: '#5b5048' }, 6)]),
    x_ma: (T, N) => N.mesh([N.part(new T.TorusGeometry(.034, .009, 5, 16), { color: '#c9b587' }), N.part(new T.TorusGeometry(.031, .007, 5, 16).rotateY(.4), { color: '#b7a06f' }), N.tube([[.034, 0, 0], [.05, -.07, .01], [.04, -.15, 0]], [.004, .004, .003], { color: '#c9b587' }, 4)]),
  },
  def: {
    id: 'zhuang', no: '外传', title: '题都城南庄', sub: '贞元十一年 · 清明 · 长安城南', scene: 'x_zhuang', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'none', story, start: 'zh_start', models: ['cuihu', 'cuihu_new', 'shiyi', 'laowei'], cat: false,
    v2: {
      eras: [795, 796], eraNames: { 795: '去年清明', 796: '今年清明' }, cg: {},
      sound: ({ g }) => { const f = g.state.flags; return { amb: f.zh_home ? { cricket: .5, pines: .24 } : { birds: .6, grass_birds: .3, pines: .5 }, mus: f.zh_wrote ? ['kongshan', { base: .35 }] : f.zh_wrote || g.modeOn === 'x_zh_wall' ? ['kongshan', { base: .22 }] : null }; },
    },
    actors: [
      { id: 'cuihu', name: '崔护', model: 'cuihu_new', at: 'cui_gate', pose: 'idle', era: 796, if: 'flag.zh_y2 && !flag.zh_home', wander: 0 },
      { id: 'cuihu', name: '崔护', model: 'cuihu', at: 'cui0', pose: 'idle', era: 795, if: '!flag.zh_y2', wander: 0 },
      { id: 'shiyi', name: '姑娘', model: 'shiyi', at: 'shi_h', pose: 'idle', era: 796, if: 'flag.zh_y2', wander: 0 },
      { id: 'shiyi', name: '姑娘', model: 'shiyi', at: 'shiyi', pose: 'idle', era: 795, wander: 0 },
      { id: 'laowei', name: '老韦', model: 'laowei', at: 'lao_h', pose: 'idle', era: 796, if: 'flag.zh_y2', wander: 0 },
    ],
    hotspots: [
      { id: 'gate', at: 'gate', r: 2.4, label: '虚掩的门', node: 'zh_gate', era: 795, if: 'flag.zh_met && !flag.zh_in' },
      { id: 'lock', at: 'gate', r: 2.4, label: '锁', node: 'zh_lock', era: 796, if: 'flag.zh_walked && !flag.zh_looked' },
    ],
    props: [], gazes: [],
    goals: [{ if: '!flag.zh_met', text: '清明' }, { if: '!flag.zh_in', text: '他渴了。去那扇门跟前', at: 'gate' }, { if: 'flag.zh_walked && !flag.zh_looked', text: '去年那扇门', at: 'gate' }, { if: '', text: '等一等', at: 'gate' }],
    sides: [],
  },
  modes: { x_zh_cup: () => import('./cup.js'), x_zh_cart: () => import('./cart.js'), x_zh_wall: () => import('./wall.js'), x_zh_ti: () => import('./ti.js') },
  trials: { x_zh_cup: { title: '一杯水', place: 'changan', scene: 'x_zhuang', variant: null, at: 'me_y', time: 'day', weather: 'none', desc: '十口水，能喝多久？替他找点事做。', stars: ['喝完了', '找了三样事', '杯子一直没空'], unit: '样', unlock: 'flag.x_zhuang_done', actors: [{ id: 'cuihu', name: '崔护', model: 'cuihu', at: 'seat', pose: 'sit' }, { id: 'shiyi', name: '姑娘', model: 'shiyi', at: 'shiyi', pose: 'idle' }] } },
  cast: {
    cuihu: { name: '崔护', model: 'cuihu', portrait: 'cuihu', alive: '生卒年不详', side: 'zhuang', bio: '字殷功，博陵人。考中进士，后来官做到岭南节度使。《全唐诗》里他的诗只剩六首，人人会背的是这一首。他不大会跟人说话。' },
    shiyi: { name: '韦十一娘', model: 'shiyi', portrait: 'shiyi', alive: '虚构', side: 'zhuang', bio: '本作虚构的人物。城南种树的韦家，排行十一，会接花木，十枝活三枝。那首诗写的是她的脸，没有写她的手。' },
    laowei: { name: '老韦', model: 'laowei', portrait: 'laowei', alive: '虚构', side: 'zhuang', bio: '本作虚构的人物。十一娘的父亲，种树，卖树，心疼苗。' },
  },
  memos: {
    x_zhuang_shao: { who: 'cuihu', short: '你偷偷添了水', line: '那杯水喝了很久。我一直以为，是她家的杯子大。' },
    x_zhuang_bu: { who: 'shiyi', short: '你说出了他的名字', line: '护着的护。我刻得深，刀都卷了。' },
  },
  roads: {
    x_zhuang_pass: { ch: 'x_zhuang', text: '一车花从你们跟前过去。他说，好花。', hint: '花后头有人。' },
    x_zhuang_call: { ch: 'x_zhuang', text: '你在路上喊了一声。他们说上了话，还是差一只杯子。', hint: '你听过那个声音。车只过一次。' },
    x_zhuang_told: { ch: 'x_zhuang', text: '你告诉他，刚才推车的就是她。路上没有车了。', hint: '车辙是从这扇门里出去的。' },
    x_zhuang_name: { ch: 'x_zhuang', text: '她问那个人叫什么，你说了。木牌上换了三个字。', hint: '他没有落款。你可以替他落。' },
    x_zhuang_ke: { ch: 'x_zhuang', text: '他没有落款，你也没有说。木牌上还是“客扶”。', hint: '有些名字，可以不说。' },
    x_zhuang_zhijin: { ch: 'x_zhuang', text: '门上写的是“只今”。一首诗里有两个今天。', hint: '第三句空着两个字，念得通的不止一种。' },
    x_zhuang_refill: { ch: 'x_zhuang', hidden: true, text: '一杯十口的水，他喝了不止十口。他说，这杯子比看着大。', hint: '他看着她的时候，不看杯子。' },
    x_zhuang_early: { ch: 'x_zhuang', hidden: true, again: true, text: '早到了半个时辰。他写“人面不知何处去”的时候，她就站在他背后。', hint: '第二年，他说走慢点。' },
  },
  askpoem: {
    x_zhuang: {
      poet: 'shiyi', face: 'shiyi', open: '问吧。我认得的字不多，你念，我听。', close: '没了？那我把车推进去了。',
      asks: [
        { id: 'mian', q: '“人面桃花相映红”，写的是你。', about: [[1, 0, 7]], node: [
          { who: 'shiyi', expr: 'normal', t: '写的是我的脸。' }, { who: 'shiyi', expr: 'normal', t: '那天我手上全是泥，嘴里三根树枝。他一个字也没有写。' },
          { choose: [
            { t: '他没有看见。', node: [{ who: 'shiyi', expr: 'normal', t: '他扶着那枝，离我的手就这么近。' }, { who: 'narr', t: '她比了比。两寸。' }] },
            { t: '他是替你遮着。', node: [{ who: 'shiyi', expr: 'normal', t: '泥有什么好遮的。' }, { who: 'shiyi', expr: 'smile', t: '……红倒是真红。蹲了一早上，谁不红。' }] } ] }],
          src: [{ tag: '疑', t: '诗里只写了脸和花。《本事诗》里倒多一句，说她“独倚小桃斜柯伫立”，靠着一根斜出来的桃枝站着。她为什么靠着，没有写。接枝子是本作替她想的。', from: '孟棨《本事诗·情感》，据通行引文，未核原书' }] },
        { id: 'zhi', q: '他要是知道你去了哪儿，还写得出来么？', about: [[2, 0, 7]], node: [
          { who: 'shiyi', expr: 'normal', t: '写得出来。“她去西市了，天黑回来。”' }, { who: 'me', t: '那就不是诗了。' }, { who: 'shiyi', expr: 'normal', t: '那是留条。' }, { who: 'narr', t: '她想了一下。' }, { who: 'shiyi', expr: 'smile', t: '留条也好。留条我就知道，他还来不来。' }],
          src: [{ tag: '疑', t: '沈括说，这一句起先是“人面不知何处去”，后来崔护嫌意思没有说全，话也不够工，改成了“人面只今何处在”。一首诗里两个“今”字，他不管。沈括拿这个当例子：唐人为了意思好，不怕字重。', from: '沈括《梦溪笔谈》卷十四，据通行引文，未核原书' }] },
        { id: 'xiao', q: '“桃花依旧笑春风”，它在笑谁？', about: [[3, 0, 7]], node: [
          { who: 'shiyi', expr: 'normal', t: '花开了，就是笑？我们管那个叫开了。' },
          { choose: [
            { t: '笑他来晚了。', node: [{ who: 'shiyi', expr: 'normal', t: '它又不管早晚。它到日子就开。' }, { who: 'shiyi', expr: 'normal', t: '……我也是到日子才想起来的。' }] },
            { t: '笑你们两个。', node: [{ who: 'narr', t: '她回过头，看了看墙里头白的那一枝。' }, { who: 'shiyi', expr: 'normal', t: '那枝刚活。它不敢笑人。' }] } ] }],
          src: [{ tag: '疑', t: '花开叫“笑”，唐人常这么说。“依旧”两个字是跟第三句对着用的：人变了，花没有变。本作偏让花也变了一点。', from: '通行解读；多出来的那枝白花是本作虚构' }] },
      ],
    },
  },
  codex: {
    x_zh_cui: { title: '六首诗，剩一首', type: '疑', text: '崔护，字殷功，博陵人。通行的小传说他贞元十二年（796）中进士，大和三年（829）做京兆尹，同一年去做岭南节度使。官做得不小，诗在《全唐诗》里只存六首，大家会背的只有这一首。本作让他在贞元十一年清明落榜，第二年考中，是照着《本事诗》和这个年份凑起来的。', src: '六首据《全唐诗》电子本数过；生平据通行小传，多出《唐诗纪事》一类的书，未核原书' },
    x_zh_benshi: { title: '这首诗的来历', type: '疑', text: '《本事诗》说，崔护长得好，不大合群，考进士没考上，清明一个人在城南走，走到一户人家，敲门讨水。有个女子从门缝里问是谁，端了水来，靠着一根斜出来的桃枝站着，一直看他。他拿话逗她，她不答。第二年清明他又去，门墙照旧，锁着，他就在左边那扇门上题了这首诗。本作大体照着这一段走，把“拿话逗她”改成了他自己说不出话。写这本书的人，离那个春天将近九十年。', src: '孟棨《本事诗·情感》，据通行引文，未核原书' },
    x_zh_hun: { title: '后头还有半段', type: '疑', text: '《本事诗》没有停在门上。它接着说：过了几天崔护又去，听见哭声，一个老人出来说，你就是崔护？你杀了我女儿。原来她看了门上的诗，病倒，不吃东西，死了。崔护进去抱着她哭，她睁开眼，活了，两个人成了亲。后来的戏多半演这一段，还给她起了名字。游戏里没有演。一扇锁着的门，已经够了。', src: '孟棨《本事诗·情感》，据通行引文；元明以来的杂剧传奇多有演这件事的，剧本多半不全' },
    x_zh_yi: { title: '不知，还是只今', type: '疑', text: '第三句有好几个样子。通行的是“人面不知何处去”，也有本子作“人面只今何处去”，常用的一份《全唐诗》电子本作“人面不知何处在”。沈括《梦溪笔谈》说，崔护先写的是“不知何处去”，嫌意思不全、话不工，改成“人面只今何处在”。前头已经有个“今”字，他不在乎。沈括还说，通行的本子都用头一个样子，只有《本事诗》用后一个。论平仄，两样都合，选哪个，只能看你想说什么。', src: '《全唐诗》据电子本逐字对过；沈括《梦溪笔谈》卷十四据通行引文，未核原书' },
    x_zh_shui: { title: '讨一杯水', type: '演', text: '一杯水十口，是游戏数的。书上只说她端了一杯水来，摆了张床请他坐，自己站着。那时候的床，是能坐能躺的矮榻。水其实是你倒的，她腾不出手。', src: '本作虚构；“开门设床命坐”见《本事诗》，据通行引文' },
    x_zh_jie: { title: '接枝子', type: '演', text: '把一棵树的枝条，接到另一棵树上，北朝的《齐民要术》里已经写得很细，讲的是接梨。时候要在树刚要发芽的那几天，两边的皮要对齐，扎紧，封上泥，不能动。把接穗含在嘴里保湿，是后来的农书上说的，唐朝人是不是也这样，没有查到。十枝活三枝，是她说的。', src: '贾思勰《齐民要术·插梨》；王祯《农书》讲接法。都据通行转述，未核原书。人物和情节是本作虚构' },
    x_zh_wei: { title: '城南韦杜，去天尺五', type: '史', text: '长安城南住着两大家，姓韦的和姓杜的，出过好些宰相。俗话说“城南韦杜，去天尺五”，离皇帝只有一尺五寸。杜甫写给一位姓韦的朋友，把这句俗话写进了诗，还自己加了注。可是姓韦的那么多，总有人家种树。', src: '杜甫《赠韦七赞善》及自注，据通行本。种树的韦家是本作虚构' },
    x_zh_ming: { title: '她叫什么', type: '演', text: '《本事诗》没有写她的名字，只叫“女”。后来的戏文、地方传说给她起过好几个，哪一个也没有早的依据。本作没有沿用，另给了她一个排行，十一。唐朝人平时就这么叫：李十二，元二，白二十二。诗里没有她的名字，是因为写诗的人从头到尾没有问过。', src: '本作虚构；以排行相称是唐人通例' },
    x_zh_gu: { title: '关门鼓', type: '史', text: '长安城天黑要关门。日头一落，街上敲八百声鼓，鼓停门闭，人就不能在大街上走了。城外的人听见头一声，还来得及跑。', src: '《新唐书·百官志》：“日暮，鼓八百声而门闭。”据通行引文' },
    x_zh_men: { title: '左边那扇门', type: '疑', text: '书上说题在“左扉”，左边那一扇。她从此只开右边，是本篇的虚构。今天西安城南有个村子，说自己就是当年的都城南庄，村里种着桃树。说法起得很晚，愿意信也可以。', src: '“左扉”见《本事诗》，据通行引文；地名是今天的地方说法' },
    x_zh_year: { title: '去年是哪一年', type: '演', text: '诗里只有“去年今日”，没有写哪一年。本作放在贞元十一年和十二年的清明，是照着他考中的年份倒推的。那天下没下雨，路上有没有一车桃苗，都是本篇的虚构。', src: '本作虚构' },
  },
  poems: { x_zhuang: { title: '题都城南庄', author: '崔护', year: '作年不详', en_title: 'Written at a Farmstead South of the Capital', side: 'zhuang', lines: ['去年今日此门中', '人面桃花相映红', '人面不知何处去', '桃花依旧笑春风'], en: ['This day last year, inside this very gate,', 'a face and the peach blossom, each lending the other its red.', 'The face has gone, I do not know where;', 'the peach blossom, as before, laughs in the spring wind.'], fact: '第三句一作“人面只今何处去”。沈括说后一种是他自己改的。题目和故事都从《本事诗》来，写书的人离那个春天将近九十年。', lie: '“不知”那两个字，有人是知道的。“依旧”也不对，树上多了一枝白的。' } },
  cards: {
    x_taozhi: { name: '桃枝', cat: 'mu', mood: 'qing', ch: 'x', side: 'zhuang', desc: '扎好了。她松开手，他还扶着。' },
    x_beishui: { name: '一杯水', cat: 'ren', mood: 'jing', ch: 'x', side: 'zhuang', desc: '满的，摆在树底下。没有写是给谁的。' },
  },
};
