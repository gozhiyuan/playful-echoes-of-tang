import story from './ch7.story?raw';
export default {
  id: 'ch7', no: '第七章', title: '问月', sub: '宝应元年 · 冬 · 当涂',
  scene: 'caishi', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'caishi', battery: 1,
  story, start: 'ch7_start', paint: 'full',
  actors: [
    // 月下长桌（隐藏真结局）
    { id: 'libai', name: '李白', model: 'libai_mid', at: 'banquet_a', pose: 'sit', if: 'flag.banquet', wander: 0 },
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'banquet_b', pose: 'sit', if: 'flag.banquet', wander: 0 },
    { id: 'dufu', name: '杜甫', model: 'dufu', at: 'banquet_c', pose: 'sit', if: 'flag.banquet', wander: 0 },
    { id: 'hezhizhang', name: '贺知章', model: 'hezhizhang', at: 'banquet_d', pose: 'sit', if: 'flag.banquet', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_child', at: 'banquet_e', pose: 'sit', if: 'flag.banquet', wander: 0 },
    // 当涂
    { id: 'libai', name: '李白', model: 'libai_old', at: 'river', pose: 'sit', if: 'flag.c7_atriver && !flag.c7_gone', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'bed', pose: 'sit', if: '!flag.c7_gone', talk: 'ch7_libai', wander: 0 },
    { id: 'liyangbing', name: '李阳冰', model: 'liyangbing', at: 'desk', pose: 'write', if: 'flag.c7_dawn && !flag.banquet', talk: 'ch7_yb', wander: 0 },
    { id: 'liyangbing', name: '李阳冰', model: 'liyangbing', at: 'desk', pose: 'write', if: 'flag.c7_xm && !flag.c7_duel && !flag.banquet', talk: 'ch7_yb', wander: 0 },
    { id: 'liyangbing', name: '李阳冰', model: 'liyangbing', at: 'yangbing', pose: 'row', if: '!flag.c7_yb && !flag.banquet', talk: 'ch7_yb', wander: 0 },
    { id: 'liyangbing', name: '李阳冰', model: 'liyangbing', at: 'yangbing', pose: 'idle', if: '!flag.banquet', talk: 'ch7_yb', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'river_b', pose: 'idle', if: 'flag.c7_dawn', talk: 'ch7_xm', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'porch', pose: 'idle', if: 'flag.c7_duel', talk: 'ch7_xm', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'xiaoman', pose: 'write', if: 'flag.c7_xm', talk: 'ch7_xm', wander: 0 },
    { id: 'xiaoman', name: '小满', model: 'xiaoman_adult', at: 'path', pose: 'idle', if: 'flag.c7_wine', talk: 'ch7_xm', wander: 0 },
  ],
  // 常驻道具：按条件摆/收（读档重进也在）
  props: [
    { id: 'brm', model: 'broom', at: 'liyangbing/R', if: '!flag.c7_yb && !flag.banquet' },
    { id: 'brm', model: 'broom', at: 'yangbing+-.6,.78,-1.65', if: 'flag.c7_yb && !flag.banquet' },
    { id: 'bx', model: 'crate', scale: .9, at: 'xiaoman/B', if: 'flag.c7_wine && !flag.c7_xm' },
    { id: 'bx', model: 'crate', scale: .9, at: 'me/B', if: 'flag.c7_xm && !flag.c7_copy' },
    { id: 'bx', model: 'crate', scale: .9, at: 'desk+1.75,0,-.25', if: 'flag.c7_copy && !flag.banquet' },
  ],
  hotspots: [
    { id: 'banquet', at: 'banquet_f', r: 5, label: '长桌', node: 'ch7_banquet', if: 'flag.banquet && !flag.gongyue', auto: true, once: false },
    { id: 'pine', at: 'snowpine', r: 3, label: '老松', node: 'ch7_pine', if: '!flag.banquet', auto: false, once: false },
    { id: 'draft', at: 'desk', r: 2.2, label: '砚台底下的纸', node: 'ch7_desk', if: 'flag.c7_xm && !flag.c7_desk && !flag.last_night', auto: false, once: true },
    { id: 'moon', at: 'river', r: 4, label: '看月亮', node: 'ch7_moon', if: 'flag.c7_phone && !flag.c7_moon', auto: false, once: false },
    { id: 'moon2', at: 'river', r: 4, label: '再看一眼', node: 'ch7_moon_again', if: 'flag.c7_moon && !flag.last_night', auto: false, once: true },
    { id: 'cup_moon', at: 'river', r: 2.5, label: '空盏', node: 'ch7_cup', if: "flag.c7_dawn && flag.last_night=='moon' && !flag.banquet", auto: false, once: true },
    { id: 'cup_bed', at: 'bedside', r: 2.5, label: '空盏', node: 'ch7_cup', if: "flag.c7_dawn && flag.last_night=='bed' && !flag.banquet", auto: false, once: true },
  ],
  gazes: [
    { image: 'guyan', at: 'river', y: 14, if: '!flag.c7_phone', range: 120, node: 'ch7_got_guyan' },
    { image: 'jiangyue', at: 'moon', y: 0, if: 'flag.c7_phone && !flag.last_night', range: 200, node: 'ch7_got_moon' },
  ],
  goals: [
    { if: 'flag.banquet', text: '坐下来', at: 'banquet_f' },
    { if: '!flag.c7_yb', text: '屋前有人在扫雪，去问一声', at: 'yangbing' },
    { if: '!flag.c7_libai', text: '进屋，见李白', at: 'bedside' },
    { if: '!flag.c7_wine && !item.xuejiu', text: '东边松树底下，雪里埋着一壶', at: 'snowpine' },
    { if: '!flag.c7_wine', text: '把酒带回去。别让人看见', at: 'bedside' },
    { if: '!flag.c7_xm', text: '有人踩着雪来了，去路口迎一迎', at: 'path' },
    { if: '!flag.c7_copy', text: '帮小满理诗稿', at: 'xiaoman' },
    { if: '!flag.c7_duel', text: '李白在叫你', at: 'bedside' },
    { if: '!flag.c7_phone', text: '再陪他坐一会儿', at: 'bedside' },
    { if: '!flag.c7_moon', text: '去江边，替他看一眼月亮（矶下有条小船）', at: 'river' },
    { if: '!flag.last_night', text: '回去告诉他', at: 'bedside' },
    { if: '!flag.final', text: '小满在江边洗砚', at: 'river_b' },
  ],
  sides: [
    { id: 's_dapeng', title: '半张纸', if: 'item.dapeng_gao || flag.c7_dapeng', done: 'flag.c7_dapeng', text: '砚台底下压着没写完的几行。拿去问他。', at: 'bedside' },
    { id: 's_preface', title: '序', if: 'flag.c7_dawn', done: 'flag.c7_preface', text: '李阳冰在写一篇序，停在了一个地方。', at: 'desk' },
  ],
};
