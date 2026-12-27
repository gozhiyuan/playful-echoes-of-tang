import story from './ch8.story?raw';
// 尾声。flag.final=='stay' 时整章由 ch8_start 以演出形式播完（小周视角，玩家隐藏），不进入自由行动。
export default {
  id: 'ch8', no: '尾声', title: '晨光', sub: '2026 · 雪后 · 西安', scene: 'studio', variant: null,
  spawn: 'desk', time: 'dawn', weather: 'none', music: 'studio', battery: null, cat: false,
  story, start: 'ch8_start', paint: 'full',
  setup(w) { Object.assign(w.shots, { 'log near': [[.42, 1.42, -.55], [.42, .8, -1.08], 40], 'small near': [[-1.06, 1.3, -1.02], [-1.08, .8, -1.36], 32] }); },
  actors: [{ id: 'xiaozhou', name: '小周', model: 'xiaozhou', at: 'door', pose: 'idle', if: 'flag.c8_zhou_in', wander: 0 }], // 只由剧情 @show 出场
  hotspots: [
    { id: 'desk', at: 'desk', r: 2, label: '手卷', node: 'ch8_desk', if: '!flag.c8_peel', auto: false, once: false },
    { id: 'corner', at: 'desk', r: 2, label: '那滴墨', node: 'ch8_corner', if: 'flag.c8_peel', auto: false, once: false },
    { id: 'phone', at: 'phone', r: 1.6, label: '手机', node: 'ch8_phone', if: 'flag.c8_scroll', auto: false, once: true },
    { id: 'book', at: 'book', r: 1.6, label: '外婆的书', node: 'ch8_grandma', if: '', auto: false, once: false },
    { id: 'window', at: 'window', r: 2, label: '窗外', node: 'ch8_window', if: '', auto: false, once: false },
    { id: 'lamp', at: 'lamp', r: 1.6, label: '台灯', node: 'ch8_lamp', if: '', auto: false, once: false },
    { id: 'shelf', at: 'shelf', r: 2, label: '李太白全集', node: 'ch8_shelf', if: '', auto: false, once: false },
    { id: 'door', at: 'door', r: 2, label: '门', node: 'ch8_door', if: '', auto: false, once: false },
  ],
  gazes: [],
  goals: [
    { if: '!flag.c8_scroll', text: '看看桌上的手卷', at: 'desk' },
    { if: '!flag.c8_peel', text: '把剩下的命纸揭完', at: 'desk' },
    { if: '!flag.c8_book', text: '去书架上，查一个字', at: 'shelf' },
  ],
  sides: [],
};
