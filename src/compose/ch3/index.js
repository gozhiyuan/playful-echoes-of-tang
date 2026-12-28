// 场合 ch3：辋川，竹里馆，灯底下。评语由王维说
import { parse } from '../core.js';
import voice from './voice.js';
import xi from './xi.js'; import yuan from './yuan.js'; import yi from './yi.js';
export const images = {
  fanjing:  { name: '返景', mark: '', seen: '从山缺口折回来，贴着地走，走到脚边。', fx: { tone: 'gold' } },
  renyu:    { name: '人语', mark: '', seen: '山把吵架声还了回来，丢了几个字。', fx: { mist: .3 } },
  zhuying:  { name: '竹影', mark: '竹', seen: '一竿一竿绿起来，绿到他袖子边上。', fx: { tone: 'green' } },
  kongshan: { name: '空山', mark: '', seen: '站久了，它一层一层长出来。', fx: { mist: .6 } },
  qingtai:  { name: '青苔', mark: '苔', seen: '厚的地方，能没过指甲。', fx: { tone: 'green' } },
  qingquan: { name: '清泉', mark: '泉', seen: '四十一片叶子，有一片走了右边。', fx: { wave: .3 } },
  qinsheng: { name: '琴声', mark: '琴', seen: '一声，停很久，又一声。', fx: { moon: .5 } },
  luji:     { name: '鹿迹', mark: '鹿', seen: '两瓣两瓣的，在这儿站了很久。', fx: { tone: 'green' } },
  songzi:   { name: '松子', mark: '松', seen: '三颗，搁在手心里，还是温的。', fx: { tone: 'green' } },
};
export const hearts = [
  { id: 'xi', name: '惜', ask: '光在青苔上停了一小会儿。你想叫它再停一停，没有出声。', sub: '等了一下午，只来这么一点。' },
  { id: 'yuan', name: '远', ask: '他把灯往你这边推了一寸，自己去看窗外了。天亮你就得走。', sub: '他没有问你几时再来。' },
  { id: 'yi', name: '疑', ask: '山是空的。可你坐在里头，听见了那么多东西。', sub: '到底有人，还是没有人？' },
];
const titles = { xi: ['坐', '返景', '一小会儿'], yuan: ['留别辋川', '第二杯', '灯下'], yi: ['问空山', '有人', '听'] };
const byImg = { fanjing: '返景', renyu: '隔溪', zhuying: '竹里', kongshan: '山中', qingtai: '苔', qingquan: '看叶', qinsheng: '夜琴', luji: '鹿迹', songzi: '松下' };
const REL = {
  'fanjing+qingtai': '一个走了很远，一个哪儿也不去。碰上了。', 'fanjing+kongshan': '光一来，山才有了前后。', 'fanjing+zhuying': '光走一步，影子走一步。', 'fanjing+renyu': '一个看得见，一个听得见，都抓不住。', 'fanjing+qingquan': '都是走了又回头的。', 'fanjing+qinsheng': '光收了，声音才出来。', 'fanjing+luji': '两样都是走过去的，都留了一点印子。', 'fanjing+songzi': '一个斜着来，一个直着下。',
  'kongshan+renyu': '有人说话，山才显得空。', 'renyu+zhuying': '声音过来了，影子没有动。', 'qingtai+renyu': '一个吵，一个不理它。', 'qingquan+renyu': '水也在说话，说得比人久。', 'qinsheng+renyu': '都有声音。留神别叫一个盖住另一个。', 'luji+renyu': '人在喊，鹿在听。', 'renyu+songzi': '喊了一天，松子只响一下，倒记住了。',
  'kongshan+zhuying': '一个大，一个近，中间空出一块地方给人坐。', 'qingtai+zhuying': '两样都是绿的，一高一低。', 'qingquan+zhuying': '影子落在水里，水走了，影子没走。', 'qinsheng+zhuying': '弹给竹子听的。它们不出声。', 'luji+zhuying': '都是一晃就没了的。', 'songzi+zhuying': '竹子不落东西，松树替它落。',
  'kongshan+qingtai': '最大的和最小的。中间的都省了。', 'kongshan+qingquan': '山不动，水动，山更不动了。', 'kongshan+qinsheng': '一声就够，再多，山就不空了。', 'kongshan+luji': '山里有谁住过，看地上。', 'kongshan+songzi': '那么大的山，掉一颗松子也听得见。',
  'qingquan+qingtai': '水养着苔，谁也没提。', 'qingtai+qinsheng': '一个软，一个颤，都很轻。', 'luji+qingtai': '踩过去的，和长回来的。', 'qingtai+songzi': '落在软的地方，就没有声音。', 'qingquan+qinsheng': '水是不停的琴，琴是停了的水。', 'luji+qingquan': '它在这里喝过水，水不记得了。', 'qingquan+songzi': '一个顺着走，一个落下来就不走了。',
  'luji+qinsheng': '琴一响，它就走了。', 'qinsheng+songzi': '一个是弹的，一个是掉的，响得一样短。', 'luji+songzi': '地上的两样小东西，要低头才看得见。',
};
export default {
  always: ['kongshan', 'zhuying', 'qingtai'], // 见得太少时补上
  words: { images: ['在山里，你看见了这些。', '圈三四样。不用多。'], heart: ['坐了这么久，哪一件还在？', '写它就好。'], skip: '不写了', look: '换一个，听听外头。' },
   id: 'ch3', where: '辋川竹里馆', when: '天宝三载秋', voice, poet: 'wangwei', images, hearts, rel: REL, pick: [3, 4],
  kernels: [[xi, 'xi'], [yuan, 'yuan'], [yi, 'yi']].flatMap(([t, h]) => parse(t, h)),
  marks: Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id]))),
  titles: (heart, used) => [...titles[heart], ...(used[0] ? [byImg[used[0]]] : [])],
  wordNote: {}, env: () => ({ word: null }),
};
