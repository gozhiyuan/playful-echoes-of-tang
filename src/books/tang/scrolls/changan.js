// 长安长卷：一条大街，从西头金光门走到东头兴庆宫墙根 ｜ 地窖（另一幅，@panel 进出）。ch2（默认 743）与 ch5（默认 757，章定义写 eras:[757,743]）合用。
// 金光门 0–18 · 灯市 18–36 · 胡姬酒肆 36–54 · 旅店与榜墙 54–72 · 菩提寺 72–90 · 李白的院子 90–108 ｜ 地窖 114–132
// 743 的画本身就是夜里点着灯画的，757 画成阴天的白天；时辰只再罩一层色，见 times。
const F = (s) => `flag.${s}`, two = (n) => ({ 743: `changan/${n}_743`, 757: `changan/${n}_757` }), flat = [[0, .95], [18, .95]];
export default {
  id: 'changan', eras: [743, 757], eraNames: { 743: '天宝二年 · 上元', 757: '至德二载 · 春' }, H: 9.6,
  look: { 743: { sat: 1.06, ex: 1.02 }, 757: { sat: .84, ex: .98 } },
  times: {
    dusk: { 743: { tint: '#fff4e2', sat: 1.06, ex: 1.02 }, 757: { tint: '#eef0ee', sat: .8, ex: .97 } }, day: { 743: { tint: '#fff4e2', sat: 1.06, ex: 1.02 }, 757: { tint: '#f6f5ee', sat: .88, ex: 1 } },
    night: { 743: { tint: '#fff0da', sat: 1.04, ex: 1 }, 757: { tint: '#a9b6d2', sat: .66, ex: .78 } }, dawn: { 743: { tint: '#f1e9ea', sat: .92, ex: 1 }, 757: { tint: '#f3ece2', sat: .86, ex: 1.02 } },
  },
  amb: [],
  panels: [
    { id: 'gate', x: [0, 18], art: two('gate'), ground: flat, band: [-.7, .7], step: 'step_stone', mist: .22 },
    { id: 'market', x: [18, 36], art: two('market'), ground: flat, band: [-.7, .7], step: 'step_stone', mist: .12 },
    { id: 'tavern', x: [36, 54], art: two('tavern'), ground: flat, band: [-.7, .7], step: 'step_stone', mist: .12 },
    { id: 'inn', x: [54, 72], art: two('inn'), ground: flat, band: [-.7, .7], step: 'step_stone', mist: .15 },
    { id: 'temple', x: [72, 90], art: two('temple'), ground: flat, band: [-.7, .7], step: 'step_stone', mist: .18 },
    // 院子尽头是墙：最后几米抬高，人走不过去
    { id: 'garden', x: [90, 108], art: two('garden'), ground: [[0, .95], [14.6, .95], [14.61, 3], [18, 3]], band: [-.7, .7], mist: .2 },
    { id: 'cellar', x: [114, 132], art: two('cellar'), ground: [[0, 3], [2.4, 3], [2.41, .95], [15.6, .95], [15.61, 3], [18, 3]], band: [-.6, .6], mist: .05 }],
  points: {
    huabi: { x: 42.4, z: -.3, deg: 90 },   // 三维版才有这一处；长卷里并到柜台
    gate: { x: 9.5, z: -.2, deg: 90 }, gate_out: { x: 1.4, z: -.5, deg: -90 }, gate_s: { x: 6.6, z: -.2, deg: 90 }, gate_me: { x: 11.2, z: .2, deg: -90 }, gate_x: { x: 12.8, z: -.2, deg: -90 }, gate_k: { x: 14, z: 0, deg: -90 }, drum: { x: 15.4, z: -.4 }, drum_sky: { x: 15.4, y: 6.4 }, smoke: { x: 4, y: 7.6 },
    start: { x: 27.4, deg: -90 }, pole: { x: 23.2, z: -.35 }, stall: { x: 24.3, z: -.1, deg: -90 }, stall_me: { x: 22.2, z: .15, deg: 90 }, laoru: { x: 21.2, z: .1, deg: 90 }, toys: { x: 19.8, z: -.2, deg: 90 }, lantern: { x: 30.2, z: -.3 }, lamps_sky: { x: 30.2, y: 6.8 }, slab: { x: 34.2, z: -.2 }, slab_x: { x: 35.2, z: -.1, deg: -90 },
    huji: { x: 42.4, z: -.3, deg: 90 }, seat: { x: 44.4, z: .1, deg: 90 }, hz: { x: 45.8, z: 0, deg: -90 }, stage: { x: 50.2, z: -.4 }, stage_sky: { x: 50.2, y: 3.4 }, stove: { x: 38.8, z: -.4 },
    dufu: { x: 58.8, z: 0, deg: -90 }, go_dufu: { x: 58.8, z: 0, deg: -90 }, wallb: { x: 57.4, z: -.4 }, wall_me: { x: 60.2, z: .2, deg: -90 }, soldier: { x: 63.4, z: -.2, deg: -90 }, letter: { x: 70.6, z: -.4 }, shisheng: { x: 67.6, z: -.3, deg: -90 }, inn: { x: 64.4, z: -.4 },
    ww: { x: 82, z: -.1, deg: -90 }, ch: { x: 84.2, z: -.3, deg: 90 }, ww_me: { x: 80.4, z: .2, deg: 90 }, buddha: { x: 77.4, z: -.4 }, peony: { x: 86.6, z: -.3 }, peidi: { x: 75, z: -.2, deg: 90 }, wall_e: { x: 88.8, z: -.3 },
    garden: { x: 97.6, z: -.2 }, gd_me: { x: 96.2, z: .1, deg: 90 }, gd_lb: { x: 98.8, z: .05, deg: -90 }, moon: { x: 99.5, y: 7 }, palace: { x: 103, z: -.3 }, gd_gate: { x: 91.6, z: 0, deg: 90 }, gd_x: { x: 93.4, z: 0, deg: 90 },
    cl_in: { x: 117.6, z: .2, deg: 90 }, cl_up: { x: 117, z: -.2 }, cl_x: { x: 121.2, z: -.1, deg: 90 }, cl_go: { x: 121.2, z: -.1, deg: 90 }, cl_box: { x: 122.6, z: -.35 }, cl_fire: { x: 123.6, z: .3 }, cl_d: { x: 125.2, z: .05, deg: -90 }, cl_k1: { x: 126.3, z: -.3, deg: -90 }, cl_k2: { x: 127.2, z: .1, deg: -90 }, cl_k3: { x: 128, z: -.35, deg: -90 }, cl_k4: { x: 125.6, z: .2, deg: -90 }, cl_deep: { x: 128.6, z: -.3 } },
  shots: { 'start wide': [29, 4.8, 9.2, .8], 'lantern wide': [30.2, 5, 9.2, .8], 'garden wide': [98, 4.8, 9.2, .8], 'cl_x wide': [122.6, 3.6, 6.6, 1], 'gate wide': [9, 4.8, 9.2, .8], 'wallb wide': [59.6, 3.6, 6.6, 1] },
  props: [
    // 灯市
    { id: 'lamp7', art: 'changan/p_lampole', at: 'pole', h: 3, sway: .3, era: 743 }, { id: 'ring7', art: 'changan/p_ringpole', at: 'pole', h: 3, sway: .3, era: 757 },
    { id: 'slab4', art: 'changan/p_slab', at: 'slab', h: .5, era: 743 }, { id: 'slab7', art: 'changan/p_slab', at: 'slab', h: .5, era: 757 },
    { id: 'mound', art: 'changan/p_mound', x: 23.9, z: .25, h: .3, era: 757, if: `${F('buried_lamp')} && !${F('c5_dug')}` }, { id: 'mound4', art: 'baidi/p_dirt', x: 23.9, z: .25, h: .26, era: 743, if: F('buried_lamp') },
    { id: 'hung', art: 'changan/i_lamp', x: 29.2, z: -.5, y: 2.1, h: .55, sway: .8, era: 743, if: F('c2_hung') },
    { id: 'wait', art: 'changan/i_lamp', x: 23.6, z: .1, h: .5, era: 743, if: `${F('c5_met_xiaoman')} && !${F('c5_let_out')}` },
    // 地窖
    { id: 'boxes', art: 'changan/p_boxes', at: 'cl_box', h: 1.05, era: 757 }, { id: 'jars4', art: 'baidi/p_jars', at: 'cl_box', h: .95, era: 743 }, { id: 'rice4', art: 'baidi/p_jars', x: 127.6, z: -.35, h: 1, era: 743, if: "flag.cellar=='deep'" },
    { id: 'ash', art: 'changan/p_ash', at: 'cl_fire', h: .5, era: 757, if: `!${F('burned')} && !${F('c5_fire')}` }, { id: 'fire', art: 'changan/p_fire', at: 'cl_fire', h: .85, sway: 1, era: 757, if: `(${F('burned')} || ${F('c5_fire')})` },
    { id: 'kids', art: 'changan/p_kids', x: 124.5, z: -.5, h: 1.05, era: 757, if: `${F('c5_met_xiaoman')} && !${F('c5_dufu_gone')}` },
    // 看灯的人，只在上元那一夜
    { id: 'crowd1', art: 'changan/p_crowd', x: 30, z: -.62, h: 1.8, era: 743, if: `!${F('c5_met_xiaoman')} && !${F('c2_drank')}` }, { id: 'crowd2', art: 'changan/p_crowd', x: 51.4, z: -.62, h: 1.75, flip: 1, era: 743, if: `!${F('c5_met_xiaoman')} && !${F('c2_drank')}` },
    // 酒肆瓦堆
    { id: 'tan', art: 'changan/i_charcoal', at: 'stove', h: .55, era: 757, if: `(${F('c5_stash')} || ${F('c2_warn')}) && ${F('c5_met_xiaoman')} && !item.charcoal && !${F('c5_night')}` },
    // 前景
    { id: 'f1', art: 'changan/f_lanterns', x: 21, z: 2.4, y: 6.4, h: 2.6, sway: .6, blur: 1.2, era: 743 }, { id: 'f2', art: 'changan/f_lanterns', x: 47.4, z: 2.4, y: 6.5, h: 2.6, sway: .6, blur: 1.2, flip: 1, era: 743 }, { id: 'f3', art: 'changan/f_grass', x: 19.6, z: 2.6, dy: -1.1, h: 2.4, sway: 1, blur: 1.2, era: 757 }, { id: 'f4', art: 'changan/f_grass', x: 54.6, z: 2.6, dy: -1.1, h: 2.4, sway: 1, blur: 1.2, flip: 1, era: 757 }, { id: 'f5', art: 'changan/f_grass', x: 73.6, z: 2.6, dy: -1.2, h: 2.2, sway: 1, blur: 1.2, era: 757 }],
  items: {
    phone: { art: 'item/phone', h: .2 }, sheet: { art: 'item/draft', h: .34 }, letter: { art: 'item/draft', h: .26 }, lamp: { art: 'changan/i_lamp', h: .42, sway: .6 }, gourd: { art: 'changan/i_gourd', h: .38 }, turtle: { art: 'changan/i_turtle', h: .16 }, cake: { art: 'changan/i_cake', h: .2 },
    letterbag: { art: 'changan/i_bag', h: .4 }, hairpin: { art: 'changan/i_pin', h: .2 }, whistle: { art: 'changan/i_whistle', h: .16 }, charcoal: { art: 'changan/i_charcoal', h: .5 }, timber: { art: 'changan/i_timber', h: .5 }, hook: { art: 'changan/i_hook', h: .22 },
  },
  cg: {
    c2_lamps: { focus: [.5, .5], how: 'pull' }, c2_word: { focus: [.5, .5], focusP: [.56, .5] }, c2_ruin: { focus: [.5, .5] }, c2_turtle: { focus: [.5, .4], focusP: [.5, .5] }, c2_wall: { focus: [.4, .5], focusP: [.3, .5, .82] }, c2_three: { focus: [.6, .5] }, c2_dufu: { focus: [.5, .4], focusP: [.3, .5] }, c2_bye: { focus: [.5, .5], how: 'pull' }, c2_huabi: { focus: [.45, .45], focusP: [.38, .5, .8] },
    c5_street: { focus: [.5, .5] }, c5_knife: { focus: [.45, .45], focusP: [.22, .5, .62] }, c5_wait: { focus: [.4, .5], focusP: [.6, .5] }, c5_read: { focus: [.4, .5], focusP: [.5, .5] }, c5_burn: { focus: [.5, .5], focusP: [.46, .5, .66] }, c5_spring: { focus: [.4, .5], focusP: [.42, .5] }, c5_liu: { focus: [.5, .5], focusP: [.36, .5, .62] }, c5_pin: { focus: [.5, .5] }, c5_gate: { focus: [.6, .5], focusP: [.5, .5], how: 'pull' },
  },
  // 声音：743 是人，757 是风。上元夜照样敲暮鼓，只是敲完不关坊门；夜深了改听更点（鼓报更、钟报点）。757 的城里没有鼓。冬春两季都没有虫
  sound({ g, w, x, k, panel: p, mode: M, quiet, st }) {
    if (M?.id === 'shadow') return { amb: { crowd_lantern: .10 * (1 - M.p), watch: .5 }, mus: ['dengshi', { base: .75, alone: 1, shadow: M.ink ** 1.5 }] };
    if (M?.id === 'birds') return { amb: { grass_birds: .35 + .65 * M.left, ruin: .35, crows: .25, patrol: .95 * M.torch }, mus: null };
    const f = st.flags, five = g.chapter?.id === 'ch5', lit = Math.min(1, Math.max(0, w.era === 743 ? 1 - k : k)), gone = 1 - lit, night = w.isNight, h = five ? 0 : st.hour ?? 4, dusk = h >= 4 ? 1 : h >= 3 ? .4 : 0, cellar = p === 'cellar', snow = st.env?.weather === 'snow';
    const busy = ({ gate: .4, market: 1, tavern: .7, inn: .4, temple: .16, garden: .07, cellar: .05 }[p] || .3) * (five ? .35 : 1), late = five ? .8 : 1 - dusk;
    const A = { crowd_lantern: busy * lit, dusk_drum: five ? 0 : dusk * lit * (cellar ? .08 : .12 + .75 * Math.max(0, 1 - Math.abs(x - 15.4) / 22)), watch: late * lit * (p === 'market' || p === 'tavern' ? .45 : .9), kettle: p === 'tavern' ? .4 * lit * Math.max(0, 1 - Math.abs(x - 38.8) / 5) : 0,
      ruin: gone * (cellar ? .10 : { gate: .8, market: 1, garden: .6 }[p] ?? .7) * (snow ? .5 : 1), crows: cellar || night ? 0 : .7 * gone, snow: snow && !cellar ? .9 * gone : 0, cellar: cellar && five ? gone * (f.c5_met_xiaoman ? 1 : .5) : 0, fire: cellar && night && (f.c5_fire || f.burned) ? .6 * gone : 0 };
    if (quiet) return { amb: A, mus: null }; if (five) return { amb: A, mus: ['chunwang', { base: .9, grief: gone * (cellar ? .15 : 1), letter: gone * (cellar ? .9 : f.c5_letters ? .35 : 0), lamp: lit }] };
    return { amb: A, mus: ['dengshi', { base: .8, street: lit * Math.min(1, busy * 1.1) * (p === 'garden' ? .4 : 1), alone: lit * (p === 'garden' ? .9 : p === 'temple' ? .3 : 0) }] };
  },
};
