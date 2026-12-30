// 辋川长卷：谷口溪桥 · 竹里馆 · 鹿柴 · 林中石 ｜ 744 秋（默认）与 758（舍作寺院以后）。点位的用处见 chapters/ch3_v2.story。
const art = (n) => ({ 744: `wangchuan/${n}_744`, 758: `wangchuan/${n}_758` });
const BW = "flag.leave_bamboo=='window'", BP = "flag.leave_bamboo=='path'", GO = "flag.leave_gap=='open'", GS = "flag.leave_gap=='shut'", FR = "flag.ww_friend=='friend'";
export default {
  id: 'wangchuan', eras: [744, 758], eraNames: { 744: '天宝三载 · 秋', 758: '乾元元年 · 秋' }, H: 9.6,
  look: { 744: { sat: 1.03, ex: 1.02 }, 758: { sat: .9, ex: .99 } },
  times: { dusk: { 744: { tint: '#ffe2bd', ex: .93 }, 758: { tint: '#f6dcc0', sat: .86, ex: .92 } }, night: { 744: { tint: '#9db2d6', sat: .74, ex: .78 } }, sunset: { 744: { tint: '#ffe6c6' }, 758: { tint: '#f8e2c8', sat: .88 } } },
  amb: [{ id: 'stream', at: 'stream', r: 16 }, { id: 'bamboo', at: 'zhuli', r: 14 }],
  panels: [
    { id: 'valley', x: [0, 18], art: art('valley'), ground: [[0, .95], [18, 1.05]], band: [-.7, .7], water: [.3, .42, .35], mist: .35 },
    { id: 'zhuli', x: [18, 36], art: art('zhuli'), ground: [[0, 1.05], [18, 1.05]], band: [-.7, .7], mist: .15 },
    { id: 'luzhai', x: [36, 54], art: art('luzhai'), ground: [[0, 1.05], [18, 1.15]], band: [-.7, .7], mist: .25 },
    { id: 'moss', x: [54, 72], art: art('moss'), ground: [[0, 1.15], [18, 1.15]], band: [-.6, .7], mist: .2 }],
  points: {
    start: { x: 2.4, deg: 90 }, stream: { x: 5.4, z: .3 }, bridge: { x: 8.6 }, pine_m: { x: 12.4, z: -.1, deg: 90 }, pine: { x: 13.6, z: -.3 }, pine_seat: { x: 14.8, z: .1, deg: -90 },
    path: { x: 20, z: .2 }, cup: { x: 23, z: .2, deg: 90 }, zhuli: { x: 24.6 }, ww: { x: 24.8, z: .1, deg: -90 }, hut: { x: 28.6, z: -.2 }, window: { x: 31, z: -.1 }, monk: { x: 27, z: .1, deg: -90 }, listen: { x: 29.4, z: .2, deg: 90 }, qin: { x: 33.8, z: 0, deg: -90 },
    fence: { x: 40.6 }, gate3: { x: 42.4, z: -.2, deg: -90 }, woodcutter: { x: 45.4, z: .1, deg: 90 }, tracks: { x: 47.8, z: .3 }, peidi: { x: 50.4, z: .1, deg: -90 }, peidi_n: { x: 27, z: -.1, deg: -90 },
    deer: { x: 66.6, z: -.3, deg: -90 }, seat_l: { x: 61.6, z: .1, deg: 90 }, stone: { x: 62.6, z: 0 }, seat_r: { x: 63.6, z: .1, deg: -90 }, notch: { x: 68.4 },
    deer_b: { x: -60 }, deer_c: { x: -60 },   // 只有三维版用得上，长卷里放到画外
  },
  shots: { 'start wide': [5, 4.4, 8.8, .85], 'zhuli wide': [25.5, 3.9, 7.4, .9], 'window wide': [30.5, 3.6, 6.6, .9], 'path wide': [21, 3.6, 7, .9], 'fence wide': [42, 3.6, 7, .9], 'stone wide': [63.4, 3.9, 7.4, .9], 'peidi wide': [48, 4.6, 9, .85], 'cup hands': [23.8, 1.9, 1.7, 1] },
  props: [
    // 竹里馆：石桌两只杯子（桌面画在物件里）
    { id: 'cups', art: 'wangchuan/p_cups', x: 23.9, z: .25, h: .5, era: 744 }, { id: 'shoot', art: 'wangchuan/p_rhizome', at: 'window', dx: .5, z: -.4, h: .7, era: 744, if: '!flag.leave_bamboo' },
    { id: 'sp_w', art: 'wangchuan/p_shoots', at: 'window', dx: .2, z: .2, h: .35, era: 744, if: BW }, { id: 'sp_p', art: 'wangchuan/p_shoots', at: 'path', z: .3, h: .35, era: 744, if: BP },
    { id: 'bb_w1', art: 'wangchuan/p_bamboo', x: 30.4, z: -.6, h: 7.2, sway: .35, era: 758, if: BW, fade: .5 }, { id: 'bb_w2', art: 'wangchuan/p_bamboo', x: 31.7, z: -.7, h: 6.4, sway: .4, flip: 1, era: 758, if: BW, fade: .5 },
    { id: 'bb_p1', art: 'wangchuan/p_bamboo', x: 19.2, z: -.6, h: 7, sway: .35, era: 758, if: BP, fade: .5 }, { id: 'bb_p2', art: 'wangchuan/p_bamboo', x: 20.8, z: -.4, h: 6, sway: .4, flip: 1, era: 758, if: BP, fade: .5 }, { id: 'bb_p3', art: 'wangchuan/p_bamboo', x: 22.2, z: -.7, h: 6.8, sway: .35, era: 758, if: BP, fade: .5 },
    // 鹿柴
    { id: 'gate_open', art: 'wangchuan/p_gate', at: 'gate3', dx: .3, z: -.35, h: 1.25, era: 744, if: '!flag.leave_gap' }, { id: 'gate_shut', art: 'wangchuan/p_gate', at: 'gate3', z: -.35, h: 1.25, era: 744, if: GS }, { id: 'gate_off', art: 'wangchuan/p_gate', x: 38.6, z: -.5, h: 1.25, era: 744, if: GO },
    { id: 'arch', art: 'wangchuan/p_arch', at: 'gate3', z: -.45, dy: -.1, h: 4.6, sway: .15, era: 758, if: GO, fade: .6 }, { id: 'wall', art: 'wangchuan/p_treewall', at: 'gate3', z: -.45, dy: -.1, h: 2.6, sway: .1, era: 758, if: GS, fade: .6 },
    { id: 'hoof', art: 'wangchuan/p_hoof', at: 'tracks', z: .35, h: .24, era: 744 }, { id: 'hoof2', art: 'wangchuan/p_hoof', x: 44.4, z: .35, h: .28, era: 758, if: GS },
    // 林中石：默认年代一块完整的苔；后来磨出座位
    { id: 'stone7', art: 'wangchuan/p_stone_744', at: 'stone', z: -.2, h: 1, era: 744 }, { id: 'stone_f', art: 'wangchuan/p_stone_friend', at: 'stone', z: -.2, h: 1, era: 758, if: FR }, { id: 'stone_g', art: 'wangchuan/p_stone_guest', at: 'stone', z: -.2, h: 1, era: 758, if: "flag.ww_friend!='friend'" },
    { id: 'grave', art: 'wangchuan/p_grave', x: 15.4, z: -.6, h: .9, era: 758 },
    // 前景
    { id: 'w1', art: 'baidi/f_branch', x: 3, z: 2.4, y: 5.4, h: 2.8, sway: .5, blur: 1.2 }, { id: 'w2', art: 'baidi/f_reeds', x: 10.4, z: 2.6, dy: -1.3, h: 2, sway: 1, blur: 1.2 }, { id: 'w3', art: 'baidi/f_branch', x: 57, z: 2.4, y: 5, h: 2.8, sway: .5, blur: 1.2, flip: 1 }],
  words: [], items: {},
  cg: { c3_cup: { focus: [.5, .5], focusP: [.6, .5, .4] }, c3_deer: { focus: [.5, .5], focusP: [.26, .5, .72], how: 'pan' }, c3_zhuyu: { focus: [.5, .5], focusP: [.22, .5, .85] }, c3_moss: { focus: [.5, .6], focusP: [.5, .5] }, c3_zhuli: { focus: [.55, .5], focusP: [.5, .5], how: 'pull' }, c3_seat: { focus: [.5, .6], focusP: [.3, .5, .7] } },
  // 声音：走着就轻，站住才有。静坐：越坐越静，鸟、松、溪一层层退，静到听见花落在苔上；光走到脚边时才有一点琴（light）。应了声，山就乱一阵，这些全没了。
  sound({ g, x, k, w, panel: p, fog, mode: M, quiet }) {
    const c01 = (x) => Math.min(1, Math.max(0, x));
    if (M?.id === 'sit') { const s = 1 - M.noise, q = c01(M.p / .62); return { amb: { pines: .5 * (1 - q) ** 1.2 + .25 * M.noise, birds: .7 * (1 - c01(M.p / .45)) * s, stream: .16 * (1 - q) * s, petal: c01((M.p - .38) / .3) * s ** 3 }, mus: M.p > .8 ? ['kongshan', { light: c01((M.p - .84) / .16) * s }] : null }; }
    const then = w.era === 744 ? 1 - k : k, hush = g.pl?.moving ? .35 : 1, W = c01(1 - Math.abs(x - 7) / 15);
    const A = p === 'valley' ? { stream: .35 + .5 * W, birds: .5, pines: .4 } : p === 'zhuli' ? { bamboo: .7, pines: .2, birds: .5 } : p === 'luzhai' ? { birds: .8, pines: .5 } : { pines: .75, birds: .35, petal: .5 };
    if (w.isNight) { delete A.birds; A.cricket = .8; } for (const i in A) A[i] *= hush * (1 - fog * .8); if (fog > .02) A.fog = fog * .6; const q = c01(then);
    return { amb: A, mus: quiet ? null : ['kongshan', { base: .8, day: Math.sin(q * Math.PI / 2) * .9, gone: Math.cos(q * Math.PI / 2) * .9 }] };
  },
};
