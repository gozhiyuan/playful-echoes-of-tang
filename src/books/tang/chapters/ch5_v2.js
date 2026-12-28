// 第五章 春望（V2 长卷 'changan'）。剧本 ch5_v2.story。开发时地址加 ?v2=ch5。
// 默认层 757；揭开是 743 正月十六，玩家在第二章走后的第二夜（灯还亮着，没有人知道后来）。
// 时辰 4 从念完信开始。玩法 @mode jingniao（modes/jingniao_s.js），result 'win' ｜ 'caught'，两样都接得上。
const DAY = 'flag.c5_read && !flag.c5_night', IN = 'flag.c5_night && !flag.c5_dawn', OUT = '!flag.c5_dufu_gone && !flag.c5_song && !(' + IN + ')';
export default {
  id: 'ch5', no: '第五章', title: '春望', sub: '至德二载 · 春 · 长安',
  scroll: 'changan', eras: [757, 743], scene: 'changan', variant: 'ruin', spawn: 'start', time: 'day', weather: 'none', music: 'none', battery: 8,
  start: 'ch5_start', paint: 'full', hours: 4, composePoet: 'dufu', letters: ['dufu', 'xiaoman'], juan: { to: 108 },
  actors: [
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'gate_k', pose: 'idle', era: 757, if: 'flag.c5_dufu_gone', talk: 'ch5_leave', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'cl_x', pose: 'idle', era: 757, if: 'flag.c5_met_xiaoman', talk: 'ch5_xiaoman', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'gate_s', pose: 'idle', era: 757, if: 'flag.c5_song && !flag.c5_dufu_gone', talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'cl_d', pose: 'sit', era: 757, if: IN, talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'dufu', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && ' + OUT, talk: 'ch5_dufu', wander: 0 },
    { id: 'shitou', name: '石头', model: 'child', at: 'cl_k2', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && !flag.c5_dufu_gone', talk: 'ch5_kids', wander: 0 },
    { id: 'ajiu', name: '阿九', model: 'ajiu', at: 'cl_k3', pose: 'sit', era: 757, if: 'flag.c5_met_xiaoman && !flag.c5_dufu_gone', talk: 'ch5_ajiu', wander: 0 },
    { id: 'peidi', name: '裴迪', model: 'peidi', at: 'peidi', pose: 'crouch', era: 757, if: DAY, talk: 'ch5_peidi', wander: 0 },
    { id: 'soldier', name: '守街的兵', model: 'soldier_rebel', at: 'gate_x', pose: 'idle', era: 757, if: 'flag.c5_song && flag.c5_soldier && !flag.c5_dufu_gone', talk: 'ch5_soldier', wander: 0 },
    { id: 'soldier', name: '守街的兵', model: 'soldier_rebel', at: 'soldier', pose: 'idle', era: 757, if: DAY, talk: 'ch5_soldier', wander: 0 },
    // 743 正月十六
    { id: 'xm_c', name: '十岁的小满', model: 'xiaoman_child', at: 'stall', pose: 'sleep', era: 743, talk: 'ch5_wait', wander: 0 },
    { id: 'huji', name: '胡姬', model: 'huji', at: 'huji', pose: 'idle', era: 743, talk: 'ch5_o_huji', wander: 0 },
  ],
  hotspots: [
    { id: 'pole', at: 'pole', r: 1.6, era: 757, label: '刻字的竹圈', node: 'ch5_pole', if: '!flag.c5_song' },
    { id: 'slab', at: 'slab', r: 1.6, era: 757, label: '石板', node: 'ch5_slab', if: '!flag.c5_song' },
    { id: 'n_lantern', at: 'lantern', r: 2, era: 757, label: '灯楼架子', node: 'ch5_n_lantern', if: DAY },
    { id: 'n_tavern', at: 'stove', r: 2.4, era: 757, label: '酒肆瓦堆', node: 'ch5_n_tavern', if: DAY },
    { id: 'n_garden', at: 'garden', r: 2.4, era: 757, label: '石桌', node: 'ch5_n_garden', if: DAY },
    { id: 'n_gate', at: 'gate', r: 3, era: 757, label: '金光门', node: 'ch5_n_gate', if: DAY },
    { id: 'cl_up', at: 'cl_up', r: 1.4, label: '梯子', node: 'ch5_up' },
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
    { if: '!flag.c5_read', text: '去榜墙那边，找头发全白的那个', at: 'dufu', actor: 'dufu' },
    { if: 'hour>0 && !flag.c5_first743 && !flag.c5_night', text: '按住“揭”，看看底下那条街', at: 'pole', era: 743 },
    { if: 'hour>2 && !flag.c5_night', text: '天黑以前，替他们找一样能过夜的东西', at: 'cl_x', actor: 'xiaoman' },
    { if: 'hour>0 && !flag.c5_night', text: '天色偏西了。还能做一两件事', at: 'cl_x', actor: 'xiaoman' },
    { if: '!flag.c5_night', text: '天黑了。回地窖去', at: 'cl_x', actor: 'xiaoman' },
    { if: '!flag.c5_dawn', text: '守着他们', at: 'cl_x', actor: 'xiaoman' },
    { if: '!flag.c5_song', text: '杜甫在断墙底下坐着', at: 'dufu', actor: 'dufu' },
    { if: '!flag.c5_dufu_gone', text: '去金光门，送送他', at: 'gate_s', actor: 'dufu' },
    { if: 'flag.c5_dufu_gone', text: '小满在门里等着', at: 'gate_k', actor: 'xiaoman' },
  ],
  sides: [
    { id: 's5_ajiu', title: '泥哨子', if: 'flag.c5_ajiu && !flag.c5_song', done: 'flag.c5_whistle_given', text: '阿九从前有只泥鸟，会叫。底下那条街上，有人卖过。', at: 'cl_k3' },
    { id: 's5_coal', title: '一篓炭', if: 'flag.c5_stash || flag.c2_warn', done: 'item.charcoal', text: '七娘把炭藏在灶台后头。灶台如今在瓦堆底下。', at: 'stove' },
    { id: 's5_wood', title: '第三个钩子', if: DAY + ' && !flag.lantern_wood && hour>0', done: 'flag.lantern_wood', text: '灯楼里头还是好木头。这件事得先问小满。', at: 'cl_x' },
  ],
  needs: {
    points: ['start', 'pole', 'slab', 'slab_x', 'lantern', 'stall', 'stall_me', 'toys', 'huji', 'stove', 'wallb', 'dufu', 'wall_me', 'soldier', 'letter', 'peidi', 'garden', 'gate', 'gate_s', 'gate_me', 'gate_k', 'gate_x', 'cl_in', 'cl_up', 'cl_x', 'cl_box', 'cl_d', 'cl_k1', 'cl_k2', 'cl_k3'],
    panels: ['cellar'],
    cg: ['c5_street', 'c5_knife', 'c5_read', 'c5_wait', 'c5_burn', 'c5_pin', 'c5_spring', 'c5_gate'],
    items: ['phone', 'lamp', 'whistle', 'hook'],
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
    cards: {
      mingce: { name: '名册', cat: 'ren', mood: 'qing', ch: 5, hidden: false, desc: '四十七户，问着了二十三户。剩下的写在墙上。' },
      chunxue: { name: '春雪', cat: 'tian', mood: 'qing', ch: 5, hidden: false, desc: '三月的雪。落在草上，像谁把灰撒匀了。' },
      zanzi: { name: '簪子', cat: 'ren', mood: 'qing', ch: 5, hidden: false, desc: '铜的，不重。是头发太轻了。' },
      dengjia: { name: '灯架', cat: 'ren', mood: 'hao', ch: 5, hidden: true, desc: '外头是炭，里头还是黄的。它本来就是拿来亮的。' },
    },
    cast: {
      xm_c: { name: '十岁的小满', model: 'xiaoman_child', portrait: 'xiaoman_child', alive: '虚构', fict: true, codex: false, bio: '虚构。正月十六那天夜里，在摊子上等人，等睡着了。' },
    },
    codex: {
      c5_puti: { title: '两座菩提寺', type: '疑', text: '王维被囚的菩提寺，一般认为在洛阳。《旧唐书》写作“普施寺”。长安平康坊也有一座菩提寺。他给裴迪口诵的诗，后来成了减罪的凭据。裴迪一路走到长安、在同名的庙里歇脚，是本作虚构。', src: '王维《菩提寺禁裴迪来相看》；《旧唐书·王维传》；段成式《寺塔记》' },
      c5_yueye: { title: '月夜', type: '史', text: '“今夜鄜州月，闺中只独看。遥怜小儿女，未解忆长安。香雾云鬟湿，清辉玉臂寒。何时倚虚幌，双照泪痕干。”一般认为作于前一年秋天，杜甫刚陷在长安的时候。通篇写的是她在看月亮。他念给别人听，是本作虚构。', src: '杜甫《月夜》；系年据通行说法' },
    },
  },
};
