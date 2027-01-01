// 第五章 春望（V2 长卷 'changan'）。剧本 ch5_v2.story。开发时地址加 ?v2=ch5。
// 默认层 757；揭开是 743 正月十六，玩家在第二章走后的第二夜（灯还亮着，没有人知道后来）。
// 时辰 4 从念完信开始。玩法 @mode jingniao（modes/jingniao_s.js），result 'win' ｜ 'caught'，两样都接得上。
const DAY = 'flag.c5_read && !flag.c5_night', IN = 'flag.c5_night && !flag.c5_dawn', OUT = '!flag.c5_dufu_gone && !flag.c5_song && !(' + IN + ')';
export default {
  ready: true, id: 'ch5', no: '第五章', title: '春望', sub: '至德二载 · 春 · 长安',
  scroll: 'changan', world: '3d', eras: [757, 743], scene: 'changan', variant: 'ruin', spawn: 'start', time: 'day', weather: 'none', music: 'none', battery: 8,
  models: ['xiaoman_adult', 'dufu_old', 'child', 'shitou', 'peidi', 'soldier_rebel', 'xiaoman_child', 'huji'],
  start: 'ch5_start', paint: 'full', hours: 4, composePoet: 'dufu', letters: ['dufu', 'xiaoman'], juan: { to: 108, pics: ['cg/c5_street', 'cg/c5_read', ['flag.burned', 'cg/c5_burn'], 'cg/c5_spring'] },
  actors: [
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'gate_k', pose: 'idle', era: 757, if: 'flag.c5_dufu_gone', talk: 'ch5_leave', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'cl_x', pose: 'idle', era: 757, if: 'flag.c5_met_xiaoman', talk: 'ch5_xiaoman', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'gate_s', pose: 'idle', era: 757, if: 'flag.c5_song && !flag.c5_dufu_gone', talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'cl_d', pose: 'sit', era: 757, if: IN, talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'dufu', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && ' + OUT, talk: 'ch5_dufu', wander: 0 },
    { id: 'shitou', name: '石头', model: 'shitou', at: 'cl_k2', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && !flag.c5_dufu_gone', talk: 'ch5_kids', wander: 0 },
    { id: 'ajiu', name: '阿九', model: 'child', at: 'cl_k3', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && !flag.c5_dufu_gone', talk: 'ch5_ajiu', wander: 0 },
    { id: 'douya', name: '豆芽', model: 'w8_douzi', at: 'cl_k4', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && !flag.c5_dufu_gone', talk: 'ch5_kids', wander: 0 },   // 最小的，裹在酒旗里
    { id: 'xiaodou', name: '小豆', model: 'ym_tong', at: 'cl_deep', pose: 'crouch', era: 757, if: "flag.cellar=='deep' && flag.c5_met_xiaoman && !flag.c5_dufu_gone", talk: 'ch5_kids', wander: 0 },   // 第十四个，墙上划掉的那个名字；挖得深他才在
    { id: 'peidi', name: '裴迪', model: 'peidi', at: 'peidi', pose: 'crouch', era: 757, if: DAY, talk: 'ch5_peidi', wander: 0 },
    { id: 'soldier', name: '守街的兵', model: 'soldier_rebel', at: 'gate_x', pose: 'idle', era: 757, if: 'flag.c5_song && flag.c5_soldier && !flag.c5_dufu_gone', talk: 'ch5_soldier', wander: 0 },
    { id: 'soldier', name: '守街的兵', model: 'soldier_rebel', at: 'soldier', pose: 'idle', era: 757, if: DAY, talk: 'ch5_soldier', wander: 0 },
    { id: 'guard', name: '军士', model: 'soldier_rebel', at: 'gate_x', pose: 'idle', era: 757, if: 'false', wander: 0 }, // 只由剧本 @show 出来：搜信、搜门的那个
    // 743 正月十六
    { id: 'c5_maike', name: '买灯的', model: 'villager_m', at: 'xm_ke', era: 743, if: 'false', wander: 0 },
    { id: 'xm_c', name: '十岁的小满', model: 'xiaoman_child', at: 'xm_zhuo', pose: 'sit', era: 743, talk: 'ch5_wait', wander: 0 },
    { id: 'huji', name: '胡姬', model: 'huji', at: 'huji', pose: 'idle', era: 743, talk: 'ch5_o_huji', wander: 0 },
  ],
  props: [
    { id: 'wadui', model: 'wadui', at: 'stove+-.75,0,1.5', if: 'era==757' },   // 酒肆塌下来的瓦堆，猫蹲在上头
  ],
  hotspots: [
    { id: 'pole', at: 'pole', r: 1.6, era: 757, label: '刻字的竹圈', node: 'ch5_pole', if: '!flag.c5_song' },
    { id: 'slab', at: 'slab', r: 1.6, era: 757, label: '石板', node: 'ch5_slab', if: '!flag.c5_song' },
    { id: 'n_lantern', at: 'lantern', r: 2, era: 757, label: '灯楼架子', node: 'ch5_n_lantern', if: DAY },
    { id: 'n_tavern', at: 'stove', r: 2.4, era: 757, label: '酒肆瓦堆', node: 'ch5_n_tavern', if: DAY },
    { id: 'n_garden', at: 'garden', r: 2.4, era: 757, label: '石桌', node: 'ch5_n_garden', if: DAY },
    { id: 'n_gate', at: 'gate', r: 3, era: 757, label: '金光门', node: 'ch5_n_gate', if: DAY },
    { id: 'cl_up', at: 'cl_up', r: 1.4, label: '梯子', node: 'ch5_up' },
    { id: 'cl_bag', at: 'cl_k1', r: 1, era: 757, label: '空信袋', node: 'ch5_ben', if: DAY + ' && !flag.c5_ben' },
    { id: 'cl_box', at: 'cl_box', r: 1, era: 757, label: '六口木箱', node: 'ch5_box', if: DAY },
    // 743
    { id: 'o_cell', at: 'cl_d', r: 2.4, era: 743, label: '草铺', node: 'ch5_o_cell' },
    { id: 'o_slab', at: 'slab', r: 1.6, era: 743, label: '石板', node: 'ch5_slab' },
    { id: 'o_lantern', at: 'lantern', r: 2, era: 743, label: '灯楼', node: 'ch5_o_lantern' },
    { id: 'o_toys', at: 'toys', r: 1.6, era: 743, label: '玩意儿摊', node: 'ch5_o_toys' },
    { id: 'o_wallb', at: 'wallb', r: 2, era: 743, label: '旧榜', node: 'ch5_o_wallb' },
    { id: 'o_garden', at: 'garden', r: 2.4, era: 743, label: '石桌', node: 'ch5_o_garden' },
    { id: 'o_gate', at: 'gate', r: 3, era: 743, label: '金光门', node: 'ch5_o_gate' },
  ],
  gazes: [],
  onEra: [{ era: 743, if: 'flag.c5_read && !flag.c5_first743', node: 'ch5_first743' }, { era: 757, if: '(flag.c5_stash && !flag.c5_backed)', node: 'ch5_back' }],
  goals: [
    { if: '!flag.c5_met_xiaoman', text: '竹圈上那一笔，指着街那边的石板', at: 'slab' },
    { if: '!flag.c5_read', text: '去榜墙那边，找头发全白的那个', at: 'go_dufu', era: 757 },
    { if: 'hour>0 && !flag.c5_first743 && !flag.c5_night', text: '按住“揭”，看看底下那条街', at: 'pole', era: 743 },
    { if: 'hour>2 && !flag.c5_night', text: '天黑以前，替他们找一样能过夜的东西', at: 'cl_go', era: 757 },
    { if: 'hour>0 && !flag.c5_night', text: '天色偏西了。还能做一两件事', at: 'cl_go', era: 757 },
    { if: '!flag.c5_night', text: '天黑了。回地窖去', at: 'cl_go', era: 757 },
    { if: '!flag.c5_dawn', text: '守着他们', at: 'cl_go', era: 757 },
    { if: '!flag.c5_song', text: '杜甫在断墙底下坐着', at: 'go_dufu', era: 757 },
    { if: '!flag.c5_dufu_gone', text: '去金光门，送送他', at: 'gate_s', actor: 'dufu', era: 757 },
    { if: 'flag.c5_dufu_gone', text: '小满在门里等着', at: 'gate_k', actor: 'xiaoman', era: 757 },
  ],
  sides: [
    { id: 's5_ajiu', title: '泥哨子', if: 'flag.c5_ajiu && !flag.c5_song', done: 'flag.c5_whistle_given', text: '阿九从前有只泥鸟，会叫。底下那条街上，有人卖过。', at: 'cl_k3' },
    { id: 's5_coal', title: '一篓炭', if: 'flag.c5_stash || flag.c2_warn', done: 'item.charcoal', text: '七娘把炭藏在灶台后头。灶台如今在瓦堆底下。', at: 'stove' },
    { id: 's5_wood', title: '第三个钩子', if: DAY + ' && !flag.lantern_wood && hour>0', done: 'flag.lantern_wood', text: '灯楼里头还是好木头。这件事得先问小满。', at: 'cl_go' },
  ],
  needs: {
    points: ['xm_qb', 'huabi', 'start', 'pole', 'slab', 'slab_x', 'lantern', 'stall', 'stall_me', 'toys', 'huji', 'stove', 'wallb', 'dufu', 'wall_me', 'soldier', 'letter', 'peidi', 'garden', 'gate', 'gate_s', 'gate_me', 'gate_k', 'gate_x', 'cl_in', 'cl_up', 'cl_x', 'cl_go', 'go_dufu', 'cl_box', 'cl_d', 'cl_k1', 'cl_k2', 'cl_k3', 'cl_fire', 'xm_zhuo', 'xm_me', 'xm_lt', 'xm_rt', 'xm_deng', 'xm_tiao', 'xm_bian', 'xm_zuo', 'xm_mai', 'xm_ke', 'xm_qian'],
    panels: ['cellar'],
    cg: [],
    items: ['qian', 'lamp_xm_off', 'phone', 'lamp', 'jiuqi', 'whistle', 'hook', 'knife', 'liuzhi', 'book', 'benzi', 'letterbag', 'letter', 'coin', 'zitiao', 'basket', 'sheet', 'inkstick', 'draft', 'babe', 'charcoal', 'timber', 'wadui', 'bundle', 'lantern', 'hairpin', 'zan_fa', 'cao_shi', 'xin_tan'],
  },
  // 惊鸟：when = start 开头｜near 头一只抬头｜flush 惊起一回｜torch 火把转过来｜last 快到了
  lines: {
    jingniao: [
      { who: 'player', when: 'start', t: '它们低头，我就走。它们抬头，我就是草。' },
      { who: 'player', when: 'near', t: '它看见我了。别动。' },
      { who: 'player', when: 'flush', t: '飞了。……趴下，等火把过去。' },
      { who: 'player', when: 'torch', t: '那几个人站住了，在听。' },
      { who: 'player', when: 'last', t: '还有几步。最怕的就是还有几步。' },
    ],
  },
  add: {
    props: {
      // 掉在草里的铜簪子，缠着一根白头发
      zan_fa: (T, N) => N.mesh([N.cyl(.0045, .0085, .2, { color: '#d3a052', rot: [Math.PI / 2, 0, 0], pos: [0, .02, 0] }, 8), N.ball(.017, { color: '#e6bd6c', pos: [0, .02, .105] }, 1), N.tube([[-.07, .012, -.06], [-.015, .034, -.03], [.015, .006, -.005], [-.015, .034, .015], [.015, .012, .035], [.05, .03, .06], [.1, .01, .02]], [.0016, .0018, .0018, .0018, .0018, .0016, .001], { color: '#ffffff' }, 5)], N.sharedMat(), { cast: false }),
      // 箱盖上摊开的信：长短厚薄都不一样
      xin_tan: (T, N) => N.mesh([N.box(.86, .05, .5, { color: '#a37e56', pos: [0, .2, 0] }), N.box(.78, .18, .42, { color: '#8a6846', pos: [0, .09, 0] }), ...[[-.31, -.1, .2], [-.13, -.12, -.1], [.05, -.11, .06], [.23, -.12, -.16], [.35, .02, .3], [-.3, .11, -.15], [-.1, .1, .12], [.1, .11, -.05]].map(([x, z, a], i) => [N.box(.11, .008, .19, { color: ['#f1e6cc', '#e8d8b4', '#f5ecd6'][i % 3], pos: [x, .23 + i * .0012, z], rot: [0, a, 0] }), N.box(.02, .003, .11, { color: '#3a322b', pos: [x, .236 + i * .0012, z], rot: [0, a, 0] })]).flat()], N.sharedMat()),
      // 一小丛湿草，叶尖上挂着水
      cao_shi: (T, N) => N.mesh(Array.from({ length: 16 }, (_, i) => { const a = i * 2.4, r = .03 + (i % 5) * .035, x = Math.cos(a) * r, z = Math.sin(a) * r, h = .1 + (i * 7 % 6) * .022, q = .05 + (i % 3) * .03, c = Math.cos(a), s = Math.sin(a); return [N.tube([[x, 0, z], [x + c * q * .4, h * .7, z + s * q * .4], [x + c * q, h, z + s * q]], [.0055, .0045, .001], { color: ['#7fa05a', '#93b266', '#6b8d50'][i % 3] }, 4), ...(i % 3 ? [] : [N.ball(.006, { color: '#eaf4f4', pos: [x + c * q, h - .004, z + s * q] }, 1)])]; }).flat(), N.sharedMat()),
    },
    cards: {
      mingce: { name: '名册', cat: 'ren', mood: 'qing', ch: 5, hidden: false, desc: '四十七户，问着了二十三户。剩下的写在墙上。' },
      chunxue: { name: '春雪', cat: 'tian', mood: 'qing', ch: 5, hidden: false, desc: '三月的雪。落在草上，像谁把灰撒匀了。' },
      zanzi: { name: '簪子', cat: 'ren', mood: 'qing', ch: 5, hidden: false, desc: '铜的，不重。是头发太轻了。' },
      dengjia: { name: '灯架', cat: 'ren', mood: 'hao', ch: 5, hidden: true, desc: '外头是炭，里头还是黄的。它本来就是拿来亮的。' },
    },
    cast: {
      shitou: { name: '石头', model: 'shitou', portrait: 'shitou', alive: '虚构', fict: true, codex: false, bio: '虚构。他爹在潼关。信里说，过年回来。' },
      xm_c: { name: '十岁的小满', model: 'xiaoman_child', portrait: 'xiaoman_child', alive: '虚构', fict: true, codex: false, bio: '虚构。正月十六那天夜里，在摊子上等人，等睡着了。' },
    },
    codex: {
      c5_cuju: { title: '蹴鞠', type: '史', text: '踢球。王维写寒食节：“蹴鞠屡过飞鸟上，秋千竞出垂杨里。”踢得比鸟还高。晚唐有人写八片皮子缝成的球，里头装的是气。更早的球里塞的是什么，这一只又是谁的，都没有人知道。', src: '王维《寒食城东即事》；归氏子《答日休皮字诗》' },
      c5_yishi: { title: '引火的那一张', type: '演', text: '李白的诗散佚了多少，没有准数。李阳冰《草堂集序》说“当时著述，十丧其九”。地窖里这三张的题目和句子都是本作写的，不是李白的诗，哪本集子里也找不到。', src: '虚构；李阳冰《草堂集序》' },
      c5_puti: { title: '两座菩提寺', type: '疑', text: '王维被囚的菩提寺，一般认为在洛阳。《旧唐书》写作“普施寺”。长安平康坊也有一座菩提寺。他给裴迪口诵的诗，后来成了减罪的凭据。裴迪一路走到长安、在同名的庙里歇脚，是本作虚构。', src: '王维《菩提寺禁裴迪来相看》；《旧唐书·王维传》；段成式《寺塔记》' },
      c5_yueye: { title: '月夜', type: '史', text: '“今夜鄜州月，闺中只独看。遥怜小儿女，未解忆长安。香雾云鬟湿，清辉玉臂寒。何时倚虚幌，双照泪痕干。”一般认为作于前一年秋天，杜甫刚陷在长安的时候。通篇写的是她在看月亮。他念给别人听，是本作虚构。', src: '杜甫《月夜》；系年据通行说法' },
      c5_yongliu: { title: '二月春风', type: '疑', text: '贺知章，天宝三载告老还乡，同年去世，八十六岁。《咏柳》哪一年写的没有人知道，放在这里是本作的安排。唐代的二月是农历，大致在今天三月；长安春天倒寒是常事。杜甫《春望》写的，就是这样一个草木很深的春天。', src: '贺知章《咏柳》；《旧唐书·贺知章传》' },
      c5_censhen: { title: '报平安', type: '疑', text: '天宝八载（749），岑参头一回赴安西，在节度使高仙芝幕中任职，《逢入京使》通行系在这一年。天宝十一载秋，杜甫、高适、岑参等人同登慈恩寺塔，各有诗。至德二载六月，杜甫又联名举荐岑参。牵马的老卒和他的本子，是本作虚构。', src: '岑参《逢入京使》；杜甫《同诸公登慈恩寺塔》《为补遗荐岑参状》' },
    },
    poems: {
      c5_yueye: { title: '月夜', author: '杜甫', year: '至德元载（756）八月，长安，通行系年', en_title: 'Moonlit Night',
        lines: ['今夜鄜州月', '闺中只独看', '遥怜小儿女', '未解忆长安', '香雾云鬟湿', '清辉玉臂寒', '何时倚虚幌', '双照泪痕干'],
        en: ['Tonight, the moon over Fuzhou:', 'in her room she watches it alone.', 'Far off, I pity my little ones,', 'too young to know why Chang’an is missed.', 'Her cloud of hair is damp with scented mist,', 'her arms of jade are cold in the clear light.', 'When shall we lean at the thin curtain,', 'both of us lit, the tracks of tears gone dry?'],
        fact: '杜甫陷在长安，妻子和几个孩子在鄜州。诗里从头到尾没有写自己。', lie: '后四句他没有念出来。他说那是写给她一个人的。' },
      c5_ningbi: { title: '凝碧池', author: '王维', year: '至德元载（756）秋，洛阳', en_title: 'At Frozen Jade Pool',
        lines: ['万户伤心生野烟', '百官何日再朝天', '秋槐叶落空宫里', '凝碧池头奏管弦'],
        en: ['Ten thousand homes grieve; wild smoke rises.', 'When will the officials face the throne again?', 'Autumn locust leaves fall in the empty palace;', 'by Frozen Jade Pool, pipes and strings are playing.'],
        fact: '原题很长，说明是在菩提寺里口诵给裴迪听的。《全唐诗》作“百僚何日更朝天”。这四句后来成了他减罪的凭据。', lie: '二十八个字是一路捂着嘴带到长安来的。路上掉没掉过字，只有裴迪知道。' },
      c5_yongliu: { title: '咏柳', author: '贺知章', year: '作年不详', en_title: 'The Willow',
        lines: ['碧玉妆成一树高', '万条垂下绿丝绦', '不知细叶谁裁出', '二月春风似剪刀'],
        en: ['A tree as tall as jade dressed up in green,', 'ten thousand silken braids let down.', 'Who cut these slender leaves, I do not know;', 'the February wind is like a pair of scissors.'],
        fact: '“碧玉”既是颜色，也是古乐府里一个小户人家女孩的名字。', lie: '“似剪刀”。站在太阳底下的人，和坐在地窖里的人，听着不是一回事。' },
      c5_censhen: { title: '逢入京使', author: '岑参', year: '天宝八载（749），赴安西途中，通行系年', en_title: 'Meeting a Messenger Bound for the Capital',
        lines: ['故园东望路漫漫', '双袖龙钟泪不干', '马上相逢无纸笔', '凭君传语报平安'],
        en: ['I look east for home: the road goes on and on;', 'both my sleeves are soaked, the tears will not dry.', 'We meet on horseback, no paper, no brush.', 'Please carry just the words: I am safe and well.'],
        fact: '“龙钟”在这里是沾湿的样子。', lie: '带口信的人看见了袖子，没有告诉他家里。' },
    },
  },
};
