// 尾声 晨光（V2 长卷 'studio' 的早上两幅）。剧本 ch8_v2.story。
// flag.final=='stay' 时整章由 ch8_start 以演出播完（小周视角，玩家不出场），不进入自由行动。
const E = 2026, P = '!flag.c8_book';
export default {
  id: 'ch8', no: '尾声', title: '晨光', sub: '2026 · 雪后 · 西安', scroll: 'studio', scene: 'studio', variant: null,
  spawn: 'm_desk_me', time: 'dawn', weather: 'none', music: 'studio', battery: null, cat: false, start: 'ch8_start', paint: 'full', cover: 'cg/c8_full', juan: { skip: true }, letters: [],
  actors: [{ id: 'xiaozhou', name: '小周', model: 'xiaozhou', at: 'm_door_in', pose: 'idle', era: E, if: 'flag.c8_zhou_in', talk: 'ch8_idle', wander: 0 }],
  hotspots: [
    { id: 'desk', at: 'm_desk', r: 1.3, era: E, label: '手卷', node: 'ch8_desk', if: P }, { id: 'phone', at: 'm_phone', r: 1.1, era: E, label: '手机', node: 'ch8_phone', if: `flag.c8_scroll && !flag.c8_phone && ${P}` },
    { id: 'book', at: 'm_book', r: 1.1, era: E, label: '外婆的书', node: 'ch8_grandma', if: P }, { id: 'window', at: 'm_window', r: 1.8, era: E, label: '窗外', node: 'ch8_window', if: P }, { id: 'lamp', at: 'm_lamp', r: 1, era: E, label: '台灯', node: 'ch8_lamp', if: P },
    { id: 'shelf', at: 'm_shelf', r: 2, era: E, label: '李太白全集', node: 'ch8_shelf', if: P }, { id: 'door', at: 'm_door', r: 2, era: E, label: '门', node: 'ch8_door', if: P },
  ],
  gazes: [],
  goals: [
    { if: '!flag.c8_scroll', text: '看看桌上的手卷', at: 'm_desk' }, { if: '!flag.c8_peel', text: '把剩下的命纸揭完', at: 'm_desk' }, { if: '!flag.c8_book', text: '去书架上，查一个字', at: 'm_shelf' },
  ],
  sides: [],
  needs: { points: ['m_desk', 'm_desk_me', 'm_phone', 'm_book', 'm_window', 'm_lamp', 'm_shelf', 'm_shelf_me', 'm_door', 'm_door_in', 'm_chair', 'm_desk_b'], panels: ['m_desk', 'm_shelf'], cg: ['c8_full', 'c8_moon'], items: ['phone', 'book', 'mug'] },
};
