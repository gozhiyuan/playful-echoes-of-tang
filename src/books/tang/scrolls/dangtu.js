// 当涂长卷：雪路老松 · 屋前 · 屋里（2026：墓前） · 江边 ｜ 月下长桌。两层：762 冬 ｜ 2026 冬，墓园。
// 屋子和墓不在一处，是画把它们叠在一起的（史料 c7_die 写明了）。榻的位置，揭开来就是墓。
const P7 = 'flag.leave_pine7', RICE = 'flag.leave_rice', D = 'flag.c7_dawn', B = '!flag.banquet', CUP = "flag.leave_cup7=='stay'";
const art = (n) => ({ 762: `dangtu/${n}_762`, 2026: `dangtu/${n}_2026` });
export default {
  id: 'dangtu', eras: [762, 2026], eraNames: { 762: '宝应元年 · 冬', 2026: '二〇二六 · 冬' }, H: 9.6,
  look: { 2026: { sat: .94, ex: 1.02 } },
  times: { night: { 762: { tint: '#b9c7e4', sat: .8, ex: .86 }, 2026: { tint: '#c4cbe0', sat: .82, ex: .88 } }, dawn: { 762: { tint: '#f6ece6', sat: .92 }, 2026: { tint: '#f8eee2', sat: .96 } } },
  amb: [{ id: 'river', at: [65, 1, .1], r: 26 }],
  panels: [
    { id: 'road', x: [0, 18], art: art('road'), ground: [[0, 1.0], [18, 1.0]], band: [-.7, .7], mist: .25 },
    { id: 'yard', x: [18, 36], art: art('yard'), ground: [[0, 1.0], [18, 1.05]], band: [-.7, .7], mist: .15 },
    { id: 'room', x: [36, 54], art: art('room'), ground: [[0, 1.05], [18, 1.05]], band: [-.6, .7], step: 'step_wood' },
    { id: 'river', x: [54, 72], art: art('river'), ground: [[0, .95], [18, .95]], band: [-.6, .7], step: 'step_stone', water: [.2, .48, .5], mist: .2 },
    { id: 'dream', x: [90, 108], art: { 762: 'dangtu/dream' }, ground: [[0, 1.0], [18, 1.0]], band: [-.6, .7], mist: .4 }],
  points: {
    angler: { x: 65, z: .1 },   // 三维版才有这一处；长卷里并到石头
    start: { x: 2.6, deg: 90 }, path: { x: 5.2, z: .1, deg: -90 }, pine: { x: 11.6 }, pine_dig: { x: 12.6, z: .2, deg: -90 }, tag: { x: 11.2, z: .1 },
    yangbing: { x: 23, z: -.1, deg: 90 }, bing: { x: 24.6, z: .3 }, porch: { x: 32.4, z: 0, deg: 90 }, guard: { x: 23, z: -.1, deg: 90 }, bottles: { x: 28.6, z: -.3 }, bei: { x: 31.6, z: -.3 },
    door: { x: 37.4 }, stove: { x: 39.4, z: -.2 }, lampb: { x: 45.4, z: -.1 }, lampb_x: { x: 44.7, z: .1, deg: 90 }, desk: { x: 42, z: -.2, deg: 90 }, desk_b: { x: 43.3, z: -.1, deg: -90 }, desk_me: { x: 42.7, z: .5, deg: 180 }, bedside: { x: 45.9, z: .2, deg: 90 }, beam: { x: 45.9, z: .2, deg: 90 }, bed: { x: 47.3, z: -.15, y: 1.62, deg: -90 }, window: { x: 50.4, z: -.3 }, sill: { x: 50.4, z: -.4, y: 2.5 },
    tomb: { x: 47.3, z: -.2 }, offer: { x: 45.4, z: .1 }, driver: { x: 44, z: .1, deg: 90 }, kids: { x: 40.4, z: -.1, deg: 90 }, kid1: { x: 38.6, z: -.25, deg: 90 }, kid2: { x: 39.2, z: .25, deg: 90 }, kid3: { x: 37.8, z: .1, deg: 90 }, kid4: { x: 41.2, z: -.3, deg: 90 },
    gu: { x: 57.4, z: .2 }, wash: { x: 60.6, z: .3, deg: 90 }, wash_b: { x: 61.9, z: .1, deg: -90 }, rock: { x: 65, z: .1 }, rock_b: { x: 66.3, z: 0, deg: -90 }, moon: { x: 65, y: 3.4 }, sky: { x: 64, y: 7 },
    banq_wang: { x: 95.2, z: -.1, deg: 90 }, banq_li: { x: 97, z: -.1, deg: 90 }, banq_he: { x: 99, z: -.2, deg: -90 }, banq_du: { x: 101.4, z: -.1, deg: -90 }, banq_xm: { x: 103, z: -.1, deg: -90 }, banq_seat: { x: 100.2, z: .5, deg: -90 }, banq_me: { x: 100.2, z: .5, deg: -90 }, table: { x: 99, z: .1 } },
  shots: { 'start wide': [7, 4.8, 9.2, .8], 'rock wide': [64, 4.8, 9.2, .8], 'moon wide': [64.5, 5, 9, .8], 'table wide': [99, 4.6, 9, .9], 'tomb wide': [46, 4.4, 8.6, .9], 'yangbing wide': [25, 4.2, 8, .9] },
  props: [
    { id: 'broom', art: 'item/broom', at: 'yangbing', dx: .5, z: -.3, h: 1.5, era: 762, if: `flag.c7_yb && !${P7} && ${B}` },
    { id: 'bing', art: 'dangtu/p_bing', at: 'bing', z: .5, h: .3, era: 762, if: `!flag.c7_dawn && ${B}` },
    // 松：支了一根扫帚柄，后来长进树里；没支，后来只剩一截桩
    { id: 'branch', art: 'baidi/f_branch', x: 12.2, y: 2.6, z: -.5, h: 1.5, sway: .4, era: 762 }, { id: 'prop7', art: 'item/broom', at: 'pine', dx: 1.3, z: -.3, h: 1.75, era: 762, if: P7 },
    { id: 'pine26', art: 'dangtu/p_pine26', x: 11.8, z: -.7, dy: -.2, h: 7.2, sway: .1, era: 2026, if: P7, fade: .6 }, { id: 'stump26', art: 'dangtu/p_stump26', x: 11.8, z: -.5, h: .7, era: 2026, if: `!${P7}`, fade: .6 },
    { id: 'sign26', art: 'dangtu/p_sign', at: 'tag', z: .1, h: .9, era: 2026 },
    { id: 'jug', art: 'item/wjug', at: 'bedside', dx: 1.0, z: .3, h: .34, era: 762, if: `flag.c7_wine && ${B}` },
    { id: 'lampn', art: 'item/oil_lamp', at: 'bedside', dx: .5, z: -.35, h: .55, era: 762, if: `flag.c7_night && !flag.c7_lampout && !${D} && !flag.buried_lamp` }, { id: 'lampb', art: 'item/lantern_small', at: 'bedside', dx: .5, z: -.35, h: .6, era: 762, if: `flag.c7_night && !flag.c7_lampout && !${D} && flag.buried_lamp` },
    { id: 'cup_r', art: 'item/cup', at: 'rock', dx: .5, z: -.2, dy: .4, h: .18, era: 762, if: `${D} && last_night_moon && (${CUP} || !flag.leave_cup7)`.replace('last_night_moon', "flag.last_night=='moon'") }, { id: 'cup_s', art: 'item/cup', at: 'sill', h: .18, era: 762, if: `${D} && flag.last_night=='bed' && (${CUP} || !flag.leave_cup7)` },
    { id: 'cup26', art: 'item/cup', at: 'bottles', dx: -.8, z: 0, dy: .5, h: .18, era: 2026, if: CUP },
    { id: 'offer', art: 'dangtu/p_offer', at: 'offer', z: .3, h: .42, era: 2026 }, { id: 'crate', art: 'dangtu/p_crate', at: 'bottles', h: .62, era: 2026 },
    { id: 'gu7', art: 'dangtu/p_gu', x: 57.8, z: -.3, h: 1.9, sway: 1, era: 762, if: B }, { id: 'gu26', art: 'dangtu/p_gu', x: 57.8, z: -.3, h: 1.9, sway: 1, era: 2026, if: RICE, fade: .6 },
    { id: 'books', art: 'item/bookbox', at: 'desk', dx: 1.2, z: .1, h: .6, era: 762, if: 'flag.c7_xm' },
    { id: 'f1', art: 'baidi/f_reeds', x: 55.5, z: 2.6, dy: -1.2, h: 2.1, sway: 1, blur: 1.2 }, { id: 'f2', art: 'baidi/f_branch', x: 3.2, z: 2.4, y: 5.0, h: 2.8, sway: .4, blur: 1.2 }],
  items: { phone: { art: 'item/phone', h: .2 }, wjug: { art: 'item/wjug', h: .34 }, cup: { art: 'item/cup', h: .16 }, broom: { art: 'item/broom', h: 1.4 }, ricebowl: { art: 'dangtu/p_rice', h: .2 }, letter: { art: 'item/letter', h: .3 }, draft: { art: 'item/draft', h: .34 }, bottle26: { art: 'dangtu/p_bottle', h: .3 }, inkstone: { art: 'item/inkstone', h: .16 } },
  cg: { c7_xun: { focus: [.55, .5], how: 'push' }, c7_offer: { focus: [.4, .6], focusP: [.4, .5, .7] }, c7_light: { focus: [.5, .6], how: 'push' }, c7_river: { focus: [.55, .55], focusP: [.6, .5], how: 'pull' }, c7_cup: { focus: [.5, .55], focusP: [.5, .5] }, c7_table: { focus: [.5, .5], how: 'pull' } },
  // 声音：762 是雪、炉子和江；2026 是一公里外的公路。配乐 recall 一层按旧账给：你留过、说过的事越多，越听得见别人。玩法 moon：脚底下换年代，盏里那支调子不换
  sound({ w, x, k, panel: p, mode: M, quiet, st }) {
    const f = st.flags;
    if (M?.id === 'moon') { const car = M.ph === 'carry' || M.ph === 'end', up = Math.min(1, Math.max(0, (M.p - .66) / .3)); return { amb: { river_mid: car ? .5 * Math.max(0, 1 - M.p * 2.6) : .7, river_near: car ? 0 : .25 + .45 * M.rip, snow: car ? .9 * (1 - M.era) : .5, cars_far: car ? .9 * M.era : 0 }, mus: ['wenyue', { base: .8, ask: car ? 1 : .35, full: up }] }; }
    if (p === 'dream') return { amb: { banquet: 1, dream_lake: .55 }, mus: ['wenyue', { base: .8, recall: 1, full: .3 }] };
    const then = Math.min(1, Math.max(0, w.era === 762 ? 1 - k : k)), now = 1 - then, night = w.isNight, dawn = w.timeName === 'dawn', In = p === 'room', R = Math.max(0, 1 - Math.abs(x - 65) / 24), owe = Math.min(1, ['told_yong', 'parting', 'leave_ch1', 'leave_tree', 'leave_wine', 'leave_word', 'c6_confess', 'ww_friend', 'buried_lamp', 'c4_remember', 'dufu_early', 'tm_done'].filter((i) => f[i]).length / 6);
    const A = { snow: (In ? .2 : p === 'river' ? .6 : 1) * then, pines: p === 'road' ? .35 : 0, fire: In ? .5 * then : 0, kettle: In ? .55 * then * Math.max(.2, 1 - Math.abs(x - 39.4) / 7) : 0, river_mid: .95 * R, river_near: p === 'river' ? .55 : 0, cars_far: (p === 'river' ? .6 : 1) * now, birds: night ? 0 : .3 * now, visitors: night ? 0 : (p === 'road' ? .3 : p === 'yard' ? .2 : 0) * now };
    return { amb: A, mus: quiet ? null : ['wenyue', { base: .85, ask: dawn ? .35 : .35 + .5 * then, recall: (.15 + .75 * owe) * (dawn ? .6 : 1), full: dawn ? .85 * then : 0 }] };
  },
};
