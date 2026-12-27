import story from './ch2.story?raw';
export default {
  id: 'ch2', no: '第二章', title: '长安', sub: '天宝二年 · 上元夜 · 长安', scene: 'changan', variant: 'sheng',
  spawn: 'start', time: 'night', weather: 'none', music: 'changan', battery: 38,
  story, start: 'ch2_start', paint: 'blank',
  // 演出用的站位与机位
  setup(w) {
    const p = (n, x, z, d = 0, y = null) => w.point(n, x, z, d, y), sh = (o) => { w.shots = { ...w.shots, ...o }; };
    p('xm_lamp', 5.28, 25.8, 312, .98); p('xm_lampf', 5.05, 26.72, 165); p('xm_lampk', 4.45, 25.85, 95); p('xm_me', 3.6, 27.7, 140); p('xm_lao', 2.7, 25.7, 100); p('xm_far', .4, 31.5, 150);
    p('xm_paper', 2.7, 28.1, 0, .44); p('xm_seat', 2.7, 28.8, 180); p('xm_seatb', 3.45, 28.35, 240); p('xm_guide', 3.0, 29.2, 190); p('xm_sign', 5.12, 25.94, 312, .4); p('xm_signf', 4.3, 26.7, 132); p('xm_home', 1.6, 37, 0);
    sh({ 'badlamp near': [[4.2, 1.42, 26.55], [5.25, 1.02, 25.8], 42], 'xm_paper mid': [[1.5, 1.45, 26.3], [2.95, .85, 28.7], 44], 'xm_sign near': [[3.3, 1.5, 27.1], [5.1, .55, 25.9], 42], 'xm_paper near': [[2.95, 1.35, 28.95], [2.72, .42, 28.15], 40] });
    p('tw_hang', -.7, -7.55, 0, 1.95); p('tw_hangf', -.7, -6.6, 180); p('tw_hangk', -.35, -6.65, 180); p('tw_from', 5, 4.5, 220); p('tw_lb', -2.4, -1.2, 180); p('tw_me', 0, -3.2, 180); p('tw_xm', .9, -4.6, 180);
    sh({ 'tw_hang mid': [[1.5, 1.9, -4], [-.6, 1.5, -7.4], 42], 'tw_hang near': [[-.5, 1.9, -5.4], [-.7, 2.1, -7.7], 42], 'tw_hang close': [[-.6, 2.0, -6.3], [-.7, 2.05, -7.7], 40] });
    sh({ 'lantern low': [[.6, 1.1, 5.5], [0, 8.6, -13], 60], 'lantern wide': [[1.5, 2.4, 15], [0, 7.2, -13], 52], 'libai full': [[-25.1, 1.45, -2.2], [-26.7, .35, -4.3], 48] });
    p('stage_c', 16.7, -5.7, 270); p('stage_d', 15.4, -4.5, 90); p('stage_f', 12, -5.5, 90); p('stage_l', 12.2, -6.8, 90); p('stage_x', 12.3, -4.2, 90); p('stage_h', 12.8, -8.2, 70);
    sh({ 'stage_c wide': [[9.6, 2.6, -2.4], [16.2, 1.2, -5.4], 40], 'stage_f wide': [[14.5, 2.4, -8.6], [11.6, .5, -4.2], 46] });
    p('wall_mid', 20.55, -35.9, 0); p('wall_top', 20.55, -35.9, 0, 3.08); p('wall_eb', 21.25, -35.8, 270); p('wall_wb', 19.6, -36, 90); p('wall_me', 23.4, -34, 220);
    sh({ 'wall_mid wide': [[20.5, 5.2, -29.4], [20.4, .9, -36], 44], 'wall_top near': [[22.7, 3.55, -34.3], [20.55, 2.95, -35.9], 38] });
    p('sh_stove', -27.0, 33.3, 270); p('sh_letter', -26.64, 33.3, 270, 1.42); w.circles?.push({ x: -27, z: 33.3, r: .42 }, { x: -27, z: 34.2, r: .3 }); sh({ 'sh_letter near': [[-28.3, 1.72, 32.45], [-26.7, 1.36, 33.35], 36] }); p('cg_me', 21.5, 37.3, 270); p('cg_wh', 18.9, 37.3, 90); sh({ 'gd_open low': [[46.0, .55, 40.8], [46.55, 2.3, 37], 54], 'gd_table near': [[50.3, 1.5, 39.3], [48.9, .5, 37.4], 42] }); p('gd_table', 48.6, 37.4, 0, .4); p('gd_me', 47.5, 36.45, 90); p('gd_open', 46.4, 37.2, 200);
  },
  props: [
    { id: 'stove', at: 'sh_stove' },
    { id: 'gletter', model: 'granny_letter_up', at: 'sh_letter', scale: 1.5, if: 'flag.granny_letter' },
  ],
  actors: [
    { id: 'xiaoman', name: '小满', model: 'xiaoman_child', at: 'lantern', pose: 'idle', if: 'flag.c2_tower && !flag.c2_drum', talk: 'ch2_xiaoman' },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_child', at: 'xiaoman', pose: 'idle', if: '!flag.c2_promise', talk: 'ch2_xiaoman' },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'garden_b', pose: 'sit', if: 'flag.c2_home', talk: 'ch2_libai' },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'alley1', pose: 'sleep', if: 'flag.c2_drum', talk: 'ch2_libai' },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'lantern', pose: 'idle', if: 'flag.c2_tower', talk: 'ch2_libai' },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'tavern_b', pose: 'drink', if: 'flag.c2_reunion', talk: 'ch2_libai' },
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'tavern_b', pose: 'sleep', if: '', talk: 'ch2_libai' },
    { id: 'hezhizhang', name: '贺知章', model: 'hezhizhang', at: 'stage_h', pose: 'cheer', if: 'flag.c2_tower && !flag.c2_drum', talk: 'ch2_hezhi' },
    { id: 'hezhizhang', name: '贺知章', model: 'hezhizhang', at: 'tavern_a', pose: 'sit', if: '!flag.c2_drum', talk: 'ch2_hezhi' },
    { id: 'huji', name: '胡姬', model: 'huji', at: 'stage', pose: 'idle', if: 'flag.c2_tower && !flag.c2_drum', talk: 'ch2_huji' },
    { id: 'huji', name: '胡姬', model: 'huji', at: 'tavern_c', pose: 'idle', if: '!flag.c2_drum', talk: 'ch2_huji' },
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'wangwei', pose: 'sit', if: '!flag.c2_drum', talk: 'ch2_wangwei' },
    { id: 'chaoheng', name: '晁衡', model: 'chaoheng', at: 'chaoheng', pose: 'idle', if: '!flag.c2_drum', talk: 'ch2_chaoheng' },
    { id: 'shisheng', name: '石生', model: 'villager_m', at: 'market', pose: 'idle', if: '!flag.c2_drum', talk: 'ch2_shisheng' },
    { id: 'laoru', name: '老儒', model: 'villager_m', at: 'bridge', pose: 'idle', if: 'flag.c2_sign && !flag.c2_drum', talk: 'ch2_laoru' },
    { id: 'wuhou', name: '武侯', model: 'soldier_tang', at: 'drum', pose: 'idle', if: '!flag.c2_drum || flag.c2_caught && !flag.c2_home', talk: 'ch2_wuhou_talk' },
  ],
  hotspots: [
    { id: 'lantern', at: 'lantern', r: 5, label: '灯楼', node: 'ch2_lantern', if: '!flag.c2_tower' },
    { id: 'bridge', at: 'bridge', r: 3, label: '桥栏', node: 'ch2_bridge_spot' },
    { id: 'canal', at: 'canal', r: 3, label: '河灯', node: 'ch2_canal' },
    { id: 'gate', at: 'gate', r: 4, label: '金光门', node: 'ch2_gate' },
    { id: 'cellar', at: 'cellar', r: 2.5, label: '地窖', node: 'ch2_cellar' },
    { id: 'drum', at: 'drum', r: 4, label: '大鼓', node: 'ch2_drum_spot' },
    { id: 'market', at: 'market', r: 3, label: '夜市', node: 'ch2_market_spot' },
    { id: 'temple', at: 'temple', r: 3, label: '东墙', node: 'ch2_temple_spot' },
    { id: 'stage', at: 'stage', r: 3, label: '圆毯', node: 'ch2_stage_spot', if: '!flag.c2_tower' },
    { id: 'peony', at: 'peony', r: 3, label: '牡丹', node: 'ch2_peony', if: 'flag.c2_home' },
    { id: 'gtable', at: 'garden_c', r: 2.5, label: '石桌', node: 'ch2_garden_c', if: 'flag.c2_home' },
  ],
  gazes: [
    { image: 'denghuo', at: 'lantern', y: 14, range: 90 },
    { image: 'huxuan', at: 'stage', y: 1.6, range: 30, if: 'flag.c2_tower && !flag.c2_drum' },
    { image: 'gusheng', at: 'drum', y: 9, range: 60, if: 'flag.c2_drum' },
    { image: 'mudan', at: 'peony', y: 0.9, range: 22, if: 'flag.c2_home', node: 'ch2_got_mudan' },
    { image: 'mingyue', at: 'drum', y: 60, range: 200, node: 'ch2_got_mingyue' },
    { image: 'yingzi', at: 'garden_b', y: 0.1, range: 14, if: 'flag.c2_home', node: 'ch2_got_yingzi' },
  ],
  goals: [
    { if: '!flag.xiaoman_word', text: '那边有人在笑一盏灯。过去看看', at: 'xiaoman' },
    { if: '!flag.c2_sign && !flag.c2_br', text: '上桥看看灯，等小满把字练顺', at: 'bridge' },
    { if: '!flag.c2_sign', text: '回小满的灯摊，她说还有活儿', at: 'xiaoman' },
    { if: '!flag.c2_duel', text: '去胡姬酒肆，找李白', at: 'tavern_a' },
    { if: '!flag.c2_reunion', text: '把桌子底下那位叫醒', at: 'tavern_b' },
    { if: '!flag.c2_tower', text: '闯关：灯楼下在猜灯谜，李白也在（点灯前，还可以在城里走走）', at: 'lantern' },
    { if: '!flag.c2_dance', text: '闯关：胡旋台转起来了，去找米七娘', at: 'stage' },
    { if: '!flag.c2_promise', text: '街空了。去跟小满道个别', at: 'xiaoman' },
    { if: '!flag.c2_home', text: '闯关：宵禁了。去墙根背上李白，躲开武侯送他回家', at: 'alley1' },
    { if: '', text: '月亮正好。陪李白喝一杯', at: 'garden_b' },
  ],
  sides: [
    { id: 'silence', title: '两个人的沉默', if: 'flag.c2_sil_start && (!flag.c2_drum || flag.silence)', done: 'flag.silence', text: '李白与王维从不提起对方。分别去问，再回来告诉晁衡', at: 'chaoheng' },
    { id: 'wall', title: '隔墙', if: "flag.silence && (!flag.c2_drum || flag.silence=='mediated')", done: "flag.silence=='mediated'", text: '也许可以请他们隔着一道墙，合一支曲子。跟晁衡商量（静3 或 情3）', at: 'chaoheng' },
    { id: 'hungry', title: '灯响', if: 'flag.c2_hungry && (!flag.c2_drum || flag.c2_fed)', done: 'flag.c2_fed', text: '小满的“灯”饿了。市集上有刚出炉的胡饼', at: 'market' },
    { id: 'son', title: '断了一截的眉毛', if: 'flag.c1_granny_bye', done: 'flag.c2_shi1', text: '阿婆的儿子石生，在长安学做饼', at: 'market' },
  ],
};
