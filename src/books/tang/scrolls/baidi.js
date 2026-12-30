// 白帝城长卷：码头 · 石头石阶 · 山腰 · 城头 ｜ 江上 ｜ 夜泊。点位说明见 chapters/ch6.js 文件头。
const T = "flag.leave_tree=='tree'", TP = "flag.leave_tree=='pier'", W = (p) => `flag.leave_wine=='${p}'`, C = (c) => `flag.leave_word=='${c}'`;
const art = (n) => ({ 759: `baidi/${n}_759`, 725: `baidi/${n}_725` });
export default {
  id: 'baidi', eras: [759, 725], eraNames: { 759: '乾元二年 · 春', 725: '开元十三年 · 春' }, H: 9.6,
  look: { 725: { sat: 1.06, ex: 1.03 } }, times: { dawn: { 759: { tint: '#fff0e0' }, 725: { tint: '#f4fbf6' } }, night: { 759: { tint: '#c9d3ea', sat: .92, ex: .96 } } },
  amb: [{ id: 'river', at: 'boatman', r: 30 }],
  panels: [
    { id: 'pier', x: [0, 18], art: art('pier'), ground: [[0, .95], [18, .95]], band: [-.7, .7], step: 'step_wood', water: [.2, .5, .7], mist: .25 },
    { id: 'rock', x: [18, 36], art: art('rock'), ground: [[0, .95], [8, .95], [18, 1.35]], band: [-.6, .7], step: 'step_stone', water: [.2, .45, .6], mist: .2 },
    { id: 'hill', x: [36, 54], art: art('hill'), ground: [[0, 1.3], [18, 1.3]], band: [-.7, .7], mist: .25 },
    { id: 'gate', x: [54, 70], art: art('gate'), ground: [[0, 1.2], [16, 1.2]], band: [-.6, .7], step: 'step_stone', mist: .45 },
    { id: 'river', x: [80, 98], art: { 759: 'baidi/river' }, ground: [[0, 1.55], [18, 1.55]], band: [-.1, .1], water: [.0, .42, 1], flow: 1.4, mist: .2 },
    { id: 'night', x: [102, 120], art: { 759: 'baidi/night' }, ground: [[0, 1.0], [18, 1.0]], band: [-.6, .7], water: [.22, .5, .6], mist: .1 }],
  points: {
    beach: { x: 4 }, boat_new: { x: 7.5 }, boatman: { x: 9.5, z: .1, deg: 90 }, post: { x: 12, z: -.1 }, post_w: { x: 12.3, z: -.1, y: 1.4 }, rock_w: { x: 21.5, y: 1.6 }, pier: { x: 14.4 }, libai: { x: 16.4, z: .1, deg: -90 }, rock: { x: 21.5 }, steps: { x: 29, deg: -90 }, steps_wet: { x: 29.6, z: .3 }, tree: { x: 40.5 }, tree_seat: { x: 41.6, z: .3, deg: -90 }, tree_sit: { x: 39.9, z: .2, deg: 90 },
    tea: { x: 48, z: -.2, deg: -90 }, tea_seat: { x: 46.8, z: .3, deg: 90 }, tea_tab: { x: 47.1, z: .2, y: 2 }, tea_jars: { x: 50.4, z: -.4 }, tea_back: { x: 47.4, z: -.7 }, tea_post: { x: 49, z: -.4, deg: -90 }, tea_pole: { x: 49.2, z: -.4 }, iou: { x: 49.4, z: -.6, y: 2.8 }, child: { x: 52.2, z: .1, deg: -90 }, gate: { x: 61 }, gate_sky: { x: 60, y: 6.2 }, guard: { x: 58.5, z: -.2, deg: 90 }, start: { x: 64, deg: -90 },
    boat: { x: 87.6, y: 1.75, deg: 90 }, boat_b: { x: 89.6, y: 1.7, deg: -90 }, boat_c: { x: 85.6, y: 1.95, deg: 90 }, night: { x: 109.5, z: .1, deg: 90 }, night_b: { x: 111.4, z: .1, deg: -90 }, fire: { x: 110.5, z: .35 }, night_c: { x: 116.5, z: -.1, deg: -90 }, night_w: { x: 105.4, z: .45, deg: -90 } },
  shots: { 'start wide': [62, 4.7, 9.2, .8], 'river wide': [88, 4.6, 9, .8], 'gate_sky wide': [60, 5.6, 7, .8], 'tree wide': [41, 4.6, 8.8, 1] },
  // 随条件变的景物
  props: [
    { id: 'boat_here', art: 'baidi/p_boat759', x: 8.4, z: -.95, dy: -.75, h: 2.7, era: 759, if: '!flag.c6_boarded', fade: 3 },
    { id: 'post7', art: 'baidi/p_post_old', at: 'post', h: 1.35, era: 759 }, { id: 'post2', art: 'baidi/p_post_new', at: 'post', h: 1.35, era: 725 },
    { id: 'hand2', art: 'baidi/p_hand', at: 'post', dy: .78, h: .2, z: 0, era: 725, if: 'flag.c6_free' }, { id: 'hand7', art: 'baidi/p_hand_gold', at: 'post', dy: .78, h: .2, z: 0, era: 759, if: 'flag.c6_free' }, { id: 'rice', art: 'baidi/p_rice', at: 'post', dx: .45, z: .3, h: .3, era: 759, if: 'flag.c6_god' },
    { id: 'sap_t', art: 'baidi/p_sapling', at: 'tree', h: .5, sway: 1.6, era: 725, if: T }, { id: 'sap_p', art: 'baidi/p_sapling', at: 'pier', h: .5, sway: 1.6, era: 725, if: TP }, { id: 'big', art: 'baidi/p_bigtree', x: 40.6, z: -.8, dy: -.25, h: 7.9, sway: .12, era: 759, if: T, fade: .5 }, { id: 'jarroot', art: 'baidi/p_jar', x: 41.9, z: -.3, h: .5, era: 759, if: `${T} && ${W('tree')}` }, { id: 'stump', art: 'baidi/p_stump', at: 'pier', z: -.4, h: .85, era: 759, if: TP, fade: .7 },
    { id: 'oar', art: 'item/oar_old', x: 10.3, z: -.2, h: 2.1, era: 759, if: `${TP} && !flag.c6_boarded` }, { id: 'oarb', art: 'item/oar_broken', x: 10.3, z: -.2, h: 1.7, era: 759, if: `flag.leave_tree!='pier' && !flag.c6_boarded` },
    { id: 'dirt_b', art: 'baidi/p_dirt', at: 'beach', z: .2, h: .28, era: 725, if: W('beach') }, { id: 'dirt_t', art: 'baidi/p_dirt', at: 'tree', dx: .9, z: .3, h: .28, era: 725, if: W('tree') }, { id: 'dirt_a', art: 'baidi/p_dirt', at: 'tea_back', z: -.3, h: .28, era: 725, if: W('tea') }, { id: 'pool', art: 'baidi/p_pool', at: 'beach', z: .2, h: .22, era: 759, if: W('beach') },
    { id: 'jars', art: 'baidi/p_jars', at: 'tea_jars', h: 1.1, era: 725 }, { id: 'iou', art: 'baidi/p_iou', at: 'iou', h: .42, era: 759, if: `${W('tea')} && !flag.c6_iou` }, { id: 'iouc', art: 'item/iou_clean', at: 'iou', h: .42, era: 759, if: 'flag.c6_iou' }, { id: 'pillar', art: 'baidi/p_child_saplings', x: 52.9, z: .3, h: .45, era: 725 },
    { id: 'paw2', art: 'baidi/p_paws', at: 'steps_wet', z: .4, h: .3, era: 725, if: 'flag.c6_paw' }, { id: 'paw7', art: 'baidi/p_paws', at: 'steps_wet', z: .4, h: .3, era: 759, if: 'flag.c6_paw' }, { id: 'fire', art: 'baidi/p_fire', at: 'fire', h: .75, sway: 1.2, era: 759 },
    { id: 'boat_r', art: 'run/boat_empty', x: 87.8, y: .75, z: -.05, h: 3.1, era: 759, order: 9.2 }, { id: 'boat_n', art: 'baidi/p_boat759', x: 117.2, z: -.95, dy: -.7, h: 2.4, era: 759 },
    // 前景：树枝、芦苇，镜头一动就先让开
    { id: 'f1', art: 'baidi/f_reeds', x: 1.2, z: 2.6, dy: -1.1, h: 2.3, sway: 1, blur: 1.2 }, { id: 'f2', art: 'baidi/f_branch', x: 25, z: 2.4, y: 4.9, h: 2.8, sway: .5, blur: 1.2 }, { id: 'f3', art: 'baidi/f_reeds', x: 34, z: 2.6, dy: -1.2, h: 2, sway: 1, blur: 1.2, flip: 1 }, { id: 'f4', art: 'baidi/f_branch', x: 68, z: 2.4, y: 5.1, h: 2.8, sway: .5, blur: 1.2, flip: 1 }],
  words: ['等', '归', '轻'].map((t) => ({ text: t, at: 'rock', dx: .15, z: -.5, dy: .75, h: .62, if: C(t) })),
  items: { phone: { art: 'item/phone', h: .2 }, coin: { art: 'item/coin', h: .14 }, ginger: { art: 'item/ginger', h: .16 }, draft: { art: 'item/draft', h: .34 }, stick: { art: 'item/stick', h: .5 }, tissue: { art: 'item/tissue', h: .22 }, oar_broken: { art: 'item/oar_broken', h: 1.7 }, oar_old: { art: 'item/oar_old', h: 2.1 }, palm_wet: { art: 'baidi/p_hand', h: .2 }, wjug: { art: 'baidi/p_jar', h: .5 }, iou_clean: { art: 'item/iou_clean', h: .4 }, boat_up: { art: 'run/boat_up', h: 3.4 } },
  cg: { c6_layers: { focus: [.5, .55], focusP: [.24, .5, .62] }, c6_pardon: { focus: [.55, .4] }, c6_tree: { focus: [.58, .4], focusP: [.57, .45] }, c6_song: { focus: [.5, .5], focusP: [.6, .5] }, c6_third: { focus: [.55, .45], focusP: [.28, .5, .72], how: 'pull' }, c6_fog: { focus: [.4, .4], focusP: [.47, .5, .75] }, c6_fogpass: { focus: [.6, .4], focusP: [.2, .5, .72] }, c6_wide: { focus: [.5, .55], how: 'pull' }, c6_palm: { focus: [.5, .5] } },
  // 声音：那时/此时随“揭”互淡；拉纤、行船各有一套分轨
  sound({ w, x, k, panel: p, fog, mode: M, quiet }) {
    if (M?.id === 'haul') return { amb: { haul: .8, river_near: .5, wind_gorge: .5 }, mus: ['nishui', { base: .9, drum: .55, rope: M.pull || 0, qin: M.day > 0 ? .75 : 0, xiao: M.day > 1 ? .7 : 0 }] };
    if (M?.id === 'drift') return { amb: { rapids_near: .25 + .55 * M.sp, river_mid: .5, gibbon: M.p > .25 && M.p < .8 ? .85 : 0, boat: .35 }, mus: ['shunshui', { qin: 1, zheng: 1, ruan: 1, pad: 1, drum: 1 - .85 * M.grip, lead: 1 - .8 * M.grip, solo: 1 }, true] };
    const then = w.era === 759 ? k : 1 - k, A = {};
    if (p === 'pier' || p === 'rock') Object.assign(A, { river_near: 1, river_mid: .6, birds: then > .5 ? 1 : .6, rapids_far: .5 }); else if (p === 'hill') Object.assign(A, { pines: .9, birds: .8, river_mid: .35 }); else if (p === 'gate') Object.assign(A, { wind_cloth: .8, wind_gorge: .8, river_mid: .3 }); else if (p === 'river') Object.assign(A, { boat: 1, oar: .8, river_mid: .7 }); else if (p === 'night') Object.assign(A, { night: 1, fire: Math.max(.15, 1 - Math.abs(x - 110.5) / 8), river_near: .6, boat: .2 });
    if (fog > .02) { for (const i in A) A[i] *= 1 - fog * .72; A.fog = fog; } const q = Math.min(1, Math.max(0, then));
    return { amb: A, mus: quiet ? null : ['qing', { base: 1, now: Math.cos(q * Math.PI / 2) * (1 - fog) * (p === 'night' ? .4 : 1), then: Math.sin(q * Math.PI / 2) * (1 - fog) }] };
  },
};
