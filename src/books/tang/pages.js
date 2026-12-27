// 残页：散在各处地图上的碎纸，走近就拾起来，换一条书外的掌故。
// PAGES[场景]=[{at 命名点, off [dx,dz], v 只在这个 variant, codex, title}]；拾到后记在 state.flags['pg_<场景>_<序号>']，序号从 0 起，别改顺序。
import codex from './codex_p.js';
export { codex };
const P = (at, off, id, v) => ({ at, off, codex: id, title: codex[id].title, ...(v ? { v } : {}) });
export const PAGES = {
  studio: [P('shelf', [.9, .7], 'p_zhuanghuang'), P('window', [-.8, .8], 'p_zhishou')],
  lushan: [P('tea', [3.2, 2.4], 'p_luyu'), P('shrine', [2.2, 2.6], 'p_donglin'), P('pine', [-2.4, 1.6], 'p_wulao'), P('deer', [2.6, 1.8], 'p_xiegongji')],
  changan: [P('gate', [4, 3], 'p_xishi', 'sheng'), P('tavern', [3.4, 4], 'p_jiujia', 'sheng'), P('garden', [-3, 2.4], 'p_putao', 'sheng'), P('drum', [4, 4], 'p_jiegu', 'sheng'),
    P('stage', [-4.4, 3.4], 'p_aiwangsun', 'po'), P('canal', [2.4, 3], 'p_aijiangtou', 'po'), P('wangwei', [-2.6, 3], 'p_hukou', 'po'), P('gate', [4, 3], 'p_xiangji', 'po')],
  wangchuan: [P('bridge', [2.8, 2.2], 'p_songzhiwen'), P('lake', [2.4, -2], 'p_hongdou'), P('deep', [2.2, 2.4], 'p_mojiejing'), P('pine', [-2, 2.2], 'p_chacheng')],
  songshan: [P('gate', [-3, -2.4], 'p_touhu'), P('furnace', [2.6, 2.2], 'p_jinjian'), P('cliffpine', [2.2, -1.8], 'p_shaolin'), P('horse', [-2.4, 3], 'p_gaoshi')],
  gorge: [P('start', [2.6, 2.4], 'p_yongan'), P('pier', [-2.4, -1.6], 'p_yanyu'), P('boatman', [2.6, -2.2], 'p_zhuzhi'), P('night', [2.8, 1.8], 'p_xuanguan')],
  caishi: [P('start', [-2.6, -2.4], 'p_yuyunwen'), P('path', [2.4, 1.6], 'p_yuanhong'), P('snowpine', [2.2, 1.8], 'p_ranxi'), P('river', [-3, 2.8], 'p_yuejin')],
};
/** 某场景（含 variant）能拾的序号 */
export const pagesOf = (scene, variant) => (PAGES[scene] || []).map((p, n) => ({ ...p, n, flag: `pg_${scene}_${n}` })).filter((p) => !p.v || !variant || p.v === variant);
/** 舆图用：{got,all} */
export const pageCount = (scene, flags, variant) => { const L = pagesOf(scene, variant); return { got: L.filter((p) => flags?.[p.flag]).length, all: L.length }; };
