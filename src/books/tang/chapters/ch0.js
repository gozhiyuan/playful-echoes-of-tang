import story from './ch0.story?raw';
export default {
  id: 'ch0', no: '序章', title: '留白', sub: '2026 · 冬夜 · 西安', scene: 'studio', variant: null,
  spawn: 'start', time: 'night', weather: 'none', music: 'studio', battery: 87,
  story, start: 'ch0_start', paint: 'full',
  setup(w) { Object.assign(w.shots, { 'words near': [[-.55, 1.5, -.75], [-.62, .8, -1.12], 42], 'log near': [[.42, 1.42, -.55], [.42, .8, -1.08], 40], 'phone near': [[1.45, 1.75, -1.25], [1.72, 1.32, -.42], 40] }); },
  actors: [
    { id: 'cat', name: '墨团', model: 'cat', at: 'cat', if: 'flag.c0_signed', wander: 0 },
  ],
  hotspots: [
    { id: 'desk', at: 'desk', r: 2, label: '手卷', node: 'ch0_desk', if: '!flag.c0_signed' },
    { id: 'phone', at: 'phone', r: 1.6, label: '手机', node: 'ch0_phone', if: 'flag.c0_soak' },
    { id: 'book', at: 'book', r: 1.6, label: '外婆的书', node: 'ch0_book' },
    { id: 'window', at: 'window', r: 2, label: '窗外', node: 'ch0_window' },
    { id: 'shelf', at: 'shelf', r: 2, label: '书架', node: 'ch0_shelf' },
    { id: 'lamp', at: 'lamp', r: 1.6, label: '台灯', node: 'ch0_lampspot' },
    { id: 'door', at: 'door', r: 2, label: '门', node: 'ch0_door' },
  ],
  gazes: [
    { image: 'gudeng', at: 'lamp', y: 1.2, range: 14, node: 'ch0_got_gudeng' },
  ],
  goals: [
    { if: '!flag.c0_soak', text: '看看桌上那卷空白的手卷', at: 'desk' },
    { if: '!flag.c0_phone', text: '等命纸润透。手机在震', at: 'phone' },
    { if: '!flag.c0_book', text: '外婆的书摊在一边，去压平它', at: 'book' },
    { if: '!flag.c0_lifted', text: '时候到了。揭开命纸', at: 'desk' },
    { if: '', text: '跟上那只猫', at: 'desk' },
  ],
  sides: [],
};
