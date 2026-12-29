// 天姥长卷：湖/缸 · 梯/楼 · 林/柴堆 · 石门/院门。1 = 梦，746 = 院子。同一处的两样东西摆在同一个地方。
const art = (n) => ({ 1: `tianmu/${n}_1`, 746: `tianmu/${n}_746` });
export default {
  id: 'tianmu', eras: [1, 746], eraNames: { 1: '梦里', 746: '天宝五载 · 东鲁' }, H: 9.6, look: { 1: { sat: 1.05, ex: 1.02 } },
  times: { night: { 1: { tint: '#eef0fb' }, 746: { tint: '#dfe4f2', sat: .9, ex: .94 } }, morning: { 746: { tint: '#fff3e2' } } }, amb: [],
  panels: [
    { id: 'lake', x: [0, 18], art: art('lake'), ground: [[0, .95], [18, .95]], band: [-.6, .7], water: [.25, .55, .5], mist: .25 },
    { id: 'stair', x: [18, 36], art: art('stair'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .35 },
    { id: 'wood', x: [36, 54], art: art('wood'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .3 },
    { id: 'gate', x: [54, 72], art: art('gate'), ground: [[0, .95], [18, .95]], band: [-.6, .7], mist: .4 }],
  points: {
    start: { x: 1.6, deg: 90 }, bed: { x: 5.2, z: -.35, y: 1.45, deg: 90 }, bed_up: { x: 5.2, z: -.3, y: 1.45, deg: 90 }, bed_cat: { x: 4.85, z: -.3, y: 1.72, deg: -90 }, bed_arm: { x: 6.2, z: -.1, deg: -90 }, kid_a: { x: 4.8, z: .15, deg: 90 }, kid_b: { x: 5.8, z: .1, deg: -90 }, bed_kid: { x: 7, z: .2, deg: -90 }, bed_girl: { x: 3.5, z: .1, deg: 90 }, bed_guest: { x: 9.2, z: -.1, deg: -90 }, morning_me: { x: 8.1, z: .4, deg: -90 }, jar: { x: 12.4, z: -.2, deg: -90 }, jar_top: { x: 12.4, z: -.2, y: 2.15, deg: -90 }, jar_by: { x: 13.5, z: .1, deg: -90 }, jar_me: { x: 11.2, z: .15, deg: 90 },
    lake: { x: 12.4 }, lake_me: { x: 6, deg: 90 }, lake_cat: { x: 4.9, z: .3, deg: 90 }, lake_b: { x: 8.6, z: .1, deg: 90 }, he: { x: 15.4, z: -.55, y: .75, deg: -90 }, he_li: { x: 12.4, z: -.05, deg: 90 }, he_me: { x: 11.2, z: .15, deg: 90 },
    shoes: { x: 21, z: -.3 }, stair: { x: 28 }, stair_b: { x: 25.6, z: .1, deg: 90 }, ladder: { x: 28, z: -.3 }, peach: { x: 31.6 }, peach_l: { x: 30.8, z: 0, deg: 90 }, peach_b: { x: 32.3, z: -.1, deg: -90 }, peach_p: { x: 33.3, z: .1, deg: -90 }, peach_me: { x: 29.5, z: .2, deg: 90 }, sap: { x: 34.2, z: -.4 }, sap_b: { x: 34.8, z: -.1, deg: -90 },
    wood: { x: 45 }, wood_b: { x: 41.6, z: .1, deg: 90 }, pile: { x: 42.4, z: -.3, y: 1.7, deg: 90 }, pile_l: { x: 40.7, z: .1, deg: 90 }, pile_me: { x: 44.1, z: .1, deg: -90 }, stove: { x: 49, z: -.2, deg: -90 }, stove_me: { x: 47.3, z: 0, deg: 90 },
    gate: { x: 63 }, gate_b: { x: 59.6, z: .1, deg: 90 }, ygate: { x: 63 }, ygate_in: { x: 62, z: -.1, deg: -90 }, ygate_p: { x: 60.2, z: 0, deg: 90 }, ygate_you: { x: 58.9, z: .15, deg: 90 }, ygate_push: { x: 61.1, z: .1, deg: 90 }, ygate_side: { x: 62.8, z: 0, deg: -90 }, xian_me: { x: 58, z: .15, deg: 90 }, laolu: { x: 65, z: .1, deg: -90 }, qin_p: { x: 61, z: .45, deg: 90 }, gate_in: { x: 61.6, z: 0, deg: 90 }, gate_go: { x: 64.6, z: 0, deg: 90 }, gate_me: { x: 63.2, z: .15, deg: 90 }, gate_far: { x: 70.8, z: 0, deg: 90 } },
  shots: { 'start wide': [5, 4.4, 8.6, 1], 'lake wide': [10, 4.8, 9.2, .8], 'stair wide': [27.4, 4.9, 9.4, 1], 'wood wide': [45, 4.7, 9, 1], 'gate wide': [63, 4.9, 9.4, .9], 'peach wide': [31, 4.4, 8.4, 1], 'bed wide': [5.3, 1.55, 3.1, 1], 'bed mid': [5.3, 1.55, 3.1, 1], 'bed near': [4.9, 1.5, 2.4, .9], 'ygate wide': [63, 4, 7.6, 1], 'pile mid': [42.7, 1.75, 3.5, 1], 'peach mid': [31.9, 1.75, 3.5, 1], 'gate out': [66, 2.4, 5, 1], 'ygate mid': [61, 1.75, 3.5, 1], 'ygate open': [62.4, 1.8, 3.6, 1] },
  props: [
    { id: 'bed', art: 'tianmu/p_bed', x: 5.2, z: -.4, h: .52, era: 746 }, { id: 'pile', art: 'tianmu/p_pile', x: 42.4, z: -.4, h: .85, era: 746 },
    { id: 'moon', art: 'tianmu/p_moon', x: 12.4, y: 3.1, z: -1.1, h: .9, era: 1, if: 'flag.m_moon', fade: 2 }, { id: 'lid', art: 'tianmu/p_lid', at: 'jar', dy: 1.05, z: -.25, h: .3, era: 746, if: '!flag.m_moon' }, { id: 'jarmoon', art: 'tianmu/p_moon', at: 'jar', dy: 1.0, z: -.25, h: .22, era: 746, if: 'flag.m_moon && !flag.tm_woke', fade: 1.5 },
    { id: 'boat', art: 'tianmu/p_boat', x: 15.6, z: -.75, dy: -.5, h: 1.5, era: 1, if: 'flag.m_flew && !flag.tm_he_seen', fade: 1.5 }, { id: 'clogs', art: 'tianmu/p_clogs', at: 'shoes', h: .3, era: 1, if: '!flag.tm_shoes' },
    { id: 'cstep', art: 'tianmu/p_cloudstep', x: 28, z: -.7, y: 3.2, h: 1.5, sway: .4, era: 1, if: 'flag.m_stair', fade: 2 }, { id: 'rung', art: 'tianmu/p_rung', x: 28, z: -.25, y: 3.1, h: .28, era: 746, if: 'flag.m_stair' }, { id: 'hen', art: 'tianmu/p_rooster', x: 28.1, z: -.24, y: 5.4, h: .7, era: 746 },
    { id: 'pot', art: 'tianmu/p_pot', x: 48.2, z: -.35, h: 1, era: 746 }, { id: 'peach', art: 'tianmu/p_peach', at: 'peach', h: 1.1, sway: 1.4, era: 746, if: 'flag.leave_peach' }, { id: 'peach0', art: 'tianmu/p_peach', x: 34.2, z: -.4, h: 1.1, era: 746, if: '!flag.leave_peach' },
    { id: 'lamps', art: 'tianmu/p_lamps', x: 66.6, z: -.4, h: 2.2, era: 746, if: 'flag.m_gate && !flag.tm_woke', fade: 1 }, { id: 'qin', art: 'tianmu/p_qin', x: 61, z: .4, h: .3, era: 746, if: 'flag.m_gate && !flag.tm_woke' }],
  cg: { tm_layers: { focus: [.5, .5] }, tm_fly: { focus: [.5, .4] }, tm_sun: { focus: [.5, .5] }, tm_gate: { focus: [.5, .45] }, tm_xian: { focus: [.5, .4] }, tm_wake: { focus: [.5, .5] } },
  items: {},
  // 声音：梦里有调子的水（dream_lake）、清猿、熊咆龙吟；醒着只有虫、灶火和一张琴。雷、天鸡是剧本里的单声
  sound({ w, k, panel: p, quiet }) {
    const dream = w.era === 1 ? 1 - k : k, wake = 1 - dream, night = w.isNight, d = Math.sin(Math.min(1, Math.max(0, dream)) * Math.PI / 2), A = { night: night ? .5 * wake : 0, birds: night ? 0 : .8 * wake };
    if (p === 'lake') Object.assign(A, { dream_lake: dream, river_mid: .4 * dream, gibbon: .3 * dream }); if (p === 'wood') Object.assign(A, { fire: .5 * wake, pines: .6 * dream, stream: .5 * dream, dream_roar: .5 * dream }); if (p === 'gate' || p === 'stair') A.wind_gorge = .7 * dream; if (p === 'stair') A.dream_lake = .35 * dream; if (p === 'gate') A.dream_roar = .9 * dream;
    return { amb: A, mus: quiet ? null : ['tianmu', { base: .5 + .5 * d, fly: d * ({ lake: .8, stair: 1, wood: .45, gate: .3 }[p] ?? .8), gate: d * ({ gate: 1, wood: .3 }[p] || 0), wake: Math.min(1, Math.max(0, wake)) }] };
  },
};
