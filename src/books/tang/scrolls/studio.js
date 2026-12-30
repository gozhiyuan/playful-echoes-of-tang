// 修复室：长案与窗 · 书架与门。左边两幅是雪夜（序章），右边两幅是同一间屋子的早上（尾声）。没有“揭”。
const D = 60, two = (o) => Object.fromEntries(Object.entries(o).flatMap(([k, v]) => [[k, v], ['m_' + k, { ...v, x: v.x + D }]]));
const T = [['desk', [0, 18]], ['shelf', [18, 36]]], P = (n, x, k, d) => ({ id: d ? 'm_' + n : n, x: x.map((v) => v + d), art: { 2026: `studio/${n}_${k}` }, ground: [[0, .95], [18, .95]], band: [-.5, .7], step: 'step_wood' });
export default {
  id: 'studio', eras: [2026], eraNames: { 2026: '二〇二六 · 西安' }, H: 9.6,
  times: { night: { 2026: { tint: '#eee4da', sat: .92, ex: .94 } }, dawn: { 2026: { tint: '#fbf1e4', sat: .96, ex: 1 } }, day: { 2026: { tint: '#fffaf0', sat: 1, ex: 1.03 } } },
  amb: [],
  panels: [...T.map(([n, x]) => P(n, x, 'night', 0)), ...T.map(([n, x]) => P(n, x, 'dawn', D))],
  points: two({
    start: { x: 7.4, deg: 90 }, window: { x: 3.4, z: -.2 }, lamp: { x: 7.2, z: -.2 }, desk: { x: 9.4, z: -.1 }, desk_me: { x: 8.4, z: .25, deg: 90 }, desk_b: { x: 10.8, z: .1, deg: -90 }, phone: { x: 12, z: -.1 }, book: { x: 14.2, z: -.1 }, cat: { x: 10.2, z: -.1, y: 2.05, deg: -90 }, inkdrop: { x: 10.4, z: -.1, y: 2.05 },
    shelf: { x: 23.4, z: -.2 }, shelf_me: { x: 23, z: .2, deg: 90 }, door: { x: 31.6, z: -.2 }, door_in: { x: 30.6, z: .1, deg: -90 }, chair: { x: 7.9, z: -.2 }, pot: { x: 18.8, z: -.2 }, pot_me: { x: 18, z: .2, deg: 90 }, desk_on: { x: 9.2, z: -.2, y: 1.06 }, phone_on: { x: 12, z: -.2, y: 1.06 }, book_on: { x: 14.2, z: -.2, y: 1.06 }, lamp_on: { x: 7.2, z: -.2, y: 1.4 }, pot_on: { x: 18.8, z: -.2, y: 1.2 }, kshu: { x: 15.4, z: -.2, y: 1.06 }, kjuan: { x: 15.9, z: -.2, y: 1.06 }, kxin: { x: 16.4, z: -.2, y: 1.06 } }),
  shots: { 'desk wide': [9, 4.4, 8.6, .9], 'window wide': [5, 4.4, 8.4, .9], 'shelf wide': [24, 4.4, 8.6, .9], 'm_desk wide': [D + 9, 4.4, 8.6, .9], 'm_window wide': [D + 5, 4.4, 8.4, .9], 'm_shelf wide': [D + 24, 4.4, 8.6, .9], 'm_door wide': [D + 30, 4.4, 8.6, .9] },
  props: [
    { id: 'lamp0', art: 'studio/p_lamp', at: 'lamp', dy: 1.05, z: -.3, h: .8, era: 2026 }, { id: 'lamp1', art: 'studio/p_lamp', at: 'm_lamp', dy: 1.05, z: -.3, h: .8, era: 2026 },
    { id: 'blank', art: 'studio/p_blank', at: 'desk', dy: 1.06, z: -.28, h: .3, era: 2026 }, { id: 'full', art: 'studio/p_full', at: 'm_desk', dy: 1.06, z: -.28, h: .3, era: 2026, if: '!flag.c8_dream' }, { id: 'half', art: 'studio/p_blank', at: 'm_desk', dy: 1.06, z: -.28, h: .3, era: 2026, if: 'flag.c8_dream' },
    { id: 'book0', art: 'studio/p_book', at: 'book', dy: 1.06, z: -.28, h: .2, era: 2026 }, { id: 'book1', art: 'studio/p_book', at: 'm_book', dy: 1.06, z: -.28, h: .2, era: 2026 },
    { id: 'keeps', art: 'studio/p_keeps', at: 'm_book', dx: 1.7, dy: 1.06, z: -.28, h: .45, era: 2026, if: 'flag.c8_keeps_on', fade: 1 },
    { id: 'note', art: 'studio/p_note', at: 'm_chair', dy: 1.1, z: 0, h: .22, era: 2026, if: 'flag.c8_noted' }, { id: 'cups', art: 'studio/p_cups', at: 'm_phone', dy: 1.06, z: -.28, h: .22, era: 2026, if: 'flag.c8_cups', fade: 1 },
    { id: 'chip', art: 'item/cup', at: 'm_lamp', dx: .8, dy: 1.06, z: -.28, h: .16, era: 2026, if: "flag.leave_cup7=='take' && !flag.c8_dream && flag.final!='stay'" }],
  items: { phone: { art: 'item/phone', h: .2 }, book: { art: 'studio/p_book', h: .26 }, cup: { art: 'item/cup', h: .16 }, mug: { art: 'studio/p_mug', h: .2 } },
  cg: { c0_lift: { focus: [.5, .55], how: 'push' }, c8_hu: { focus: [.51, .5], how: 'push' }, c0_cat: { focus: [.5, .55], focusP: [.46, .5, .66], how: 'push' }, c8_full: { focus: [.5, .5], how: 'pan' }, c8_moon: { focus: [.6, .4], focusP: [.4, .5], how: 'pull' } },
};
