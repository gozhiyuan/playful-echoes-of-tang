// 场合 ch4：嵩山，灯油快没了，三个人睡着。评语由杜甫说
import { parse } from '../core.js';
import voice from './voice.js';
import xi from './xi.js'; import gui from './gui.js'; import yuan from './yuan.js';
export const images = {
  huanghe:   { name: '黄河', mark: '河', seen: '从天边直接掉下来，不带一点商量。', fx: { wave: .7 } },
  baifa:     { name: '白发', mark: '发', seen: '就一根。他叫我替他拔了。', fx: { tone: 'snow' } },
  luori:     { name: '落日', mark: '', seen: '掉到河里去了。河没有停。', fx: { tone: 'gold' } },
  qiufeng:   { name: '秋风', mark: '', seen: '草一层一层趴下，又一层一层起来。', fx: { tone: 'dusk' } },
  changjian: { name: '长剑', mark: '剑', seen: '钉在松树上，等人来取。四十七天了。', fx: { tone: 'ink' } },
  luoyu:     { name: '落羽', mark: '羽', seen: '他一转身就飘出两根。他说是鹤。', fx: { lamp: .3 } },
  chuanbei:  { name: '传杯', mark: '杯盏', seen: '绕着桌子走，走到后来，只剩两个人。', fx: { lamp: .8 } },
  zhangben:  { name: '账本', mark: '账', seen: '一栏是“散”，一栏是“还来”。', fx: { lamp: .5 } },
  candeng:   { name: '残灯', mark: '灯', seen: '睡着三个，醒着两个。', fx: { lamp: .5, tone: 'night' } },
};
export const hearts = [
  { id: 'xi', name: '惜', ask: '明天他们就分手了。他们说得很轻快。只有你知道。', sub: '你看了他们一晚上。' },
  { id: 'gui', name: '归', ask: '天亮以后，一个往西，一个往东。你站在当中，往哪儿走？', sub: '有人替你留着灯吗？' },
  { id: 'yuan', name: '远', ask: '你去看过了。一千多年以后，这张桌子没有了。', sub: '还剩下什么？' },
];
const titles = { xi: ['明日', '石门前夜', '席散'], gui: ['两条路', '夜归', '六个饼'], yuan: ['此桌', '后来', '与后来人'] };
const byImg = { huanghe: '听河', baifa: '一根白发', luori: '落日', qiufeng: '山中秋', changjian: '松上剑', luoyu: '拾羽', chuanbei: '传杯', zhangben: '记账', candeng: '残灯' };
const REL = {
  'baifa+huanghe': '一样长，一样短，走得一样快。', 'huanghe+luori': '河把太阳带走了，没有还。', 'huanghe+qiufeng': '都是往东走的。', 'changjian+huanghe': '剑身上照着一条河。', 'huanghe+luoyu': '最重的和最轻的，都留不住。', 'chuanbei+huanghe': '杯子小，河大。都是流过去的。', 'huanghe+zhangben': '这一样，我没法记账。', 'candeng+huanghe': '灯看得见，河听得见。',
  'baifa+luori': '都是早上还没有的。', 'baifa+qiufeng': '一阵风，掀出一根来。', 'baifa+changjian': '剑还没有用，头发先白了。', 'baifa+luoyu': '两根白的。一根是假的。', 'baifa+chuanbei': '喝的时候没有看见，放下杯子就看见了。', 'baifa+zhangben': '这一笔，记在“散”里。', 'baifa+candeng': '灯底下看，更白。',
  'luori+qiufeng': '一个收光，一个收叶子。', 'changjian+luori': '剑上红了一下，又暗了。', 'luori+luoyu': '都是往下落的，一个响，一个不响。', 'chuanbei+luori': '一个传完了，一个落完了。', 'luori+zhangben': '一天一笔，太阳也算一笔。', 'candeng+luori': '前一个走了，后一个才点上。',
  'changjian+qiufeng': '剑穗在风里转，剑不动。', 'luoyu+qiufeng': '风一来，衣裳就轻一点。', 'chuanbei+qiufeng': '里头热，外头凉。门没有关。', 'qiufeng+zhangben': '昨日风大，吹走我三张纸。', 'candeng+qiufeng': '风一大，灯就矮下去。',
  'changjian+luoyu': '一个钉着，一个飘着，是同一个人的。', 'changjian+chuanbei': '都是他拿起来，又放下的。', 'changjian+zhangben': '四十七天，我一天一天记的。', 'candeng+changjian': '一点亮，隔着窗，照不到松树那边。',
  'chuanbei+luoyu': '拿羽换的酒，拿酒传的杯。', 'luoyu+zhangben': '“羽一根，白。”我都记着。', 'candeng+luoyu': '羽毛离灯远些。会着。',
  'chuanbei+zhangben': '传了多少圈，我数到三十一，睡着了。', 'candeng+chuanbei': '杯子空了，灯也快空了。', 'candeng+zhangben': '就着这一点亮，记这一点事。',
};
export default {
  always: ['candeng', 'zhangben', 'chuanbei'], // 见得太少时补上
  words: { images: ['一天一夜，你看见了这些。', '圈三四样，趁灯还亮着。'], heart: ['油不多了。哪一件，你想说？', '他们睡着了，说吧。'], skip: '今晚不写', look: '换一个，看看桌上那点亮。' },
   id: 'ch4', where: '嵩山颍阳山居', when: '天宝四载秋', voice, poet: 'dufu', images, hearts, rel: REL, pick: [3, 4],
  kernels: [[xi, 'xi'], [gui, 'gui'], [yuan, 'yuan']].flatMap(([t, h]) => parse(t, h)),
  marks: Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id]))),
  titles: (heart, used) => [...titles[heart], ...(used[0] ? [byImg[used[0]]] : [])],
  wordNote: {}, 
  env: (g) => { const f = g?.state?.flags; return { word: null, cover: !f || !!f.c4_cover, pulled: !f || f.c4_hair === 'pulled', fixed: !f || f.leave_corner === 'fix', hid: !f || f.truth === 'half' || f.truth === 'hidden' }; },
  why: { cover: '你给他盖过一回', pulled: '你替他拔的那根', fixed: '你垫的那七块石头', hid: '你没告诉他的' },
};
