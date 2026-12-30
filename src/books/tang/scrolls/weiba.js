// 卫八家：院门 · 菜畦 · 堂屋；另有秦州客舍、枫林（梦）两幅。两层：759 春雨夜 ｜ 739 二十年前，也是春天。
const art = (n) => ({ 759: `weiba/${n}_759`, 739: `weiba/${n}_739` }), one = (n) => ({ 759: `weiba/${n}` }), S = '!flag.w8_autumn';
export default {
  id: 'weiba', eras: [759, 739], eraNames: { 759: '乾元二年', 739: '二十年前' }, H: 9.6,
  look: { 739: { sat: 1.04, ex: 1.03 } },
  times: { night: { 759: { tint: '#c9d2e6', sat: .84, ex: .88 }, 739: { tint: '#ffe4c4', sat: 1, ex: 1.02 } }, dawn: { 759: { tint: '#eef0ea', sat: .92 }, 739: { tint: '#fff1dc' } } },
  amb: [],
  panels: [
    { id: 'gate', x: [0, 18], art: art('gate'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .3 },
    { id: 'yard', x: [18, 36], art: art('yard'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .2 },
    { id: 'hall', x: [36, 54], art: art('hall'), ground: [[0, .95], [18, .95]], band: [-.6, .7], step: 'step_wood' },
    { id: 'inn', x: [90, 108], art: one('inn'), ground: [[0, .95], [18, .95]], band: [-.6, .7], step: 'step_wood' },
    { id: 'dream', x: [126, 144], art: one('dream'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .45 }],
  points: {
    start: { x: 1.8, deg: 90 }, tree: { x: 5.4, z: -.1, deg: 90 }, door: { x: 12.2, z: -.2 }, door_me: { x: 10.4, z: .2, deg: 90 }, door_du: { x: 11.2, z: -.1, deg: 90 }, door_in: { x: 13.2, z: -.25, deg: -90 }, wall: { x: 16, z: -.3, deg: -90 }, road: { x: 3.4, z: 0, deg: -90 },
    eaves: { x: 20.8, z: -.1, deg: 90 }, eaves_me: { x: 22, z: .15, deg: -90 }, well: { x: 26, z: -.3 }, bed: { x: 30.6, z: -.1 }, bed_kid: { x: 32, z: -.1, deg: -90 }, bed_me: { x: 29.6, z: .2, deg: 90 }, bed_du: { x: 28.4, z: -.1, deg: 90 },
    post: { x: 38.4, z: -.2 }, post_b: { x: 39.5, z: -.1, deg: -90 }, post_me: { x: 37.4, z: .2, deg: 90 }, table: { x: 45, z: .1 }, t_wei: { x: 47, z: -.2, deg: -90 }, t_du: { x: 43.2, z: -.2, deg: 90 }, t_me: { x: 44.4, z: .5, deg: 90 }, line1: { x: 46.2, z: -.1, deg: -90 }, line2: { x: 47.2, z: 0, deg: -90 }, line3: { x: 48.1, z: .1, deg: -90 }, mat: { x: 49.8, z: -.1, deg: -90 }, stove: { x: 51.6, z: -.3 },
    cot: { x: 98.6, z: -.2, y: 1.4, deg: 90 }, inn_me: { x: 100.6, z: .2, deg: -90 }, inn_door: { x: 104, z: 0 }, paper: { x: 97.2, z: 0 },
    maple: { x: 136.4, z: -.1, deg: -90 }, dream_du: { x: 133.6, z: -.1, deg: 90 }, dream_me: { x: 131.6, z: .3, deg: 90 } },
  shots: { 'start wide': [7, 4.6, 9.2, .8], 'door wide': [12, 4.4, 8.6, .9], 'bed wide': [30, 4.4, 8.6, .9], 'table wide': [45.6, 4.2, 8.2, .9], 'cot wide': [99, 4.4, 8.8, .9], 'maple wide': [135, 4.8, 9.4, .8] },
  props: [
    { id: 'chive', art: 'weiba/p_chives', x: 30.6, z: -.45, h: .62, sway: .8, era: 759, if: '!flag.w8_cut' }, { id: 'chive_cut', art: 'weiba/p_chives_cut', x: 30.6, z: -.45, h: .3, era: 759, if: 'flag.w8_cut' },
    { id: 'chive0', art: 'weiba/p_chives', x: 30.6, z: -.45, h: .3, sway: .8, era: 739, if: "flag.leave_jiu=='jiu'", fade: 1 }, { id: 'flower0', art: 'weiba/p_flowers', x: 33.8, z: -.5, h: .4, sway: .8, era: 739, if: "flag.leave_jiu=='hua'", fade: 1 }, { id: 'flower', art: 'weiba/p_flowers', x: 33.8, z: -.5, h: 1.2, sway: 1, era: 759, if: "flag.leave_jiu=='hua'", fade: 1 },
    { id: 'dishes', art: 'weiba/p_table', at: 'table', z: .15, h: .75, era: 759, if: `flag.w8_cut && ${S}` }, { id: 'lamp', art: 'item/oil_lamp', at: 'table', dx: 1.1, z: -.35, h: 1.1, era: 759, if: `flag.w8_in && ${S}` },
    { id: 'pot', art: 'weiba/p_pot', x: 100.8, z: -.35, h: .45, era: 759 }, { id: 'shoes', art: 'weiba/p_shoes', x: 135.4, z: .25, h: .26, era: 759, if: 'flag.w8_dream' }],
  items: { chives: { art: 'item/chives', h: .4 }, letter: { art: 'item/letter', h: .3 }, millet: { art: 'weiba/p_millet', h: .18 } },
  cg: { w8_lamp: { focus: [.5, .45], how: 'push' }, w8_table: { focus: [.5, .55], how: 'pull' }, w8_door: { focus: [.4, .5], focusP: [.32, .5, .8], how: 'pull' }, w8_dream: { focus: [.55, .4], how: 'push' } },
  // 声音：一夜檐雨。739 是二十年前的春夜，席上有人。配乐借《春望》那套：杜甫的调子（grief）、家书的小句（letter）、二十年前亮起来的那盏灯（lamp）
  sound({ w, k, panel: p, quiet, st }) {
    const now = Math.min(1, Math.max(0, w.era === 759 ? 1 - k : k)), then = 1 - now, rain = st.env?.weather === 'rain' ? 1 : 0, In = p === 'hall', night = w.isNight;
    if (p === 'dream') return { amb: { fog: .8, wind_gorge: .7, river_mid: .6, dream_roar: .22 }, mus: quiet ? null : ['chunwang', { base: 1, grief: .9 }] };
    if (p === 'inn') return { amb: { wind_gorge: .35, kettle: .5, cricket: night ? .5 : 0 }, mus: quiet ? null : ['chunwang', { base: .8, grief: .5, letter: .5 }] };
    const A = { rain_eave: rain * now * (In ? .5 : 1), fire: In ? .4 : 0, banquet: In ? .7 * then : .2 * then, bamboo: In ? 0 : .3 * then, birds: night ? 0 : .7 * now * (1 - rain), wind_gorge: In ? 0 : .15 * now };
    return { amb: A, mus: quiet ? null : ['chunwang', { base: .75, grief: now * (In ? .35 : .6), letter: now * (In ? .7 : .25), lamp: then }] };
  },
};
