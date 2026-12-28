// 场合 ch7：当涂，冬夜，他起一句，你接一句。意象是一路上攒下的。
import { parse } from '../core.js';
import voice from './voice.js';
import xi from './xi.js'; import yi from './yi.js'; import xie from './xie.js'; import yuan from './yuan.js'; import { REL } from './rel.js';
export const images = {
  gudeng:   { name: '孤灯', mark: '灯', seen: '她拿手拢了拢，火苗站直了。', fx: { lamp: .7 } },
  hujiu:    { name: '壶酒', mark: '壶', seen: '红绳打了死结，解开过三回。', fx: { lamp: .4 } },
  baifa:    { name: '白发', mark: '发', seen: '从前只有一根。如今黑的只剩几根。', fx: { tone: 'snow' } },
  qingzhou: { name: '轻舟', mark: '舟', seen: '三峡那条。他说吐归吐，还是快。', fx: { boat: 'light' } },
  wanshan:  { name: '万山', mark: '', seen: '全白了，分不出哪座是哪座。', fx: { mist: .4 } },
  laosong:  { name: '老松', mark: '松', seen: '雪压得它低头，底下埋着酒。', fx: { tone: 'green' } },
  guyan:    { name: '孤雁', mark: '雁', seen: '叫一声，停很久，再叫一声。', fx: { birds: 1 } },
  jiangyue: { name: '江月', mark: '月', seen: '一碰就碎，碎了又自己合上。', fx: { moon: .9, tone: 'night' } },
  diaohu:   { name: '雕胡饭', mark: '饭', seen: '黑的米，锅底有点糊。', fx: { lamp: .6, tone: 'gold' } },
  yinhe:    { name: '银河', mark: '河', seen: '庐山那夜，两个人躺着，谁也不肯先说。', fx: { tone: 'night' } },
};
export const hearts = [
  { id: 'xi', name: '留', ask: '小满说，天要黑了。他把被角往里掖了掖，给你腾出一块地方。', sub: '再坐一会儿。' },
  { id: 'yi', name: '疑', ask: '床前白了一片。你伸手去摸，又把手缩回来。', sub: '是雪，还是别的。' },
  { id: 'xie', name: '谢', ask: '有个老太太跪着递过来一盘饭。他推了三回，没问她叫什么。', sub: '来不及谢的人。', plain: '一路上有人递过水，有人让过座。都没留名。' },
  { id: 'yuan', name: '远', ask: '同一个月亮，你隔着双层玻璃看过它一眼，就去关窗了。', sub: '隔着一千多年。' },
];
const titles = { xi: ['雪夜小坐', '再坐一回', '不许天明'], yi: ['床前', '是雪是霜', '灯灭以后'], xie: ['谢五松山下人', '未留名', '一饭'], yuan: ['与后来人', '隔千年', '当涂雪夜寄远'] };
const kernels = [[xi, 'xi'], [yi, 'yi'], [xie, 'xie'], [yuan, 'yuan']].flatMap(([t, h]) => parse(t, h));
const marks = Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id])));
const T = { gudeng: '灯下', hujiu: '兑水酒', baifa: '落发', qingzhou: '系舟', wanshan: '雪后山', laosong: '老松', guyan: '听雁', jiangyue: '江月', diaohu: '野饭', yinhe: '忆银河' };
export default {
  always: ['gudeng', 'hujiu', 'wanshan'], // 见得太少时补上
  words: { images: ['一路攒下来的，都在这儿。', '圈三四样，接他的话。'], heart: ['天黑了。哪一件，还想再说说？', '他等着你。'], skip: '接不上', look: '换一个，看看灯，看看雪。', lead: ['他说，先写眼前。', '你接一句，顺着它再看一眼。', '他说，这回往别处去。', '最后一句归你。他等着。'] },
  id: 'ch7', where: '当涂，屋里一盏灯', when: '宝应元年冬', voice, poet: 'libai', images, hearts, kernels, marks, rel: REL, pick: [3, 4], titles: (h, used) => [...titles[h], ...(used[0] ? [T[used[0]]] : [])], wordNote: {}, env: (g) => { const f = g?.state?.flags; return { pine: !f || f.leave_ch1 === 'pine' }; }, why: { pine: '庐山你种的那棵' }, lian: [0, 2] }; // lian：联句，第一、三句是他的，你接第二、四句
