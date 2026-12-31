// 外传 · 推敲（贾岛）。街上是老故事，夜里三扇门是本作的演绎。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
import { addPoints, onFlags, doorLeaves, birds } from '../_kit.js';
const M = { jiadao: 'jiadao', hanyu: 'hanyu', donkey: 'donkey', monk: 'monk', horse: 'horse', g: 'soldier_tang', h: 'villager_m' };
function setup(w, game) {
  addPoints(w, {
    x_tq_me: [2.4, 41, 180], x_tq_far: [0, 57, 180], x_tq_ride: [0, 45.5, 180], x_tq_ave: [0, 34, 180], x_crash_dk: [2.6, -30.4, 230], x_tq_jia: [1.2, 59, 180],
    x_row1a: [-2.4, -25.5, 0], x_row1b: [-.3, -25.5, 0], x_row2a: [2.4, -29, 0], x_row2b: [.3, -29, 0], x_row3a: [-2.5, -33, 0], x_row3b: [2.5, -33, 0], x_han: [0, -36.4, 0],
    x_crash: [.2, -32.2, 180], x_crash_j: [.3, -31.4, 180], x_crash_me: [-1.7, -30.6, 180], x_crash_han: [-.9, -33.4, 180],
    x_n_me: [12.8, 25.6, 90], x_n_jia: [14.4, 25.2, 270],
    x_d1: [22.7, 35.1, 180], x_d1me: [21.2, 35.3, 170], x_d1f: [22.2, 33.6, 0], x_d1away: [28.8, 35.6, 270], x_d1away2: [27.4, 36.4, 270],
    x_d2: [38, -19.2, 180], x_d2me: [36.4, -17.6, 170], x_d2far: [41.4, -15.4, 200], x_d2f: [38, -21, 0], x_d2in: [36.6, -27, 10], x_monk: [37.2, -25.6, 20],
    x_gate: [38.6, 37, 270], x_gate_out: [37.1, 37, 90], x_gate_me: [36.3, 35.8, 75], x_gate_in: [41.4, 36.6, 60], x_gate_in2: [41.6, 38.2, 60], x_garden: [45.5, 33.4, 250], x_tree: [52, 28.4, 250, 1.6],
    x_recite: [46.6, 33.6, 60], x_han_night: [35.4, 37, 90], x_han_in: [43.2, 35.2, 60], x_han_wait: [30.6, 28, 0],
    x_end_me: [2, -3.6, 0], x_end_a: [-1.1, 1, 0], x_end_b: [1.1, 1, 0], x_end_a2: [-1, 26, 0], x_end_b2: [1, 26, 0],
  });
  const g2 = doorLeaves(w, { x: 38, z: -21, w: 3.3, h: 3.1, deg: 0, color: '#8a3b2c' }), g3 = doorLeaves(w, { x: 38.75, z: 37, w: 2.3, h: 2.45, deg: 90, rough: 1 }), y = w.heightAt(52, 28.2);
  const bd = birds(w, [[51.4, y + 3.3, 28.6], [52.5, y + 3.7, 28.1], [52.2, y + 2.9, 28.9], [51.2, y + 4, 28.3], [52.9, y + 3.1, 28.6]], { size: 1.9, color: '#d8d0c0' });
  const E = (x, up, z) => [x, w.heightAt(x, z) + up, z]; // 圆墙门跟前的机位：正对门、绕开门口那棵花树；近的两张从墙边看过来，两个人都在画里
  Object.assign(w.shots ||= {}, { 'x_gate_out wide': [E(31, 2.6, 37), E(38.6, 1.5, 37), 40], 'x_gate_out near': [E(36.6, 1.6, 39.4), E(37, 1.4, 36.6), 38], 'x_gate_me near': [E(34.6, 1.6, 38), E(36.5, 1.4, 36), 36] });
  (w.api ||= {}).x_tq = { gate: g3 }; let night = null;
  onFlags(w, game, (f) => { if (night !== !!(f.tq_clear || f.tq_night)) { night = !!(f.tq_clear || f.tq_night); w.api.setFestival?.(!night); } g2.open(f.tq_gate2 ? 1 : 0); g3.open(f.tq_gate3 === 'open' ? 1 : 0, 1.3); if (f.tq_roost) bd.roost(); else if (f.tq_fly) bd.fly(); });
}
addArt({
  x_yuexiamen(b) { const { g } = b; b.wash(b.blob(212, 92, 40, 40, .05), '#f6efdc', .9, 2); b.soft(b.blob(150, 60, 240, 90, .3), '#2d3f55', .5, 40); g.save(); g.beginPath(); g.arc(150, 268, 92, 0, 7); g.clip(); b.fill([[0, 0], [300, 0], [300, 420], [0, 420]], '#ece2cd', 1); b.tree(196, 392, 60, -1.75, 10, 5, { tip: (x, y) => b.dot(x, y, 3, '#35566c', .5) }); b.waterline(330, 80, 230, '#35566c', .5, 3, 1.4); b.waterline(344, 100, 210, '#35566c', .5, 3, 1.2); g.restore(); b.wash([[0, 150], [300, 150], [300, 176], [0, 176]], '#35566c', .7, 3); g.lineWidth = 7; g.strokeStyle = 'rgba(38,34,32,.85)'; g.beginPath(); g.arc(150, 268, 94, 0, 7); g.stroke(); b.figure(94, 392, 2.5, { robe: '#8d8a80' }); },
});
export default {
  id: 'tuiqiao', title: '推敲', poet: '贾岛', year: '约元和、长庆间（811—823）', place: 'changan', unlock: 'reach.ch3', lead: { ch: 'ch4', hear: '一个和尚站在玻璃门外，不敲，也不推。', miss: '你走以后，有个和尚还站在玻璃门外。' }, card: 'x_yuexiamen',
  blurb: '一头驴冲进了京兆尹的仪仗。驴背上的人在推一扇看不见的门。', models: M,
  def: {
    id: 'tuiqiao', no: '外传', look: 'v2', title: '推敲', sub: '元和还是长庆 · 秋 · 长安', scene: 'changan', variant: 'sheng', spawn: 'x_tq_me', time: 'day', weather: 'leaves', music: 'changan', story, start: 'tq_start', setup, models: Object.values(M),
    actors: [
      { id: 'donkey', name: '驴', model: M.donkey, at: 'x_tq_far', if: '!flag.tq_night || flag.tq_end' },
      { id: 'jiadao', name: '贾岛', model: M.jiadao, at: 'x_n_jia', if: 'flag.tq_night && !flag.tq_d1menu', talk: 'tq_jia' },
      { id: 'jiadao', name: '贾岛', model: M.jiadao, at: 'x_d1away2', if: 'flag.tq_night && !flag.tq_d2', talk: 'tq_jia' },
      { id: 'jiadao', name: '贾岛', model: M.jiadao, at: 'x_gate_me', if: 'flag.tq_night && !flag.tq_d3a', talk: 'tq_jia' },
      { id: 'jiadao', name: '贾岛', model: M.jiadao, at: 'x_gate_in2', if: 'flag.tq_night', talk: 'tq_jia' },
      { id: 'jiadao', name: '贾岛', model: M.jiadao, at: 'x_tq_jia', if: '!flag.tq_night' },
      { id: 'horse', name: '马', model: M.horse, at: 'x_han', if: '!flag.tq_night || flag.tq_end' },
      { id: 'hanyu', name: '韩愈', model: M.hanyu, at: 'x_han_wait', if: 'flag.tq_night' },
      { id: 'hanyu', name: '韩愈', model: M.hanyu, at: 'x_han', if: '' },
      ...[['g1a', 'x_row1a', M.h], ['g1b', 'x_row1b', M.h], ['g2a', 'x_row2a', M.g], ['g2b', 'x_row2b', M.g], ['g3a', 'x_row3a', M.g], ['g3b', 'x_row3b', M.g]].map(([id, at, model]) => ({ id, name: id === 'g3a' ? '差役' : '仪仗', model, at, if: '!flag.tq_night' })),
      { id: 'monk', name: '老僧', model: M.monk, at: 'x_monk', if: 'flag.tq_night' },
    ],
    hotspots: [
      { id: 'd1', at: 'x_d1', r: 3, label: '红门', node: 'tq_door1', if: 'flag.tq_night && !flag.tq_d1' },
      { id: 'd2', at: 'x_d2', r: 3.4, label: '寺门', node: 'tq_door2', if: 'flag.tq_night && !flag.tq_d2' },
      { id: 'd3', at: 'x_gate_out', r: 3, label: '圆墙门', node: 'tq_door3', if: 'flag.tq_night && !flag.tq_d3a' },
    ],
    props: [{ id: 'tq_zhou', at: 'monk/R', if: 'flag.tq_night && !flag.tq_end', model: 'broom' }],
    gazes: [{ image: 'x_suniao', at: 'x_tree', y: 2.6, range: 30, must: true, if: 'flag.tq_fly && !flag.tq_listen', node: 'tq_got_bird' }],
    goals: [
      { if: '!flag.tq_night', text: '街上来了一头不看路的驴', at: 'x_tq_ride' },
      { if: '!flag.tq_d1', text: '找一扇门推一推，敲一敲。巷子里有户人家', at: 'x_d1' },
      { if: '!flag.tq_d2', text: '第二扇：东北边的慈恩寺', at: 'x_d2' },
      { if: '!flag.tq_d3a', text: '第三扇：李凝家，巷子东头的圆墙门', at: 'x_gate_out' },
      { if: '!flag.tq_listen', text: '别动。按 Q（手机点眼睛），朝有声音的树那边看', at: 'x_tree', look: true },
      { if: '', text: '和贾岛说说话', at: 'x_gate_in2' },
    ],
    sides: [],
  },
  modes: { x_donkey: () => import('./donkey.js'), x_knock: () => import('./knock.js') },
  trials: {
    x_donkey: { title: '牵驴', place: 'changan', scene: 'changan', variant: 'sheng', at: 'start', time: 'day', weather: 'leaves', desc: '驴要往京兆尹的仪仗里冲。拽住缰绳，别撞翻人家的摊子。', stars: ['走到头', '撞翻不超过两样', '一样都没碰'], unit: '样', low: true, unlock: 'flag.x_tuiqiao_done' },
  },
  cast: {
    jiadao: { name: '贾岛', model: M.jiadao, portrait: M.jiadao, alive: '779—843', side: 'tuiqiao', bio: '字浪仙，范阳人。早年出家，法名无本，后来还俗考进士，考了很多年。作诗极慢，常为一个字走神到撞人。自称两句诗要三年。' },
    hanyu: { name: '韩愈', model: M.hanyu, portrait: M.hanyu, alive: '768—824', side: 'tuiqiao', bio: '字退之。文章天下第一流，脾气也是。做过京兆尹，据说禁军士兵互相告诫：连佛骨都敢烧的人，别惹。对有才气的年轻人没有脾气。' },
  },
  codex: {
    x_tq_src: { title: '立马良久', type: '疑', text: '“推敲”的故事最早见于唐人笔记《刘公嘉话录》，后世诗话辗转引述：贾岛驴上得句，用“推”用“敲”未定，引手作势，不觉冲进京兆尹韩愈的仪仗第三节。韩愈“立马良久”，说“作敲字佳矣”，两人并辔而归。流传极广，是否实有其事，学者多存疑。', src: '韦绚《刘公嘉话录》（今见宋人诗话征引）；《唐诗纪事》' },
    x_tq_year: { title: '对不上的年份', type: '疑', text: '韩愈做京兆尹在长庆三年（823）。可是早在元和六年（811）前后，他就已经认识贾岛，还写诗送过他。若真在街上“初次相遇”，两个年份总有一个不对。另有一说，贾岛骑驴撞上的是另一位京兆尹刘栖楚，结果被关了一夜。', src: '《旧唐书·韩愈传》；韩愈《送无本师归范阳》；王定保《唐摭言》' },
    x_tq_wuben: { title: '无本', type: '史', text: '贾岛早年是僧人，法名无本。韩愈有《送无本师归范阳》诗，说他作诗胆子大。据《新唐书》，当时洛阳令禁止僧人午后外出，他写诗自伤，韩愈怜惜他，教他作文，他便还俗去考进士。所以“僧敲月下门”的那个僧，未必是别人。寺里的老僧是本作虚构。', src: '《新唐书·贾岛传》；韩愈《送无本师归范阳》' },
    x_tq_tui: { title: '也有人选“推”', type: '疑', text: '现代美学家朱光潜在《咬文嚼字》里替“推”说过话：推门，表示庙里只他一人，孤寂而调和；敲，则显得门里有人应，多少搅了那份冷静。他说不敢说哪个字一定好，问题在贾岛当时想的是哪一种境。一个字争了一千多年，还没争完。', src: '朱光潜《谈文学·咬文嚼字》' },
    x_tq_sannian: { title: '两句三年得', type: '史', text: '“二句三年得，一吟双泪流。知音如不赏，归卧故山秋。”这是贾岛自己题在诗后的话，那两句是“独行潭底影，数息树边身”。本作借来放在这个夜里。他死时，据说家里没有一文钱，只有一头病驴和一张古琴。', src: '贾岛《题诗后》；《唐才子传》' },
    x_tq_curfew: { title: '犯夜', type: '史', text: '唐代长安夜里关闭坊门，街鼓响过还在大街上走动，叫“犯夜”，依律笞二十；有公事急速或婚丧疾病的，可以持文牒通行。京兆尹正管这件事。韩愈开条子放人去推门敲门，是本作的玩笑。', src: '《唐律疏议·杂律》' },
    x_tq_yan: { title: '三扇门', type: '演', text: '夜里去试三扇门、门里的擀面杖、不闩门的老僧、韩愈也来犯夜，都是本作虚构。李凝实有其人，但除了是贾岛的朋友、有个长满草的园子，几乎什么也没留下。原诗里，贾岛那天也没有见到他。', src: '本作虚构' },
  },
  poems: { x_tijubian: { title: '题李凝幽居', author: '贾岛', year: '作年不详', en_title: 'Inscribed at Li Ning\'s Hidden Dwelling', side: 'tuiqiao', lines: ['闲居少邻并', '草径入荒园', '鸟宿池边树', '僧敲月下门', '过桥分野色', '移石动云根', '暂去还来此', '幽期不负言'], en: ['A quiet house, with few neighbours near;', 'a path of grass runs into the wild garden.', 'Birds are asleep in the trees by the pool;', 'a monk knocks at the gate beneath the moon.', 'Across the bridge the colours of the fields divide;', 'I shift a stone and stir the root of clouds.', 'I go for now, but I shall come again:', 'a promise of seclusion is not to be broken.'], fact: '“池边树”一本作“池中树”。李凝生平不详。', lie: '敲门的那个“僧”，早就还俗了。那天真正敲的人，他没写。' } },
  cards: {
    x_lvbei: { name: '驴背', cat: 'ren', mood: 'qi', ch: 'x', side: 'tuiqiao', desc: '它知道路。它只是不知道他要去哪个字。' },
    x_suniao: { name: '宿鸟', cat: 'mu', mood: 'jing', ch: 'x', side: 'tuiqiao', desc: '它们一直在树上。你敲了，才知道。' },
    x_yuexiamen: { name: '月下门', cat: 'ren', mood: 'qing', ch: 'x', side: 'tuiqiao', desc: '推，是一个人的事。敲，是觉得里头有人。' },
  },
};
