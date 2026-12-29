// 场合 ch1：庐山瀑布底下，银河落下来之前。白天写（ch1_verse_day），没写的夜里在石台上再写（ch1_verse），字面上两处都要说得通。玩家第一次作诗：意象少、心意三样、随便怎么圈都走得通
import { parse } from '../core.js';
import voice from './voice.js';
import yi from './yi.js'; import xie from './xie.js'; import yuan from './yuan.js';
export const images = {
  gusong:   { name: '古松', mark: '', seen: '根从石头里爬出来，伸到涧上，等着给人当桥。', fx: { tone: 'green' } },
  xiancha:  { name: '咸茶', mark: '茶', seen: '有葱。咽下去，山就绿了。', fx: { lamp: .3, tone: 'green' } },
  hujiu:    { name: '壶酒', mark: '壶酒', seen: '阿婆说，再不给钱，上来拿他的剑。', fx: { lamp: .3 } },
  ziyan:    { name: '紫烟', mark: '烟', seen: '看久了，边上才透出一点紫。', fx: { mist: .4, tone: 'gold' } },
  feiliu:   { name: '飞流', mark: '', seen: '头朝下，不打算回头的那种掉法。', fx: { speed: 1.4, wave: .5 } },
  shixie:   { name: '湿鞋', mark: '鞋', seen: '底子透光。他从蜀中走来，穿的就是这双。', fx: { wave: .2 } },
  toushang: { name: '头上雪', mark: '雪', seen: '才入秋。他尝了一口，说是真的。', fx: { tone: 'snow' } },
  bingpu:   { name: '冰瀑', mark: '', seen: '张着嘴，一点声音也没有。', fx: { tone: 'snow', speed: .1 } },
};
export const hearts = [
  { id: 'yi', name: '疑', ask: '他问那是什么，问了三天。你看了一天，也没看准。', sub: '说不准，也是一句实话。' },
  { id: 'xie', name: '谢', ask: '一碗茶，一座刚长出来的桥。你都没来得及问人家姓什么。', sub: '不知道该谢谁。' },
  { id: 'yuan', name: '远', ask: '同一块石头底下，有个人头发全白了，还站在这儿。', sub: '那么远的事，你已经看见了。' },
];
const titles = { yi: ['问瀑布', '说不准', '石上久坐'], xie: ['谢山中人', '过独木桥', '没问姓名'], yuan: ['下山以前', '与石头别', '一百年后'] };
const byImg = { gusong: '歪松', xiancha: '咸茶', hujiu: '赊酒', ziyan: '看烟', feiliu: '看水', shixie: '捞鞋', toushang: '头上有雪', bingpu: '水不响' };
const REL = {
  'gusong+xiancha': '一个给你路，一个给你山。', 'gusong+hujiu': '树是歪的，喝酒的人也是。', 'gusong+ziyan': '一个往旁边让，一个往上头去。', 'feiliu+gusong': '水直，树歪，山才站得稳。', 'gusong+shixie': '一个哪儿也不去，一个磨穿了底。', 'gusong+toushang': '树等得起雪，人等不等得起，没说。', 'bingpu+gusong': '两样都站住了，一个站了几百年，一个站了一夜。',
  'hujiu+xiancha': '一碗不要钱，一壶还欠着。', 'xiancha+ziyan': '热气往上走，烟也往上走。', 'feiliu+xiancha': '大的在天上倒，小的在碗里晃。', 'shixie+xiancha': '一个暖肚子，一个凉脚。', 'toushang+xiancha': '热茶，冷雪，都是刚才的事。', 'bingpu+xiancha': '一个滚烫，一个冻住。中间隔着很多年。',
  'hujiu+ziyan': '眼睛花了，分不清是酒还是烟。', 'feiliu+hujiu': '水不要钱，酒要。', 'hujiu+shixie': '一手酒，一只鞋，都是他腾不出来的。', 'hujiu+toushang': '喝到头发白，是句吉利话。', 'bingpu+hujiu': '水冻了，酒没冻。够喝。',
  'feiliu+ziyan': '一个往上，一个往下。他也是这么写的。', 'shixie+ziyan': '一个飘着，一个踩着。', 'toushang+ziyan': '紫的淡，白的更淡。', 'bingpu+ziyan': '烟还在动，水不动了。',
  'feiliu+shixie': '水太急，鞋是它的第一件行李。', 'feiliu+toushang': '一个砸下来，一个落下来，轻重都有了。', 'bingpu+feiliu': '同一挂水，一首里装了两个冬天和一个秋天。', 'shixie+toushang': '脚上湿，头上白，中间那个人还站着。', 'bingpu+shixie': '走路的停了，流水的也停了。', 'bingpu+toushang': '都是冬天。你从哪儿带回来的，没写。',
};
export default {
  always: ['feiliu', 'gusong', 'ziyan'], // 见得太少时补上
  words: { images: ['这一天，你看见了这些。', '圈三四样，往外扔就是。'], heart: ['哪一件，你还没跟人说过？', '山听见了，不往外说。'], skip: '先不写', look: '换一个，抬头看看那挂水。' },
   id: 'ch1', where: '庐山瀑布下', when: '开元十三年秋', voice, poet: 'libai', images, hearts, rel: REL, pick: [3, 4],
  kernels: [[yi, 'yi'], [xie, 'xie'], [yuan, 'yuan']].flatMap(([t, h]) => parse(t, h)),
  marks: Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id]))),
  titles: (heart, used) => [...titles[heart], ...(used[0] ? [byImg[used[0]]] : [])],
  wordNote: {},
  /** 你做过的事，写得出别人写不出的句子（句子后头标 ?pine 之类） */
  env: (g) => { const f = g?.state?.flags, l = f?.leave_ch1; return { word: null, day: !!f && !f.c1_dusk, pine: !f || l === 'pine', shoe: !f || l === 'shoe', cup: !f || l === 'cup' }; },
  why: { pine: '你种的那棵', shoe: '挂在矮枝上那只', cup: '塞进石缝那只' },
};
