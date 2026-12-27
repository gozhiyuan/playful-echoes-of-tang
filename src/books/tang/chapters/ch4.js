import story from './ch4.story?raw';

const DAY2 = 'flag.one_more_day && !flag.c4_extra_done';

export default {
  id: 'ch4', no: '第四章', title: '将进酒', sub: '天宝四载 · 秋 · 嵩山颍阳山居',
  scene: 'songshan', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'songshan', battery: 15,
  paint: 'blank',
  story, start: 'ch4_start',

  // 同一 id 从上到下取第一条满足者
  actors: [
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'terrace', pose: 'sit', if: DAY2, talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'shimen', pose: 'idle', if: 'flag.c4_morning && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'seat1', pose: 'sleep', if: 'flag.c4_song && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'terrace', pose: 'sit', if: 'flag.c4_feast && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'seat1', pose: 'drink', if: 'flag.c4_met_dufu && !flag.c4_parted', talk: 'ch4_libai', wander: 0 },

    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'grass2', pose: 'lie', if: DAY2, talk: 'ch4_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'shimen_b', pose: 'idle', if: 'flag.c4_morning && !flag.c4_parted', talk: 'ch4_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'table', pose: 'write', if: 'flag.c4_met_dufu && !flag.c4_parted', talk: 'ch4_dufu', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'gate', pose: 'write', if: '!flag.c4_met_dufu', talk: 'ch4_dufu', wander: 0 },

    { id: 'cenxun', name: '岑勋', model: 'cenxun', at: 'seat3', pose: 'sit', if: DAY2, talk: 'ch4_cen_extra', wander: 0 },
    { id: 'cenxun', name: '岑勋', model: 'cenxun', at: 'seat3', pose: 'sit', if: 'flag.c4_met_dufu && !flag.c4_morning', talk: 'ch4_cenxun', wander: 0 },
    { id: 'yuandanqiu', name: '元丹丘', model: 'yuandanqiu', at: 'seat4', pose: 'lie', if: 'flag.c4_met_dufu && !flag.c4_morning', talk: 'ch4_danqiu', wander: 0 },
    { id: 'wineboy', name: '沽酒童子', model: 'child', at: 'horse', pose: 'idle', if: '!flag.c4_feast', talk: 'ch4_boy', wander: 1 },
    { id: 'horse', name: '五花马', model: 'horse', at: 'horse', pose: 'idle', if: '!flag.c4_wine', wander: 0 },
  ],

  // 常驻道具：按条件摆/收（读档重进也在）
  props: [
    { id: 'puffer', at: 'libai/B', if: 'flag.c4_met_dufu && !flag.c4_wine' },
    { id: 'coat', model: 'jacket', at: 'horse+-4.6,1.55,4.1', if: 'flag.c4_wine && !flag.c4_feast' },
    { id: 'jarA', model: 'jar', at: 'table+1.9,0,1.3', if: 'flag.c4_feast && !flag.c4_morning' },
    { id: 'jarB', model: 'jar', at: 'table+2.3,0,.9', rot: 70, if: 'flag.c4_feast && !flag.c4_morning' },
    { id: 'jarT', model: 'jar', at: 'terrace+.5,0,-.55', if: 'flag.c4_feast && !flag.c4_song' },
    { id: 'pg1', model: 'sheet', scale: 1.5, at: 'grass1+.3,.05,.3', rot: 25, if: '!flag.c4_grass1' },
    { id: 'pg2', model: 'sheet', scale: 1.5, at: 'grass2+.2,.05,.4', rot: -40, if: '!flag.c4_grass2 && !(' + DAY2 + ')' },
    { id: 'pg3', model: 'sheet', scale: 1.5, at: 'grass3+0,.3,.9', rot: 60, if: '!flag.c4_grass3' },
    { id: 'robe', model: 'cape', at: 'libai/B', if: 'flag.c4_song && flag.c4_dufu_night && !flag.c4_morning' },
    ...[0, 1, 2, 3].map((i) => ({ id: i ? 'pile' + i : 'pile', model: 'feather', scale: 1.4, at: 'seat5+' + [.45, .52, .4, .47][i] + ',' + [.05, .06, .07, .1][i] + ',' + [.35, .3, .28, .33][i], rot: i * 70, if: 'flag.c4_morning && !flag.c4_parted' })),
    { id: 'packL', model: 'bundle', at: 'libai/B', if: 'flag.c4_morning && !flag.c4_parted && !(' + DAY2 + ')' },
    { id: 'packD', model: 'bundle', at: 'dufu/B', if: 'flag.c4_morning && !flag.c4_parted && !(' + DAY2 + ')' },
    { id: 'leg', model: 'lambleg', scale: 1.5, at: 'table+0,.43,1.75', rot: 90, if: DAY2 },
    { id: 'legcup', model: 'cup', scale: 2.4, at: 'table+.5,.42,1.6', if: DAY2 },
  ],

  hotspots: [
    { id: 'c4_gate_auto', at: 'gate', r: 5, label: '山门', node: 'ch4_dufu', if: '!flag.c4_met_dufu', auto: true, once: true },
    { id: 'c4_desk', at: 'gate', r: 3, label: '账桌', node: 'ch4_h_desk', if: 'flag.c4_met_dufu && !flag.c4_parted' },
    { id: 'c4_table', at: 'table', r: 3, label: '席', node: 'ch4_hall', if: 'flag.c4_met_dufu && !flag.c4_parted' },
    { id: 'c4_seats', at: 'hall', r: 3, label: '蒲团', node: 'ch4_h_seats', if: 'flag.c4_met_dufu' },
    { id: 'c4_furnace', at: 'furnace', r: 3, label: '丹炉', node: 'ch4_furnace' },
    { id: 'c4_horse', at: 'horse', r: 3, label: '马棚', node: 'ch4_horse' },
    { id: 'c4_terrace', at: 'terrace_b', r: 2.5, label: '木牌', node: 'ch4_h_hut' },
    { id: 'c4_grass1', at: 'grass1', r: 2.5, label: '草丛', node: 'ch4_grass_a' },
    { id: 'c4_grass2', at: 'grass2', r: 2.5, label: '草坡', node: 'ch4_grass_b', if: '!(' + DAY2 + ')' },
    { id: 'c4_grass3', at: 'grass3', r: 2.5, label: '崖边', node: 'ch4_grass_c' },
    { id: 'c4_cliffpine', at: 'cliffpine', r: 3, label: '歪松', node: 'ch4_h_cliffpine' },
    { id: 'c4_shimen', at: 'shimen', r: 4, label: '石门', node: 'ch4_h_shimen', if: '!flag.c4_morning' },
    { id: 'c4_shimen2', at: 'shimen', r: 4, label: '石门', node: 'ch4_shimen', if: 'flag.c4_morning' },
    { id: 'c4_exit', at: 'gate', r: 4, label: '山门', node: 'ch4_exit', if: 'flag.c4_parted' },
    { id: 'c4_exit2', at: 'exit', r: 4, label: '下山', node: 'ch4_exit' },
  ],

  gazes: [
    { image: 'huanghe', at: 'river', y: 2, if: '', range: 300, node: 'ch4_got_huanghe' },
    { image: 'luori', at: 'river', y: 18, if: 'flag.c4_feast && !flag.c4_song', range: 300, node: 'ch4_got_luori' },
    { image: 'qiufeng', at: 'grass1', y: 1, if: '', range: 40, node: 'ch4_got_qiufeng' },
    { image: 'changjian', at: 'cliffpine', y: 1.8, if: 'flag.c4_h_sword && flag.c4_met_libai', range: 25, node: 'ch4_got_changjian' },
  ],

  goals: [
    { if: '!flag.c4_met_dufu', text: '山门口有个记账的人', at: 'gate' },
    { if: '!flag.c4_met_libai', text: '进堂上去。有人在里头倒空酒壶', at: 'seat1' },
    { if: '!flag.c4_lamb && !flag.c4_wine', text: '没有酒，没有肉。去看看丹炉，再去马棚找沽酒的孩子', at: 'furnace' },
    { if: '!flag.c4_lamb', text: '丹丘的丹炉，闻着不像在炼丹', at: 'furnace' },
    { if: '!flag.c4_wine', text: '去马棚边，跟沽酒的孩子换酒', at: 'horse' },
    { if: '!flag.c4_feast', text: '闯关：酒肉齐了，回堂上投壶、开席', at: 'seat1' },
    { if: '!flag.c4_song', text: '李白一个人去了露台', at: 'terrace' },
    { if: '!flag.c4_morning', text: '别人都睡了，杜甫还在抄', at: 'table' },
    { if: DAY2, text: '今天没有什么事要做。羊腿在桌上，不急', at: 'table' },
    { if: '!flag.c4_parted', text: '石门', at: 'shimen' },
    { if: '', text: '回山门', at: 'gate' },
  ],

  sides: [
    { id: 'c4_draft', title: '长短一样的句子', if: 'flag.c4_draft_ask', done: 'flag.dufu_draft', text: '杜甫有三张纸被风吹到了西北坡的草里。他说是账。', at: 'grass1' },
    { id: 'c4_sword', title: '待我来取', if: 'flag.c4_h_sword', done: 'image.changjian', text: '崖边歪松上钉着李白的剑。等见过他，再去看看剑身。', at: 'cliffpine' },
  ],
};
