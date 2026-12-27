import story from './ch5.story?raw';

export default {
  id: 'ch5', no: '第五章', title: '春望', sub: '至德二载 · 春 · 长安',
  scene: 'changan', variant: 'po', spawn: 'start', time: 'dawn', weather: 'ash', music: 'ruin', battery: 8,
  paint: 'full',
  story, start: 'ch5_start',

  // 同一 id 从上到下取第一条满足者
  actors: [
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'cellar', pose: 'idle', if: 'flag.c5_song', talk: 'ch5_xiaoman', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'cellar_a', pose: 'write', if: 'flag.c5_met_xiaoman', talk: 'ch5_xiaoman', wander: 0 },

    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'gate', pose: 'idle', if: 'flag.c5_song && !flag.c5_dufu_gone', talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'dufu', pose: 'sit', if: 'flag.c5_dawn && !flag.c5_song', talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'cellar_c', pose: 'sit', if: 'flag.c5_letters && !flag.c5_dawn', talk: 'ch5_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu_old', at: 'dufu', pose: 'sit', if: '!flag.c5_letters', talk: 'ch5_dufu', wander: 0 },

    { id: 'shitou', name: '石头', model: 'child', at: 'cellar_g', pose: 'sit', if: 'flag.c5_met_xiaoman', talk: 'ch5_kid', wander: 0 },
    { id: 'ajiu', name: '阿九', model: 'child', at: 'cellar_d', pose: 'sit', if: 'flag.c5_met_xiaoman', talk: 'ch5_ajiu', wander: 0 },
    { id: 'kid1', name: '双儿', model: 'child', at: 'cellar_e', pose: 'sit', if: 'flag.c5_met_xiaoman', talk: 'ch5_kid', wander: 0 },
    { id: 'kid2', name: '大头', model: 'child', at: 'cellar_f', pose: 'sit', if: 'flag.c5_met_xiaoman', talk: 'ch5_kid', wander: 0 },
    { id: 'peidi', name: '裴迪', model: 'peidi', at: 'peidi', pose: 'sit', if: 'flag.c5_read && !flag.c5_dawn', talk: 'ch5_peidi', wander: 0 },
    { id: 'soldier', name: '守街的兵', model: 'soldier_rebel', at: 'alley1', pose: 'idle', if: 'flag.c5_read && !flag.c5_dawn', talk: 'ch5_soldier', wander: 0 },
    { id: 'soldier', name: '守门的兵', model: 'soldier_rebel', at: 'gate_s', pose: 'idle', if: 'flag.c5_song && !flag.c5_dufu_gone', talk: 'ch5_gate', wander: 0 },
  ],

  // 常驻道具：按条件摆/收（读档重进也在）
  props: [
    { id: 'ash', at: 'cellar_a+.3,.4,1.6', if: 'flag.c5_cold && !flag.burned && !flag.c5_fire && !flag.c5_dawn' },
    { id: 'babe', at: 'cellar_a+0,.3,.3', if: 'flag.c5_cold && !flag.c5_dawn' },
    { id: 'flame', at: 'cellar_a+.3,.44,1.6', if: '(flag.burned || flag.c5_fire) && !flag.c5_dawn' },
    { id: 'bkD', model: 'ledger', at: 'dufu+0,.32,.42', if: '!flag.c5_letters' },
  ],

  hotspots: [
    { id: 'c5_stall', at: 'xiaoman', r: 3, label: '灯摊', node: 'ch5_stall' },
    { id: 'c5_cellar', at: 'cellar', r: 3, label: '石板', node: 'ch5_cellar', if: '!flag.c5_song' },
    { id: 'c5_boxes', at: 'cellar_a', r: 2, label: '诗箱', node: 'ch5_h_boxes', if: 'flag.c5_met_xiaoman' },
    { id: 'c5_letter', at: 'letter', r: 4, label: '坊墙根', node: 'ch5_letter' },
    { id: 'c5_lantern', at: 'lantern', r: 5, label: '灯楼', node: 'ch5_lantern' },
    { id: 'c5_charcoal', at: 'charcoal', r: 3, label: '瓦堆', node: 'ch5_charcoal' },
    { id: 'c5_temple', at: 'temple', r: 4, label: '寺', node: 'ch5_temple' },
    { id: 'c5_stage', at: 'stage', r: 4, label: '胡旋台', node: 'ch5_h_stage' },
    { id: 'c5_garden', at: 'garden', r: 3, label: '石桌', node: 'ch5_h_garden' },
    { id: 'c5_drum', at: 'drum', r: 4, label: '鼓楼', node: 'ch5_h_drum' },
    { id: 'c5_canal', at: 'canal', r: 3, label: '渠', node: 'ch5_h_canal' },
    { id: 'c5_market', at: 'market', r: 3, label: '告示', node: 'ch5_h_market' },
    { id: 'c5_wall', at: 'wall_e', r: 3, label: '矮墙', node: 'ch5_h_wall' },
    { id: 'c5_gate', at: 'gate', r: 4, label: '金光门', node: 'ch5_h_gate', if: '!flag.c5_song' },
  ],

  gazes: [
    { image: 'chuncao', at: 'stage', y: 1.5, if: '', range: 60, node: 'ch5_got_chuncao' },
    { image: 'hanya', at: 'drum', y: 9, if: '', range: 80, node: 'ch5_got_hanya' },
    { image: 'fenghuo', at: 'gate', y: 25, if: '', range: 300, node: 'ch5_got_fenghuo' },
    { image: 'luohua', at: 'peony', y: 1, if: '', range: 25, node: 'ch5_got_luohua' },
  ],

  goals: [
    { if: '!flag.c5_stall && !flag.c5_met_xiaoman', text: '去小满从前摆灯摊的地方看看', at: 'xiaoman' },
    { if: '!flag.c5_met_xiaoman', text: '那个字指着街东头', at: 'cellar' },
    { if: '!flag.c5_boxes', text: '看看那几口箱子', at: 'cellar_a' },
    { if: '!flag.c5_met_dufu', text: '断墙那边，头发全白的那个', at: 'dufu' },
    { if: '!flag.c5_letters', text: '替杜甫去坊墙根取信。走草里，别走石板', at: 'letter' },
    { if: '!flag.c5_read', text: '把信带回地窖', at: 'cellar' },
    { if: 'flag.c5_cold && !flag.c5_dawn', text: '火盆，和六口箱子', at: 'cellar_a' },
    { if: '!flag.c5_dawn', text: '天黑还有一阵。趁亮再走走；准备好了就叫小满盖上石板', at: 'cellar' },
    { if: '!flag.c5_song', text: '墙角的位子空着。杜甫在断墙那边', at: 'dufu' },
    { if: '!flag.c5_dufu_gone', text: '金光门', at: 'gate' },
    { if: '', text: '小满在石板边上等你', at: 'cellar' },
  ],

  sides: [
    { id: 'c5_ningbi', title: '二十八个字', if: 'flag.c5_read', done: 'flag.ningbi', text: '有个从洛阳来的人蹲在墙角，不说话。把他带来的东西送出城去。', at: 'peidi' },
    { id: 'c5_wood', title: '左边数第三个', if: 'flag.c5_lantern_seen', done: 'flag.lantern_wood', text: '灯楼的斜撑还是好木头。先问问小满。', at: 'lantern' },
    { id: 'c5_whistle', title: '阿九的哨子', if: 'flag.c5_whistle_side', done: 'flag.c5_whistle_given', text: '阿九不说话。他的泥哨子掉在寺里了。', at: 'temple' },
    { id: 'c5_soldier', title: '幽州的信', if: 'flag.c5_read', done: 'flag.c5_soldier', text: '街口有个兵，铁甲大了一圈。他好像有话要问。', at: 'alley1' },
  ],
};
