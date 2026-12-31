// 外传 · 江雪（柳宗元）。雪、狗、母亲的船都有出处；阿婆、姜汤、同船的人，是本作的演绎。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
import { addPoints, onFlags, birds, sounds } from '../_kit.js';
import { boat, trail, on, BOAT, SIT } from './set.js';
const M = { liu: 'liuzongyuan_suoli', granny: 'granny' };
function setup(w, game) {
  const S = boat(w), T = trail(w, game), a = on(1), b = on(-1), pine = [-2.1, -27.6];
  addPoints(w, {
    x_jx_look: [6.4, 24.4, 200], x_jx_look2: [4, -20, 0], x_jx_path: [7, 14, 20], x_jx_stove: [-3.2, 19.7, 200], x_jx_door: [-1.3, 19.9, 180], x_jx_granny: [-.6, 20.4, 60],
    x_jx_shore: [4.7, -35.2, 170], x_jx_boat: [BOAT.x, BOAT.z, 180, .02], x_jx_far: [BOAT.x, BOAT.z, 150, .02], x_jx_high: [BOAT.x, BOAT.z, 180, .02], x_jx_boat_me: [b[0], b[1], 150, SIT], x_jx_liu: [a[0], a[1], 200, SIT],
    x_jx_wat: [BOAT.x - .4, BOAT.z - 2.2, 180, .02], x_jx_north: [BOAT.x + 9, BOAT.z - 22, 180, 1], x_crowpine: [...pine, 160, w.heightAt(...pine) + 2.5],
  });
  // 自动机位会被屋墙、松枝挡住的几处，定死
  Object.assign(w.shots ||= {}, { 'x_jx_door wide': [[-1.4, 4.4, 27.2], [-1.3, 3.1, 20], 48], 'x_jx_door near': [[1.3, 3.9, 24.2], [-1.3, 3.2, 19.9], 40], 'x_crowpine near': [[1.8, 7, -31.2], [-2.5, 6.55, -26.8], 30], 'x_jx_far back': [[BOAT.x + .3, 2.5, BOAT.z + 4.6], [BOAT.x - .4, .9, BOAT.z - 1.5], 46] });
  const c = birds(w, [[pine[0] - .49, w.heightAt(...pine) + 4.45, pine[1] + .82]], { size: 2.4, color: '#26242b' });
  const au = sounds(game); (w.api ||= {}).jxDogs = () => au.dogs(); w.api.jxRock = () => { S.rock = 1; game.audio.hush(9, .28); /* 雪落进江里没有声音：风和水先压下去 */ };
  onFlags(w, game, (f) => { if (f.jx_morning) T.all(); else if (f.jx_here && !f.jx_bury) T.all(); else if (f.jx_prints && !f.jx_bury) T.show(); if (f.jx_bury && !f.jx_morning) T.bury(); if (f.jx_crowfly) c.fly(); });
}
addArt({
  x_guzhou(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#eceae4', .5, 2); b.soft(b.blob(150, 70, 190, 40, .4), '#8fa0b2', .25, 30); g.strokeStyle = 'rgba(38,34,32,.9)'; g.lineWidth = 3.4; g.lineCap = 'round'; g.beginPath(); g.moveTo(118, 262); g.quadraticCurveTo(152, 276, 192, 260); g.stroke(); b.figure(158, 264, .8, { robe: '#6d675c' }); g.lineWidth = 1; g.beginPath(); g.moveTo(154, 244); g.quadraticCurveTo(120, 232, 104, 262); g.stroke(); b.waterline(292, 96, 210, '#7f909f', .3, 2, 1); },
});
export default {
  id: 'jiangxue', title: '江雪', poet: '柳宗元', year: '元和二年（807）冬', place: 'yongzhou', unlock: 'reach.ch4', lead: { ch: 'ch3', hear: '王维的经案上，半幅雪江。船上没有人。', miss: '那间小屋你没进去。桌上有半幅画。' }, card: 'x_guzhou',
  blurb: '永州下雪了。人不敢出门，狗在骂天，江上有一个人。', models: M,
  def: {
    id: 'jiangxue', no: '外传', look: 'v2', title: '江雪', sub: '元和二年 · 冬 · 永州', scene: 'caishi', variant: null, spawn: 'start', time: 'day', weather: 'snow', music: 'none', story, start: 'jx_start', setup, models: Object.values(M), cat: true,
    actors: [
      { id: 'granny', name: '阿婆', model: M.granny, at: 'x_jx_granny', if: '!flag.jx_morning', talk: 'jx_granny' },
      { id: 'liu', name: '柳宗元', model: M.liu, at: 'x_jx_door', if: 'flag.jx_morning' },
      { id: 'liu', name: '柳宗元', model: M.liu, at: 'x_jx_liu', pose: 'sit', if: 'flag.jx_drink', talk: 'jx_liu' },
      { id: 'liu', name: '柳宗元', model: M.liu, at: 'x_jx_liu', pose: 'fish', if: '', talk: 'jx_liu' },
    ],
    hotspots: [
      { id: 'dogs', at: 'x_jx_path', r: 3, label: '听', node: 'jx_dogs', if: '!flag.jx_dogs && !flag.jx_end' },
      { id: 'shore', at: 'x_jx_shore', r: 3, label: '船', node: 'jx_shore', if: 'flag.jx_soup && !flag.jx_here' },
    ],
    gazes: [],
    goals: [{ if: '!flag.jx_soup', text: '有一家的门开着。去问问人都哪儿去了', at: 'x_jx_granny', actor: 'granny' }, { if: '', text: '把姜汤送到江边', at: 'x_jx_shore' }],
    sides: [{ id: 'jx_dogs', title: '狗在骂什么', if: '', done: 'flag.jx_dogs', text: '满城的狗都在叫。站到路上听听', at: 'x_jx_path' }],
  },
  props: { smallfish: (T, N) => N.mesh([N.ball(.03, { color: '#8a97a0', scale: [.45, .8, 1.9] }, 2), N.ball(.014, { color: '#5c6a74', scale: [.3, 1.6, .8], pos: [0, 0, -.06] }, 1)]) },
  modes: { x_warm: () => import('./warm.js'), x_still: () => import('./still.js') },
  trials: {
    x_warm: { title: '一碗姜汤', place: 'yongzhou', scene: 'caishi', variant: null, at: 'hut', time: 'day', weather: 'snow', desc: '从屋门口端到江边。跑会洒，慢会凉，起风就站住。', stars: ['送到了', '还热着', '还烫手'], unit: '分', unlock: 'flag.x_jiangxue_done' },
    x_still: { title: '不动', place: 'yongzhou', scene: 'caishi', variant: null, at: 'river_edge', time: 'day', weather: 'snow', desc: '替他拿着钓竿。雪片子不是鱼。', stars: ['坐到最后', '空提不过两次', '一次都没提错'], unit: '分', unlock: 'flag.x_jiangxue_done' },
  },
  cast: {
    liu: { name: '柳宗元', model: M.liu, portrait: M.liu, alive: '773—819', side: 'jiangxue', bio: '字子厚，河东人。二十一岁中进士，三十三岁参与革新，半年后失败，贬永州司马，一住十年。山水游记、寓言和许多好诗，都是在那里写的。没有事做，所以事事都看得很清楚。' },
  },
  codex: {
    x_jx_dogs: { title: '粤犬吠雪', type: '史', text: '柳宗元在信里讲过：他来南方的第二年冬天，“幸大雪逾岭，被南越中数州，数州之犬，皆苍黄吠噬狂走者累日，至无雪乃已”。狗没见过雪，叫了好几天。他讲这个，是说世人见了少见的事，也是这样叫的。', src: '柳宗元《答韦中立论师道书》' },
    x_jx_sima: { title: '永州司马', type: '史', text: '永贞元年（805），王叔文等人推行的新政只维持了半年。参与的八个人都被贬到边远州做司马，史称“八司马”。柳宗元的头衔是“永州司马员外置同正员”，编制以外，没有公事，也没有官舍，起初借住在龙兴寺。次年朝廷又下诏：这八人遇到大赦，也不在内迁之列。', src: '《旧唐书·宪宗纪》《柳宗元传》；柳宗元《永州龙兴寺西轩记》' },
    x_jx_mother: { title: '母亲的船', type: '史', text: '柳宗元的母亲卢氏随儿子南迁，元和元年（806）五月在永州佛寺去世，六十八岁。次年灵柩归葬长安万年县，柳宗元是罪人，不能离开贬所送葬。他自己写的墓志里说：灵车远去，而身独止。江上送船的情形，是本作的想象。', src: '柳宗元《先太夫人河东县太君归祔志》' },
    x_jx_touch: { title: '千万孤独', type: '疑', text: '《江雪》四句的头一个字连起来，正是“千万孤独”。是有意藏头还是巧合，没有任何唐代材料提到过，这是后人读出来的。可以喜欢，但不能当作他的本意来引用。', src: '后世读法，无早期文献依据' },
    x_jx_year: { title: '哪一场雪', type: '疑', text: '《江雪》没有注明写作时间，一般认为作于贬居永州的十年间（805—815）。元和二年冬那场大雪有他自己的信为证，所以常有人把诗系在这一年，但这只是推测。本作取这一说。', src: '柳宗元《答韦中立论师道书》；今人编年' },
    x_jx_yan: { title: '船上的第二个人', type: '演', text: '阿婆、姜汤、替他拿竿的人、岸上的脚印，都是本作虚构。诗里没有第二个人。有没有人陪他坐过，史书没说。不说，是本作唯一的依据。', src: '本作虚构' },
  },
  poems: { x_jiangxue: { title: '江雪', author: '柳宗元', year: '贬永州时期（805—815）', en_title: 'River Snow', side: 'jiangxue', lines: ['千山鸟飞绝', '万径人踪灭', '孤舟蓑笠翁', '独钓寒江雪'], en: ['A thousand hills: no bird in flight.', 'Ten thousand paths: no trace of man.', 'One boat, one old man in straw cape and hat,', 'fishing alone the cold river’s snow.'], fact: '作年无明文。“翁”是诗里的说法，他当时三十多岁。', lie: '“人踪灭”的前一刻，岸上有一行脚印。他看见了。' } },
  cards: {
    x_jiangtang: { name: '姜汤', cat: 'ren', mood: 'qing', ch: 'x', side: 'jiangxue', desc: '跑就洒，慢就凉。一碗东西里有这么多讲究。' },
    x_guzhou: { name: '孤舟', cat: 'shui', mood: 'jing', ch: 'x', side: 'jiangxue', desc: '看久了，才看出上面有一个人。再看久些，是两个。' },
    x_jiaoyin: { name: '雪上脚印', cat: 'ren', mood: 'qi', ch: 'x', side: 'jiangxue', desc: '没写，不是没有。' },
  },
};
