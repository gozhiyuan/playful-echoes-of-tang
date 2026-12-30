// 庐山长卷：溪边茶寮 · 断涧老松 · 瀑布潭 ｜ 石台夜。725 秋（默认）与 756 冬。点位说明见 docs/V2/ch1.md。
// 瀑布在 pool 幅正中（x≈45.6），草堂只在 756 层画出来（x 48–52）；两层的石头、潭、山形必须对得上。
const L = (k) => `flag.leave_ch1=='${k}'`, art = (n) => ({ 725: `lushan/${n}_725`, 756: `lushan/${n}_756` });
export default {
  id: 'lushan', wx: { 756: 'snow' }, eras: [725, 756], eraNames: { 725: '开元十三年 · 秋', 756: '至德元载 · 冬' }, H: 9.6,
  look: { 725: { sat: 1.04, ex: 1.02 }, 756: { sat: .9, ex: 1 } },
  times: { night: { 725: { tint: '#c6d2ee', sat: .92, ex: .96 }, 756: { tint: '#b9c4e2', sat: .8, ex: .82 } }, dusk: { 756: { tint: '#e6dce4', sat: .85, ex: .9 } }, dawn: { 725: { tint: '#fff0e0' } } },
  amb: [{ id: 'stream', at: [3.4, 1, 0], r: 16, vol: .6 }, { id: 'waterfall', at: [45.6, 3, 0], r: 34, vol: .8 }], // at 写坐标：没有 sound() 时走旧环境声
  panels: [
    { id: 'tea', x: [0, 18], art: art('tea'), ground: [[0, .95], [18, .95]], band: [-.7, .7], mist: .2 },
    { id: 'gully', x: [18, 36], art: art('gully'), ground: [[0, .95], [18, 1.05]], band: [-.6, .7], step: 'step_stone', mist: .35 },
    { id: 'pool', x: [36, 54], art: art('pool'), ground: [[0, 1.05], [18, 1.05]], band: [-.6, .7], step: 'step_stone', water: [.14, .3, .6], mist: .3 },
    { id: 'ledge', x: [60, 76], art: { 725: 'lushan/ledge_725' }, ground: [[0, 1.1], [16, 1.1]], band: [-.5, .6], step: 'step_stone', mist: .15 }],
  points: {
    start: { x: 2.4, deg: 90 }, stream: { x: 3.4, z: .3 }, exit: { x: 1.4, deg: -90 }, cat1: { x: 5.2, z: .3 }, cat2: { x: 8, z: .2 }, cat3: { x: 11.9, z: .4, deg: -90 }, granny: { x: 11, z: -.1, deg: -90 }, door: { x: 10.4 }, door7t: { x: 11.2, z: -.2, deg: -90 }, lt_seat: { x: 12.3, z: .2, deg: -90 }, lt_wood: { x: 13.6, z: .3, deg: -90 }, lt_granny: { x: 11.4, z: .1, deg: 90 }, lt_table: { x: 11.9, z: .2, y: 1.7 }, door7_leaf: { x: 10.8, z: -.4, y: 2.2 }, roof7: { x: 12.6, z: -.6, y: 3.6 }, iou: { x: 14.4, z: -.6, y: 2.5 }, iou_f: { x: 14.2, z: .1 }, bye_me: { x: 7.6, z: .1, deg: -90 }, bye_li: { x: 6.1, z: .1, deg: 90 },
    seedling: { x: 19.9, z: .2 }, pine: { x: 21.6 }, pine_look: { x: 21.9, y: 4.2 }, wood: { x: 24.3, z: -.1, deg: -90 }, gully: { x: 29 }, deer_look: { x: 34.2, y: 1.9 }, platform: { x: 37 },
    censer_look: { x: 39.2, y: 7.3 }, sit_me: { x: 39.8, z: .2, deg: 90 }, sit_li: { x: 40.9, z: .2, deg: 90 }, libai: { x: 42, z: .1, deg: 90 }, slab: { x: 43.3, z: .1, deg: 90 }, hide: { x: 43.7, z: .45, deg: 90 }, shoe_near: { x: 44, z: .2, deg: 90 }, shoe_w: { x: 44.8, z: .8, y: .85 }, fallsfoot: { x: 45.4, z: .1, deg: 90 }, falls_look: { x: 45.6, y: 5.2 },
    horse: { x: 45.6, z: -.35, deg: 90 }, groom: { x: 46.3, z: .15, deg: 90 }, yard: { x: 47.1, deg: 90 }, snowpath: { x: 47.4, z: .1 }, porch: { x: 48.7, z: -.1, deg: -90 }, doorstep: { x: 48.3, z: .1, deg: 90 }, door7: { x: 49.7, z: -.2, deg: 90 }, shoes7: { x: 49.4, z: -.2 }, hearth: { x: 49.8, z: -.2, deg: -90 }, lampside: { x: 50.4, z: -.3, deg: -90 }, lamp7: { x: 50.7, z: -.3, y: 2 }, window: { x: 50.7, z: -.2, deg: -90 }, wall: { x: 50.2, z: -.5, y: 2.6 }, spot: { x: 52, deg: -90 }, spot_li: { x: 50.8, z: .1, deg: 90 }, shoetree: { x: 52.8, z: -.2 }, cuprock: { x: 53, z: -.1 },
    ledge_edge: { x: 63.6 }, ledge_me: { x: 67.2, z: .1, deg: 90 }, ledge_b: { x: 68.6, z: .1, deg: -90 }, ledge: { x: 68 }, sky: { x: 68.4, y: 6.6, deg: 0 } },
  shots: { 'start wide': [8.5, 4.4, 8.6, .9], 'gully wide': [28.5, 4.4, 8.4, .9], 'falls_look wide': [45, 5, 9, .85], 'censer_look wide': [40.5, 6, 6.6, .9], 'porch wide': [47.8, 4, 7.4, .85], 'spot wide': [50.4, 3.8, 6.8, .9], 'ledge wide': [68, 4.7, 9, .85], 'sky wide': [68, 5.8, 7.2, .85], 'iou near': [14.4, 2.35, 1.7, 1], 'wall near': [50.2, 2.6, 2.2, 1], 'shoes7 near': [49.4, 1.6, 2, 1] },
  props: [
    { id: 'iou', art: 'lushan/p_iou', at: 'iou', h: .55, era: 725 }, { id: 'iou7', art: 'lushan/p_iou', at: 'iou', h: .55, era: 756 }, { id: 'jugs7', art: 'lushan/p_jugs', x: 14.9, z: -.1, h: .5, era: 756 },
    // 留在山里的东西，和它们老了以后
    { id: 'pine2', art: 'lushan/p_sapling', at: 'spot', h: .42, sway: 1.4, era: 725, if: L('pine') }, { id: 'pine7', art: 'lushan/p_pine31', x: 52.5, z: -.9, dy: -.2, h: 6.6, sway: .12, era: 756, if: L('pine'), fade: .5 },
    { id: 'shoe2', art: 'lushan/p_shoehung', at: 'spot', z: -.3, dy: 1.3, h: .55, sway: 2, era: 725, if: L('shoe') }, { id: 'shoe7', art: 'lushan/p_shoenest', x: 48.1, z: -.3, y: 3.05, h: .55, sway: .8, era: 756, if: L('shoe') },
    { id: 'cup2', art: 'item/jiuzhan', at: 'spot', z: -.35, dy: .3, h: .16, era: 725, if: L('cup') }, { id: 'cup7', art: 'item/jiuzhan', x: 50.9, z: -.4, y: 2.05, h: .17, era: 756, if: L('cup') },
    { id: 'broom7', art: 'lushan/p_broom', x: 48, z: -.45, h: 1.3, era: 756 }, { id: 'wood7', art: 'lushan/p_woodpile', x: 44.4, z: .75, dy: -.15, h: .9, era: 756, if: 'flag.c1_free || flag.c1_sc' }, { id: 'hearth7', art: 'lushan/p_shoes_hearth', at: 'shoes7', z: 0, h: .5, era: 756, if: "flag.c1_sc=='v3' || flag.c1_sc=='echo'" },
    // 前景
    { id: 'f1', art: 'baidi/f_branch', x: 1, z: 2.4, y: 5, h: 2.6, sway: .5, blur: 1.2, era: 725 }, { id: 'f2', art: 'baidi/f_reeds', x: 37.2, z: 2.6, dy: -1.3, h: 2, sway: 1, blur: 1.2, era: 725 }, { id: 'f3', art: 'baidi/f_branch', x: 35, z: 2.4, y: 5.2, h: 2.6, sway: .4, blur: 1.2, flip: 1, era: 725 }],
  items: { phone: { art: 'item/phone', h: .2 }, bowl: { art: 'item/bowl', h: .15 }, gourd: { art: 'item/gourd', h: .34 }, shoe: { art: 'item/shoe', h: .22 }, egg: { art: 'item/egg', h: .1 }, jiuzhan: { art: 'item/jiuzhan', h: .15 } },
  cg: { c1_two: { focus: [.5, .45], focusP: [.2, .45, .82] }, c1_wall: { focus: [.5, .45], focusP: [.5, .45] }, c1_third: { focus: [.5, .5], focusP: [.32, .5, .66] }, c1_yinhe: { focus: [.55, .4], focusP: [.27, .5, .68], how: 'push' }, c1_jacket: { focus: [.5, .45] } },
  // 声音：725 是水，756 是没有水。瀑布按离 x 45.6 多远混远近两层；石台在瀑布上头。玩法 yinhe：盯住了，水就收掉
  sound({ w, x, k, panel: p, fog, mode: M, quiet }) {
    if (M?.id === 'yi') { const c = Math.max(0, 1 - M.c * 1.15), gone = M.ph !== 'play'; return { amb: gone ? { dream_lake: M.ph === 'fall' ? .55 : .25 } : { fall_near: .85 * c ** 1.6 * (M.round > 1 ? .8 : 1), fall_far: .5 * c, dream_lake: M.round > 1 ? .3 * M.c : 0 }, mus: null }; }
    const old = Math.min(1, Math.max(0, w.era === 725 ? 1 - k : k)), ice = 1 - old, near = Math.max(0, 1 - Math.abs(x - 45.6) / 13), high = p === 'ledge', night = w.isNight, W = Math.max(0, 1 - Math.abs(x - 3.4) / 13), hut = Math.max(0, 1 - Math.abs(x - 50) / 4);
    const A = { fall_far: (high ? .95 : .55 + .35 * near) * old, fall_near: (high ? .22 : .9 * near ** 1.5) * old, stream: (p === 'gully' ? .6 : .85 * W) * old, pines: (p === 'gully' ? .6 : high ? .5 : .25) * old + .15 * ice, birds: night ? 0 : (.65 - .4 * near) * old, cricket: night ? .7 * old : 0,
      snow: .9 * ice, fall_ice: (.25 + .75 * near) * ice, wind_gorge: (night ? .4 : .28) * ice, fire: hut * .55 * ice };
    if (fog > .02) for (const i in A) if (i !== 'snow') A[i] *= 1 - fog * .4;
    return { amb: A, mus: quiet ? null : ['qing', { base: high ? .6 : .9, then: Math.sin(old * Math.PI / 2) * (high ? .55 : 1 - .45 * near), now: Math.cos(old * Math.PI / 2) }] };
  },
};
