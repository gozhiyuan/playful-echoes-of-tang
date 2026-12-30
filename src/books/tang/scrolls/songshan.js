// 嵩山长卷：石门 · 堂 · 露台 ｜ 745 秋（默认）与 2026 秋（景区）。点位的用处见 chapters/ch4_v2.story。
const art = (n) => ({ 745: `songshan/${n}_745`, 2026: `songshan/${n}_2026` });
const FIX = "flag.leave_corner=='fix'", BOARD = "flag.leave_corner=='board'";
export default {
  id: 'songshan', eras: [745, 2026], eraNames: { 745: '天宝四载 · 秋', 2026: '二〇二六 · 秋' }, H: 9.6,
  look: { 745: { sat: 1.04, ex: 1.02 }, 2026: { sat: .82, ex: 1.03 } },
  times: { dusk: { 745: { tint: '#ffd9b2', ex: .93 }, 2026: { tint: '#ecdcd0', sat: .8, ex: .93 } }, sunset: { 745: { tint: '#ffca98', ex: .95 } }, night: { 745: { tint: '#a9b3cc', sat: .8, ex: .8 } }, dawn: { 745: { tint: '#eef0f0', sat: .88, ex: 1 } } },
  amb: [{ id: 'river', at: 'terrace', r: 24 }],
  panels: [
    { id: 'shimen', x: [0, 18], art: art('shimen'), ground: [[0, 1], [18, 1.05]], band: [-.8, .7], mist: .2 },
    { id: 'tang', x: [18, 36], art: art('tang'), ground: [[0, 1.05], [18, 1.05]], band: [-.8, .7], mist: .1 },
    { id: 'lutai', x: [36, 54], art: art('lutai'), ground: [[0, 1.05], [18, 1.1]], band: [-.6, .7], water: { 745: [.36, .52, .5] }, mist: .25 }],
  points: {
    door26: { x: 48.6, z: .2, deg: 90 },   // 三维版才有这一处；长卷里并到露台
    west: { x: .8, z: .1, deg: -90 }, start: { x: 2.4, deg: 90 }, sm_l: { x: 4.4, z: .1, deg: 90 }, shimen: { x: 5.7, z: .3 }, crack: { x: 7.4, z: -.1 }, crack_in: { x: 11, z: -.2, y: 2 }, sm_r: { x: 7.1, z: .1, deg: -90 },
    desk_me: { x: 10, z: .3, deg: 90 }, desk: { x: 11.4 }, dufu: { x: 11.9, z: -.1, deg: -90 }, corn: { x: 11.9, z: -.1, deg: -90 }, ben26: { x: 11.5, z: .1, y: 1.9 }, kouwan: { x: 25.2, z: .1, y: 1.6 }, table_mid: { x: 25.5, z: .1, y: 1.6 }, kid: { x: 8.7, z: .1, deg: 90 }, kid_sign: { x: 13.6, z: -.2, y: 1.6 }, boy: { x: 14.6, z: .1, deg: -90 }, horse: { x: 15.8, z: -.3 },
    seat_me: { x: 22.6, z: .2, deg: 90 }, sl: { x: 24.2, z: -.1, deg: -90 }, table: { x: 25.4, z: .1 }, stele: { x: 25.4, z: -.3 }, sd: { x: 26.8, z: 0, deg: -90 }, sc: { x: 28.2, z: .1, deg: -90 }, sy: { x: 29.8, z: 0, deg: -90 }, sy_d: { x: 29.4, z: .2, deg: -90 }, furnace: { x: 33.2, z: -.3 },
    grass1: { x: 38.2, z: .3 }, grass2: { x: 40.2, z: .1, deg: 90 }, grass3: { x: 42.2, z: .4 }, pine: { x: 44.4, z: -.2 }, corner: { x: 47, z: .2 }, ter_me: { x: 48.6, z: .2, deg: 90 }, terrace: { x: 50, z: .1, deg: -90 }, river: { x: 51.6, y: 4.6 },
    horse_b: { x: -60 }, tour1: { x: -60 }, tour2: { x: -60 },   // 只有三维版用得上，长卷里放到画外
  },
  shots: { 'start wide': [5.6, 4.3, 8.6, .9], 'shimen wide': [6, 3.8, 7.2, .9], 'shimen mid': [6, 2.4, 4, 1], 'crack mid': [7.3, 2.2, 2.8, 1], 'desk mid': [11, 2.1, 3, 1], 'table wide': [26, 3, 5.6, 1.15], 'table mid': [25.4, 2, 3, 1], 'stele wide': [25.8, 4, 7.6, .9], 'furnace mid': [33, 2.3, 3.8, 1], 'pine mid': [44.4, 2.7, 4.4, 1], 'pine wide': [44.6, 3.6, 6.6, .9], 'corner mid': [47.2, 2.2, 3.8, 1], 'terrace wide': [49.6, 4.2, 8, .9] },
  props: [
    // 745
    { id: 'desk', art: 'songshan/p_desk', at: 'desk', z: .15, h: .85, era: 745 },
    { id: 'horse', art: 'songshan/p_horse', at: 'horse', z: -.5, h: 1.75, era: 745, if: '!flag.c4_wine' }, { id: 'cart', art: 'songshan/p_cart', x: 13.4, z: -.5, h: 1.3, era: 745, if: '!flag.c4_feast' },
    { id: 'table', art: 'songshan/p_table', at: 'table', z: .35, h: .7, era: 745 }, { id: 'jars', art: 'songshan/p_jars', x: 31, z: .2, h: .8, era: 745, if: 'flag.c4_wine && !flag.c4_morning' },
    { id: 'furnace', art: 'songshan/p_furnace', at: 'furnace', h: 1.35, era: 745 },
    { id: 'pg1', art: 'songshan/p_sheet', at: 'grass1', dx: .5, z: .4, h: .28, era: 745, if: '!flag.c4_grass1' }, { id: 'pg2', art: 'songshan/p_sheet', at: 'grass2', dx: .5, z: .4, h: .26, flip: 1, era: 745, if: '!flag.c4_grass2' }, { id: 'pg3', art: 'songshan/p_sheet', at: 'grass3', dx: .5, z: -.4, dy: .3, h: .28, sway: .5, era: 745, if: '!flag.c4_grass3' },
    { id: 'sword', art: 'songshan/p_sword', at: 'pine', dx: .3, dy: 1.2, z: -.1, h: .55, era: 745 },
    { id: 'rope', art: 'songshan/p_rope', at: 'corner', dx: .5, z: .1, h: .9, era: 745, if: '!flag.leave_corner' }, { id: 'board', art: 'songshan/p_board', at: 'corner', dx: .5, z: .1, h: 1, sway: .3, era: 745, if: BOARD }, { id: 'stones', art: 'songshan/p_stones', at: 'corner', dx: .5, z: .1, h: .6, era: 745, if: FIX },
    // 2026
    { id: 'corncart', art: 'songshan/p_corncart', at: 'desk', dx: -.3, z: .15, h: 1.25, era: 2026 },
    { id: 'stele', art: 'songshan/p_stele', at: 'stele', z: -.5, h: 4.4, era: 2026 }, { id: 'bigcups', art: 'songshan/p_bigcups', x: 28.6, z: .1, h: .8, era: 2026 },
    { id: 'glass', art: 'songshan/p_glass', at: 'furnace', h: 1.3, era: 2026 },
    { id: 'stones26', art: 'songshan/p_stones', at: 'corner', dx: .5, z: .1, h: .5, era: 2026, if: FIX }, { id: 'chain', art: 'songshan/p_chain', at: 'corner', dx: .5, z: .1, h: .95, era: 2026, if: "flag.leave_corner!='fix'" },
    // 前景
    { id: 'w1', art: 'baidi/f_branch', x: 17.6, z: 2.4, y: 5.6, h: 2.6, sway: .5, blur: 1.2 }, { id: 'w2', art: 'baidi/f_reeds', x: 40.6, z: 2.6, dy: -1.3, h: 1.9, sway: 1.1, blur: 1.2, era: 745 }],
  words: [], items: {},
  cg: { c4_river: { focus: [.5, .45] }, c4_cup: { focus: [.52, .55], focusP: [.45, .5, .55] }, c4_hair: { focus: [.5, .5], focusP: [.33, .5, .62] }, c4_night: { focus: [.5, .55], focusP: [.5, .55, .2] }, c4_part: { focus: [.5, .55], focusP: [.51, .55], how: 'pull' }, c4_kong: { focus: [.5, .55], focusP: [.51, .55], how: 'pull' }, c4_crack: { focus: [.5, .55] }, c4_crack2: { focus: [.5, .55] } },
  // 声音：河只在 745 有，揭开就没了：2026 年听见的是人、小喇叭，和山下的公路。玩法 beimoting：杯子越空，河越响。
  sound({ x, k, w, mode: M, quiet }) {
    const c01 = (x) => Math.min(1, Math.max(0, x));
    if (M?.id === 'cup') return { amb: { fire: .5, river_mid: .1 + .7 * M.empty, river_near: .3 * M.empty ** 2 }, mus: null };
    const then = c01(w.era === 745 ? 1 - k : k), now = 1 - then, near = c01((x - 14) / 34), hall = x > 18 && x < 36, night = w.isNight;
    const A = { river_mid: (.3 + .6 * near) * then, rapids_far: .4 * near * then, wind_gorge: .3, pines: x > 36 ? .4 : .2, birds: night ? 0 : .35 + .1 * now, cricket: night ? .7 * then : 0, fire: hall ? .4 * then : 0, visitors: night ? 0 : (hall ? 1 : .7) * now, cars_far: .45 * now };
    return { amb: A, mus: quiet ? null : ['qing', { base: .7, then: Math.sin(then * Math.PI / 2) * .8, now: Math.cos(then * Math.PI / 2) * .8 }] };
  },
};
