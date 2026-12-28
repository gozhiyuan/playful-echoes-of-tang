// 场合 ch5：长安陷落的春天，断墙底下，杜甫剩的一点墨。结构同 c6
import { parse } from '../core.js';
import voice from './voice.js';
import gui from './gui.js'; import xi from './xi.js'; import xie from './xie.js';
import { REL } from './rel.js';
export const images = {
  chuncao: { name: '春草', mark: '草', seen: '从石板缝里长出来，高过人腰。', fx: { tone: 'green' } },
  hanya:   { name: '寒鸦', mark: '鸦', seen: '灯楼烧剩了架子，它们倒是都有座位。', fx: { birds: .8, tone: 'ink' } },
  jiashu:  { name: '家书', mark: '书', seen: '他翻了两遍，第二遍很慢。', fx: { lamp: .3, tone: 'dusk' } },
  fenghuo: { name: '烽火', mark: '烽', seen: '远远一点红，在城外的山上。', fx: { lamp: .4, tone: 'dusk' } },
  luohua:  { name: '墙花', mark: '花', seen: '断墙的缝里开了一枝，没有挑地方。', fx: { tone: 'dawn' } },
  mingce:  { name: '名册', mark: '名', seen: '四十七户，问着了二十三户。', fx: { tone: 'ink' } },
  chunxue: { name: '春雪', mark: '雪', seen: '三月，后半夜，没有声音。', fx: { mist: .3, tone: 'snow' } },
  zanzi:   { name: '簪子', mark: '簪', seen: '扶住了，松手，它又滑下来。', fx: { tone: 'dawn' } },
  dengjia: { name: '灯架', mark: '灯', seen: '外头是炭，里头还是黄的。', fx: { lamp: .7, tone: 'gold' } },
};
export const hearts = [
  { id: 'gui', name: '归', ask: '他把信翻了两遍，说没有。没有信，就是没有坏消息。', sub: '人在城里，心在路上。' },
  { id: 'xi', name: '惜', ask: '小豆的手，后半夜才有了一点热。', sub: '剩下的不多，都要拿好。' },
  { id: 'xie', name: '谢', ask: '有人藏信，有人记名字，有人在搜身的时候看了你一眼。', sub: '都没来得及说一声多谢。' },
];
const titles = { gui: ['城中', '系鞋', '无信'], xi: ['数山', '倒春寒', '剩'], xie: ['谢不知名人', '墙下', '半块饼'] };
const kernels = [[gui, 'gui'], [xi, 'xi'], [xie, 'xie']].flatMap(([t, h]) => parse(t, h));
const marks = Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id])));
const T = { chuncao: '草深', hanya: '鸦', jiashu: '一袋信', fenghuo: '远山有火', luohua: '断墙花', mingce: '四十七户', chunxue: '三月雪', zanzi: '拾簪', dengjia: '灯楼' };
export default {
  always: ['chuncao', 'dengjia', 'luohua'], // 见得太少时补上
  words: { images: ['这座城里，还剩下这些。', '圈三四样，写到墙上去。'], heart: ['哪一件，不写就没有人知道了？', '就写它。'], skip: '先空着', look: '换一个，抬头看看这座城。' },
   id: 'ch5', where: '长安，断墙下', when: '至德二载春', voice, poet: 'dufu', images, hearts, kernels, marks, rel: REL, pick: [3, 4],
  titles: (heart, used) => [...titles[heart], ...(used[0] ? [T[used[0]]] : [])], wordNote: {},
  env: (g) => { const f = g?.state?.flags; return { word: null, sole: !f || !!f.ningbi && f.c5_ningbi_way === 'sole', lantern: !f || f.c5_fire === 'lantern' }; },
  why: { sole: '藏在鞋底的那二十八个字', lantern: '灯楼上拆下来的木头' },
};
