// 场合 ch2：长安上元夜，李白的院子。结构同 c6
import { parse } from '../core.js';
import voice from './voice.js';
import yi from './yi.js'; import yuan from './yuan.js'; import xi from './xi.js';
import { REL } from './rel.js';
export const images = {
  denghuo:  { name: '灯火', mark: '灯', seen: '五万盏。有一盏戳了个洞。', fx: { lamp: 1, tone: 'gold' } },
  mingyue:  { name: '明月', mark: '月', seen: '满街的人看灯，它也不生气。', fx: { moon: .9, tone: 'night' } },
  yingzi:   { name: '影子', mark: '影', seen: '低头看自己的手，是黑的。', fx: { moon: .6, tone: 'night' } },
  huxuan:   { name: '胡旋', mark: '旋', seen: '晕，可是不能叫人看出来。', fx: { speed: 1.2, tone: 'gold' } },
  jingui:   { name: '金龟', mark: '龟', seen: '背上有一个牙印。', fx: { lamp: .7, tone: 'gold' } },
  jiubang:  { name: '旧榜', mark: '榜', seen: '没中的人，一个也没糊。', fx: { tone: 'ink' } },
  qiangqin: { name: '半支琴', mark: '琴', seen: '弹到一半，停了，手还悬着。', fx: { mist: .3, tone: 'night' } },
  mudan:    { name: '牡丹', mark: '', seen: '早开了两个月，花瓣边是焦的。', fx: { lamp: .5, tone: 'dusk' } },
  gusheng:  { name: '鼓声', mark: '鼓', seen: '没有人敲，它自己在抖。', fx: { speed: .6, tone: 'dawn' } },
};
export const hearts = [
  { id: 'yi', name: '疑', ask: '灯火底下还有一层，草长到腰。你看过一眼，没有告诉他。', sub: '越热闹，越不敢信。' },
  { id: 'yuan', name: '远', ask: '他说十八年，你说昨天。两个人都没有说错。', sub: '坐在对面，隔得很远。' },
  { id: 'xi', name: '惜', ask: '卖不完的灯，她全点着了，提在手里等天亮。', sub: '再亮一会儿就好。' },
];
const titles = { yi: ['灯下有疑', '掀开一角', '醒后数人'], yuan: ['十八年', '隔日', '答太白问年'], xi: ['留灯', '上元将晓', '小儿问来年'] };
const kernels = [[yi, 'yi'], [yuan, 'yuan'], [xi, 'xi']].flatMap(([t, h]) => parse(t, h));
const marks = Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id])));
const T = { denghuo: '五万灯', mingyue: '月下', yingzi: '影子作', huxuan: '看胡旋', jingui: '金龟酒', jiubang: '看旧榜', qiangqin: '隔墙听琴', mudan: '早牡丹', gusheng: '街鼓' };
export default {
  always: ['mingyue', 'denghuo', 'yingzi'], // 见得太少时补上
  words: { images: ['满街走了一夜，你看见了这些。', '圈三四样，写进今晚这一首。'], heart: ['热闹里头，哪一件还在心里？', '就从那儿写。'], skip: '今晚不写', look: '换一个，抬头看看月亮。' },
   id: 'ch2', where: '长安，李白院中', when: '天宝二年上元夜', voice, poet: 'libai', images, hearts, kernels, marks, rel: REL, pick: [3, 4],
  titles: (heart, used) => [...titles[heart], ...(used[0] ? [T[used[0]]] : [])], wordNote: {},
  env: (g) => { const f = g?.state?.flags; return { word: null, hung: !f || !!f.c2_hung, buried: !f || !!f.buried_lamp }; },
  why: { hung: '你挂上去的那盏', buried: '你埋下的那盏' },
};
