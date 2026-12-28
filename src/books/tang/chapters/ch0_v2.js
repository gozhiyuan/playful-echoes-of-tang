// 序章 留白（V2 长卷 'studio' 的雪夜两幅）。剧本 ch0_v2.story。目标：两分钟内伸手进画。
const S = '!flag.c0_signed';
export default {
  id: 'ch0', no: '序章', title: '留白', sub: '2026 · 冬夜 · 西安', scroll: 'studio', scene: 'studio', world: '3d', eras: [2026], variant: null,
  spawn: 'start', time: 'night', weather: 'none', music: 'studio', battery: 87, start: 'ch0_start', paint: 'full', cover: 'cg/c0_lift',
  juan: { to: 36, skip: true }, letters: [], // 序章没有卷末手卷：skip 要导演在 gotoChapter 里认一下；没认之前也只画雪夜两幅
  actors: [{ id: 'cat', name: '墨团', model: 'cat', at: 'cat', pose: 'sit', era: 2026, if: 'flag.c0_signed', talk: 'ch0_idle', wander: 0 }],
  hotspots: [
    { id: 'desk', at: 'desk', r: 1.3, era: 2026, label: '手卷', node: 'ch0_desk', if: S }, { id: 'phone', at: 'phone', r: 1.1, era: 2026, label: '手机', node: 'ch0_phone', if: `flag.c0_soak && ${S}` },
    { id: 'book', at: 'book', r: 1.1, era: 2026, label: '外婆的书', node: 'ch0_book', if: S }, { id: 'lamp', at: 'lamp', r: 1, era: 2026, label: '台灯', node: 'ch0_lampspot', if: S }, { id: 'window', at: 'window', r: 1.8, era: 2026, label: '窗外', node: 'ch0_window', if: S },
    { id: 'shelf', at: 'shelf', r: 2, era: 2026, label: '书架', node: 'ch0_shelf', if: S }, { id: 'door', at: 'door', r: 2, era: 2026, label: '门', node: 'ch0_door', if: S },
  ],
  gazes: [],
  goals: [
    { if: '!flag.c0_soak', text: '看看桌上那卷空白的手卷', at: 'desk' }, { if: '!flag.c0_phone', text: '命纸要闷一会儿。手机在震', at: 'phone' },
    { if: '!flag.c0_book', text: '外婆的书摊在一边，去压平它', at: 'book' }, { if: '!flag.c0_lifted', text: '时候到了。揭开命纸', at: 'desk' }, { if: '', text: '跟上那只猫', at: 'desk' },
  ],
  sides: [],
  needs: { points: ['start', 'window', 'lamp', 'desk', 'desk_me', 'phone', 'book', 'shelf', 'door', 'cat'], panels: ['desk', 'shelf'], cg: ['c0_lift', 'c0_cat'], items: ['phone'] },
};
