// 天姥长卷：湖/缸 · 梯/楼 · 林/柴堆 · 石门/院门。1 = 梦，746 = 院子。同一处的两样东西摆在同一个地方。
const art = (n) => ({ 1: `tianmu/${n}_1`, 746: `tianmu/${n}_746` });
export default {
  id: 'tianmu', eras: [1, 746], eraNames: { 1: '梦里', 746: '天宝五载 · 东鲁' }, H: 9.6, look: { 1: { sat: 1.05, ex: 1.02 } },
  times: { night: { 1: { tint: '#eef0fb' }, 746: { tint: '#dfe4f2', sat: .9, ex: .94 } }, morning: { 746: { tint: '#fff3e2' } } }, amb: [],
  panels: [
    { id: 'lake', x: [0, 18], art: art('lake'), ground: [[0, .95], [18, .95]], band: [-.6, .7], water: { 1: [.2, .515, .5], 746: [0, 0, 0] }, mist: .25 },
    { id: 'stair', x: [18, 36], art: art('stair'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .35 },
    { id: 'wood', x: [36, 54], art: art('wood'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .3 },
    { id: 'gate', x: [54, 72], art: art('gate'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .4 }],
  points: {
    start: { x: 1.9, deg: 90 }, bed: { x: 5.2, z: -.35, y: 1.45, deg: 90 }, bed_up: { x: 5.2, z: -.3, y: 1.45, deg: 90 }, bed_cat: { x: 4.85, z: -.3, y: 1.72, deg: -90 }, bed_arm: { x: 6.2, z: -.1, deg: -90 }, kid_a: { x: 4.8, z: .15, deg: 90 }, kid_b: { x: 5.8, z: .1, deg: -90 }, bed_kid: { x: 7, z: .2, deg: -90 }, bed_girl: { x: 3.5, z: .1, deg: 90 }, bed_guest: { x: 9.2, z: -.1, deg: -90 }, morning_me: { x: 8.1, z: .4, deg: -90 }, jar: { x: 13.85, z: -.2, deg: -90 }, jar_top: { x: 13.8, z: -.2, y: 4.12, deg: -90, d: -4.1 }, jar_by: { x: 13.2, z: .1, deg: -90 }, jar_me: { x: 12.3, z: .15, deg: 90 },
    shore: { x: 9.9 }, lake: { x: 9.6 }, lake_me: { x: 5.6, deg: 90 }, lake_cat: { x: 4.9, z: .3, deg: 90 }, lake_b: { x: 7.4, z: .1, deg: 90 }, he: { x: 11.55, z: -.55, y: 1.6, deg: -90, d: -0.86 }, he_li: { x: 9, z: -.05, deg: 90 }, he_me: { x: 7.8, z: .15, deg: 90 },
    shoes: { x: 21.3, z: -.3 }, shoes_me: { x: 22.5, z: .1, deg: -90 }, stair: { x: 26.9 }, stair_b: { x: 25, z: .1, deg: 90 }, ladder: { x: 25.4, z: -.3 }, peach: { x: 31.6 }, peach_l: { x: 30.8, z: 0, deg: 90 }, peach_b: { x: 32.3, z: -.1, deg: -90 }, peach_p: { x: 33.3, z: .1, deg: -90 }, peach_me: { x: 29.5, z: .2, deg: 90 }, sap: { x: 34.2, z: -.4 }, sap_b: { x: 34.8, z: -.1, deg: -90 },
    wood: { x: 45 }, wood_b: { x: 43.4, z: .1, deg: 90 }, pile: { x: 40.3, z: -.3, y: 3.4, deg: 90, d: -3.6 }, pile_l: { x: 38.7, z: .1, deg: 90 }, pile_me: { x: 42.1, z: .1, deg: -90 }, stove: { x: 48.7, z: -.2, y: 2.42, deg: 90, d: -3.6 }, stove_out: { x: 47, z: .15, deg: 90 }, stove_me: { x: 47.6, z: -.1, y: 2.62, deg: 90, d: -3.9 },
    gate: { x: 63 }, gate_b: { x: 61.2, z: .1, deg: 90 }, ygate: { x: 63 }, ygate_in: { x: 62.95, z: -.3, y: 2.45, deg: -90, d: -4.9 }, ygate_p: { x: 61.85, z: -.1, y: 2.2, deg: 90, d: -4.3 }, ygate_you: { x: 60.4, z: .15, deg: 90 }, ygate_push: { x: 62.2, z: .1, y: 2.35, deg: 90, d: -4.6 }, ygate_side: { x: 64.1, z: 0, y: 2.2, deg: -90, d: -4.2 }, xian_me: { x: 59.8, z: .15, deg: 90 }, laolu: { x: 63.1, z: .1, y: 2, deg: -90, d: -3.9 }, qin_p: { x: 61.7, z: .45, deg: 90 }, gate_in: { x: 60.4, z: 0, deg: 90 }, gate_go: { x: 62.3, z: 0, y: 2.1, deg: 90, d: -4.2 }, gate_me: { x: 60.9, z: .15, deg: 90 }, gate_far: { x: 63.1, z: 0, y: 2.75, deg: 90, d: -5.4 } },
  shots: { 'start wide': [7.7, 4.4, 8.6, 1], 'shore mid': [9.9, 1.8, 3.7, 1], 'lake wide': [9, 4.8, 9.2, .8], 'stair wide': [27.4, 4.9, 9.4, 1], 'wood wide': [45, 4.7, 9, 1], 'gate wide': [63, 4.9, 9.4, .9], 'peach wide': [31, 4.4, 8.4, 1], 'bed wide': [5.3, 1.55, 3.1, 1], 'bed mid': [5.3, 1.55, 3.1, 1], 'bed near': [4.9, 1.5, 2.4, .9], 'jar mid': [12.9, 2.75, 5.4, 1], 'jar near': [13, 2.7, 5, 1], 'stair mid': [22.7, 2.3, 4.6, 1], 'ladder mid': [25, 2.75, 5.4, 1], 'pile wide': [40.5, 2.35, 4.7, 1], 'pile mid': [40.4, 1.75, 3.5, 1], 'stove mid': [49.3, 3.05, 3.5, 1], 'peach mid': [31.9, 1.75, 3.5, 1], 'gate out': [61.9, 2.75, 5, 1], 'ygate mid': [62.2, 2.8, 4.7, 1], 'ygate open': [62.8, 2.8, 4.7, 1] },
  // 画里没有、剧本要用的小东西。x、y 照原画量（y 是离画底几米，地面 .95），d 是那一处的深度。月影、放平的缸盖、开着的院门由 tools/art/tianmu_props.py 从画上改出来，竹榻用 tools/art/paper_doll.cjs 出
  props: [
    { id: 'bed', art: 'tianmu/p_bed', x: 5.2, z: -.4, h: .52, era: 746 },
    { id: 'moon', art: 'tianmu/p_moon', x: 9.04, y: 8.21, d: -6.9, h: 1, era: 1, if: 'flag.m_moon', fade: 2 }, { id: 'moonw', art: 'tianmu/p_moonwater', x: 9.04, y: 1.75, z: -1.05, d: -0.95, h: 2.18, sway: .5, era: 1, if: 'flag.m_moon', fade: 2 },
    { id: 'lid', art: 'tianmu/p_lidflat', x: 13.82, y: 3.86, d: -4.2, h: .36, era: 746, if: '!flag.m_moon' }, { id: 'jarmoon', art: 'tianmu/p_glow', x: 13.82, y: 3.72, z: -.35, d: -4.2, h: .6, era: 746, if: 'flag.m_moon && !flag.tm_woke', fade: 1.5 },
    { id: 'boat', art: 'tianmu/p_boat', x: 11.9, y: 1.2, z: -.75, d: -.86, h: 1.25, era: 1, if: 'flag.m_flew && !flag.tm_he_seen', fade: 1.5 }, { id: 'clogs', art: 'tianmu/p_clogs', x: 21.15, y: 1.42, z: -.35, d: -1.75, h: .15, era: 1, if: '!flag.tm_shoes' }, { id: 'clogs2', art: 'tianmu/p_clogs', x: 21.5, y: 1.33, z: -.3, d: -1.7, h: .15, era: 1, if: '!flag.tm_shoes' },
    { id: 'rung', art: 'tianmu/p_rung', x: 24.54, y: 3.76, z: -.25, d: -4.4, h: .22, era: 746, if: 'flag.m_stair' }, { id: 'hen', art: 'tianmu/p_rooster', x: 24.95, y: 4.78, z: -.24, d: -4.65, h: .62, era: 746 },
    { id: 'peach', art: 'tianmu/p_peach', at: 'peach', y: .87, h: .9, sway: .6, era: 746, if: 'flag.leave_peach' }, { id: 'peach0', art: 'tianmu/p_peach', x: 34.2, y: .92, z: -.4, h: .78, era: 746, if: '!flag.leave_peach' },
    { id: 'ygate', art: 'tianmu/p_gateopen', x: 62.963, y: 2.573, z: -1, d: -5.6, h: 1.868, era: 746, if: 'flag.m_gate', fade: 1 }, { id: 'lamps', art: 'tianmu/p_lamps', x: 63.95, y: 2.35, d: -4, h: 1.15, sway: .8, era: 746, if: 'flag.m_gate && !flag.tm_woke', fade: 1 }, { id: 'qin', art: 'tianmu/p_qin', x: 61.7, y: 1.1, z: -.2, d: -2.4, h: .27, era: 746, if: 'flag.m_gate && !flag.tm_woke' }],
  cg: { tm_layers: { focus: [.5, .5] }, tm_fly: { focus: [.5, .4] }, tm_sun: { focus: [.5, .5] }, tm_gate: { focus: [.5, .45] }, tm_xian: { focus: [.5, .4] }, tm_wake: { focus: [.5, .5] } },
  items: {},
  // 声音：梦里有调子的水（dream_lake）、清猿、熊咆龙吟；醒着只有虫、灶火和一张琴。雷、天鸡是剧本里的单声
  sound({ w, k, panel: p, quiet }) {
    const dream = w.era === 1 ? 1 - k : k, wake = 1 - dream, night = w.isNight, d = Math.sin(Math.min(1, Math.max(0, dream)) * Math.PI / 2), A = { night: night ? .5 * wake : 0, birds: night ? 0 : .8 * wake };
    if (p === 'lake') Object.assign(A, { dream_lake: dream, river_mid: .4 * dream, gibbon: .3 * dream }); if (p === 'wood') Object.assign(A, { fire: .5 * wake, pines: .6 * dream, stream: .5 * dream, dream_roar: .5 * dream }); if (p === 'gate' || p === 'stair') A.wind_gorge = .7 * dream; if (p === 'stair') A.dream_lake = .35 * dream; if (p === 'gate') A.dream_roar = .9 * dream;
    return { amb: A, mus: quiet ? null : ['tianmu', { base: .5 + .5 * d, fly: d * ({ lake: .8, stair: 1, wood: .45, gate: .3 }[p] ?? .8), gate: d * ({ gate: 1, wood: .3 }[p] || 0), wake: Math.min(1, Math.max(0, wake)) }] };
  },
};
