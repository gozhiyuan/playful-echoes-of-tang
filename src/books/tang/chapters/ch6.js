import story from './ch6.story?raw';
export default {
  id: 'ch6', no: '第六章', title: '轻舟', sub: '乾元二年 · 春 · 白帝城',
  scene: 'gorge', variant: null, spawn: 'start', time: 'dawn', weather: 'none', music: 'gorge', battery: 4,
  story, start: 'ch6_start', paint: 'full',
  actors: [
    { id: 'libai', name: '李白', model: 'libai_old', at: 'night_b', pose: 'lie', if: 'flag.c6_night && flag.c6_fire', talk: 'ch6_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'night_b', pose: 'sit', if: 'flag.c6_night', talk: 'ch6_libai', wander: 0 },
    { id: 'libai', name: '李白', model: 'libai_old', at: 'libai', pose: 'idle', talk: 'ch6_libai', wander: 0 },
    { id: 'boatman', name: '老艄公', model: 'boatman', at: 'night_c', pose: 'idle', if: 'flag.c6_night', talk: 'ch6_boatman', wander: 0 },
    { id: 'boatman', name: '老艄公', model: 'boatman', at: 'boatman', pose: 'idle', talk: 'ch6_boatman', wander: 0 },
  ],
  // 常驻道具：按条件摆/收（读档重进也在）
  props: [
    { id: 'coat6', model: 'cape', at: 'libai/B', if: 'flag.c6_coat' },
  ],
  hotspots: [
    { id: 'wall', at: 'start', r: 3, label: '城墙', node: 'ch6_wall', if: '!flag.c6_night', auto: false, once: true },
    { id: 'basket', at: 'pier', r: 2.5, label: '鱼篓', node: 'ch6_cat', if: '!flag.c6_night', auto: false, once: true },
  ],
  gazes: [
    { image: 'caiyun', at: 'boat', y: 30, if: '!flag.c6_night', range: 120, node: 'ch6_got_caiyun' },
  ],
  goals: [
    { if: '!flag.c6_met', text: '下到码头，看看是谁在笑', at: 'libai' },
    { if: '!flag.c6_fare', text: '替李白跟老艄公讲讲船钱', at: 'boatman' },
    { if: '!flag.c6_boarded', text: '叫上李白，上船', at: 'libai' },
    { if: '!flag.c6_night', text: '过三峡', at: 'boat' },
    { if: '!flag.c6_fire', text: '到火边坐坐', at: 'night_b' },
    { if: 'flag.c6_fire', text: '跟李白道别', at: 'night_b' },
  ],
  sides: [
    { id: 's_boatman', title: '一日还', if: 'flag.c6_night', done: 'flag.c6_boatman', text: '船尾有人在补船。问问他，江陵到底还有多远。', at: 'night_c' },
  ],
};
