// 尾声 晨光（V2 长卷 'studio' 的早上两幅）。剧本 ch8_v2.story。
// flag.final=='stay' 时整章由 ch8_start 以演出播完（小周视角，玩家不出场），不进入自由行动。
const E = 2026, P = '!flag.c8_book';
export default {
  ready: true, id: 'ch8', no: '尾声', title: '晨光', sub: '2026 · 雪后 · 西安', scroll: 'studio', scene: 'studio', world: '3d', eras: [2026], variant: null,
  spawn: 'm_desk_me', time: 'dawn', weather: 'none', music: 'studio', battery: null, cat: false, start: 'ch8_start', paint: 'full', cover: 'juan/fall', juan: { skip: true }, letters: [],
  actors: [{ id: 'xiaozhou', name: '小周', model: 'xiaozhou', at: 'm_door_in', pose: 'idle', era: E, if: 'flag.c8_zhou_in', talk: 'ch8_idle', wander: 0 }],
  hotspots: [
    { id: 'desk', at: 'm_desk', r: 1.3, era: E, label: '手卷', node: 'ch8_desk', if: P }, { id: 'phone', at: 'm_phone', r: 1.1, era: E, label: '手机', node: 'ch8_phone', if: `flag.c8_scroll && !flag.c8_phone && ${P}` },
    { id: 'book', at: 'm_book', r: 1.1, era: E, label: '外婆的书', node: 'ch8_grandma', if: P }, { id: 'window', at: 'm_window', r: 1.8, era: E, label: '窗外', node: 'ch8_window', if: P }, { id: 'lamp', at: 'm_lamp', r: 1, era: E, label: '台灯', node: 'ch8_lamp', if: P },
    { id: 'pot', at: 'm_pot', r: 1.6, era: E, label: '碎酒壶', node: 'ch8_hu', if: `flag.c0_hu && flag.c8_peel && !flag.c8_hu && ${P}` }, { id: 'shelf', at: 'm_shelf', r: 2, era: E, label: '李太白全集', node: 'ch8_shelf', if: P }, { id: 'door', at: 'm_door', r: 2, era: E, label: '门', node: 'ch8_door', if: P },
  ],
  gazes: [],
  // 日志上那个“满”，不提示。教过了
  lines: { stroke: { ch8_peel: { ch: '满', hint: '', miss: '' } } },
  goals: [
    { if: '!flag.c8_scroll', text: '看看桌上的手卷', at: 'm_desk' }, { if: '!flag.c8_peel', text: '把剩下的命纸揭完', at: 'm_desk' }, { if: '!flag.c8_book', text: '去书架上，查一个字', at: 'm_shelf' },
  ],
  sides: [],
  needs: { points: ['m_desk', 'm_desk_me', 'm_phone', 'm_book', 'm_window', 'm_lamp', 'm_shelf', 'm_shelf_me', 'm_door', 'm_door_in', 'm_chair', 'm_desk_b', 'm_kshu', 'm_kjuan', 'm_kxin'], panels: ['m_desk', 'm_shelf'], cg: ['c8_full', 'c8_moon', 'c8_hu'], items: ['phone', 'book', 'mug', 'cup', 'note', 'tashu', 'juan_wo', 'juan_bai'] },
  add: {
    codex: {
      c8_hu: { title: '壶上的诗', type: '疑', text: '长沙窑在今湖南长沙铜官一带，盛于中晚唐，工匠把民间流传的诗句写在瓷壶上。同一首“君生我未生”在好几件壶上见过，字句略有出入，都没有作者名。清人编《全唐诗》的时候，它们还在土里。今人补编唐诗，把它收进去了。', src: '长沙窑出土瓷器题诗，据通行介绍，没有对到考古报告；这一只缺片的壶是虚构' },
    },
    poems: {
      c8_jingye: { title: '静夜思', author: '李白', year: '作年不详，一说开元十四年（726）秋，扬州', en_title: 'Thoughts on a Quiet Night',
        lines: ['床前看月光', '疑是地上霜', '举头望山月', '低头思故乡'],
        en: ['Before my bed I look at the moonlight', 'and take it for frost upon the ground.', 'I raise my head and gaze at the mountain moon;', 'I lower my head and think of home.'],
        fact: '宋本和《全唐诗》都是“看月光”“望山月”。“明月光”“望明月”是后人改的，通行到了今天。', lie: '他那句里有个人在看。孩子们念的那一句，光是月亮。' },
      c8_hu: { title: '君生我未生', author: '无名氏', year: '中晚唐，长沙窑瓷壶题诗', en_title: 'When You Were Born I Was Not Yet Born',
        lines: ['君生我未生', '我生君已老', '君恨我生迟', '我恨君生早'],
        en: ['When you were born, I was not yet born;', 'when I was born, you were already old.', 'You grieve that I was born so late;', 'I grieve that you were born so soon.'],
        fact: '写在酒壶上，没有题目，也没有名字。题目是后人取的头一句。', lie: '壶上缺了一片。缺的那个字，谁都念得出来。' },
    },
  },
};
