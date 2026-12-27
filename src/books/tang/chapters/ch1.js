export default {
  id: 'ch1', no: '第一章', title: '银河', sub: '开元十三年 · 秋 · 庐山', scene: 'lushan', variant: null,
  spawn: 'start', time: 'day', weather: 'none', music: 'lushan', battery: 61,
  start: 'ch1_start', paint: 'blank',
  // 演出用的站位与机位
  setup(w) {
    const p = (n, x, z, d = 0, y = null) => w.point(n, x, z, d, y), Q = w.points, off = (a, r, f) => { const q = Q[a], s = Math.sin(q.yaw), c = Math.cos(q.yaw); return [q.x + r * c + f * s, q.z - r * s + f * c]; }, H = (x, z) => w.heightAt(x, z);
    p('cat0', 1.1, 47.6, 0); p('cat1', -.6, 43.4, 0); p('cat2', -4.2, 38.6, 0); p('cat3', -7.2, 32.6, 0);
    p('gr_home', Q.granny.x, Q.granny.z, 80); p('wc_home', Q.woodcutter.x, Q.woodcutter.z, 200); p('gr_table', -9.7, 28.35, 0, H(-9.7, 28.35) + .62);
    p('iou', -15.86, 30.6, 82, H(-14, 31) + 1.55); p('iou_f', -14.95, 31.65, 215); w.shots = { ...w.shots, 'iou near': [[-14.55, H(-14, 31) + 1.75, 30.85], [-15.9, H(-14, 31) + 1.52, 30.6], 34] };
    p('lt_desk', -7.2, 29.6, 0); p('lt_seat', -7.2, 30.25, 180); p('lt_gran', -8.15, 29.0, 60); p('lt_wood0', -4.4, 33.2, 220); p('lt_wood', -6.0, 30.6, 250);
    p('mural', -24.61, 2.4, 86, H(-21.6, 0) + .5); p('mural_f', -23.5, 1.55, 300); w.shots['mural near'] = [[-22.3, H(-21.6, 0) + 2, 3.5], [-24.6, H(-21.6, 0) + 1.7, 2.2], 42];
    { const a = Q.ledge, b = Q.ledge_b, x = (a.x + b.x) / 2, z = (a.z + b.z) / 2, y = H(x, z); w.shots['ledge_top wide'] = [[x + 1.6, y + 3.4, z + 2.4], [x, y + .1, z], 46]; w.shots['ledge_top near'] = [[x + .5, y + 2.1, z + 1.1], [x, y + .15, z - .1], 44]; }
    p('pool_kick', -5.0, -31.0, 165); p('pool_me', Q.pool.x - 1.75, Q.pool.z + 1.1, 120);
    { const y = H(-5, -32); Object.assign(w.shots, { 'pool_shoes cat': [[-6.5, y + .62, -29.5], [-5.6, y + .2, -31.5], 38], 'pool_shoes near': [[-1.5, y + 1.9, -28.8], [-4.8, y + .8, -32.4], 46], 'pool_w near': [[-4.9, y + 1.5, -32.9], [-3.1, 6.3, -35.4], 42], 'pool_w side': [[-.6, y + 1.35, -32.2], [-3.5, y + .45, -34.4], 42] }); }
    p('ledge_top', (Q.ledge.x + Q.ledge_b.x) / 2, (Q.ledge.z + Q.ledge_b.z) / 2, 146); p('ledge_me', Q.ledge.x + (Q.ledge_b.x - Q.ledge.x) * .6, Q.ledge.z + (Q.ledge_b.z - Q.ledge.z) * .6, 146); p('pool_sit', Q.pool.x, Q.pool.z, 20); p('pool_shoes', -5.6, -31.3, 60);
  },
  // 剑与鞋：一只被踢下水，捞回来，天黑又忘在石头上
  props: [
    { id: 'iou', at: 'iou' },
    { id: 'sword', model: 'sword_flat', at: 'pool_shoes+.5,.06,0', rot: 70, if: '!flag.c1_dawn' },
    { id: 'shoe_l', model: 'shoe', at: 'pool_shoes+-.05,.02,0', rot: 15, if: '!flag.c1_shoes && !flag.c1_dawn' },
    { id: 'shoe', at: 'pool_shoes+.12,.02,.06', rot: -20, if: '!flag.c1_met || flag.met_libai && !flag.c1_shoes && !flag.c1_dawn' },
    { id: 'shoe', at: 'pool_w+0,.05,.1,y', float: 1, scale: 1.25, if: 'flag.c1_met && !flag.c1_shoe' },
    { id: 'shoe', at: 'me/R', if: 'flag.c1_shoe && !flag.met_libai' },
  ],
  actors: [
    { id: 'libai', name: '李白', model: 'libai_young', at: 'exit', pose: 'idle', if: 'flag.c1_dawn', talk: 'ch1_farewell' },
    { id: 'libai', name: '李白', model: 'libai_young', at: 'ledge', pose: 'lie', if: 'flag.c1_dusk', talk: 'ch1_ledge' },
    { id: 'libai', name: '李白', model: 'libai_young', at: 'pool', pose: 'sit', if: '', talk: 'ch1_libai' },
    { id: 'granny', name: '阿婆', model: 'granny', at: 'granny', pose: 'idle', if: '', talk: 'ch1_granny' },
    { id: 'woodcutter', name: '樵夫', model: 'woodcutter', at: 'woodcutter', pose: 'idle', if: '', talk: 'ch1_woodcutter' },
    { id: 'deer', name: '白鹿', model: 'deer', at: 'deer', pose: 'idle', if: 'flag.c1_deer', wander: 2 },
  ],
  hotspots: [
    { id: 'cat1', at: 'cat1', r: 2, label: '墨团', node: 'ch1_cat1', if: 'flag.c1_cat==1', auto: true },
    { id: 'cat2', at: 'cat2', r: 2, label: '墨团', node: 'ch1_cat2', if: 'flag.c1_cat==2', auto: true },
    { id: 'cat3', at: 'cat3', r: 2, label: '墨团', node: 'ch1_cat3', if: 'flag.c1_cat==3', auto: true },
    { id: 'stream', at: 'start', r: 3, label: '溪水', node: 'ch1_stream' },
    { id: 'iou', at: 'tea', r: 2.4, label: '墙上的纸', node: 'ch1_iou' },
    { id: 'pine', at: 'pine', r: 3, label: '老松', node: 'ch1_pine' },
    { id: 'bridge', at: 'gully', r: 3.5, label: '断涧', node: 'ch1_bridge', if: '!flag.gully' },
    { id: 'bridge2', at: 'gully_far', r: 3, label: '桥', node: 'ch1_bridge_look', if: 'flag.gully' },
    { id: 'shrine', at: 'shrine', r: 4, label: '废寺', node: 'ch1_shrine' },
    { id: 'cloud', at: 'cloud', r: 4, label: '崖边', node: 'ch1_cloud' },
    { id: 'poolside', at: 'pool_shoes', r: 2, label: '剑与鞋', node: 'ch1_poolside', if: '!flag.c1_dawn && (!flag.c1_met || flag.c1_shoe)' },
    { id: 'fish', at: 'pool_edge', r: 2.4, label: '捞鞋', node: 'ch1_poolside', if: 'flag.c1_met && !flag.c1_shoe' },
    { id: 'ledge', at: 'ledge_b', r: 2.6, label: '石台', node: 'ch1_ledge_spot' },
  ],
  gazes: [
    { image: 'gusong', at: 'pine', y: 4, range: 45, node: 'ch1_got_gusong' },
    { image: 'yunhai', at: 'cloud', y: 1, range: 60, node: 'ch1_got_yunhai' },
    { image: 'ziyan', at: 'censer', y: 18, range: 160, if: 'flag.met_libai && !flag.c1_night', node: 'ch1_got_ziyan' },
    { image: 'feiliu', at: 'falls', y: 12, range: 80, if: 'flag.met_libai && !flag.c1_night', node: 'ch1_got_feiliu' },
    { image: 'yinhe', at: 'falls', y: 60, range: 200, if: 'flag.c1_night && !flag.told_done', node: 'ch1_got_yinhe' },
    { image: 'bailu', at: 'deer', y: 1.2, range: 40, if: 'flag.c1_deer', node: 'ch1_got_bailu' },
  ],
  goals: [
    { if: 'flag.c1_cat==1', text: '把墨团捞回来', at: 'cat1' },
    { if: 'flag.c1_cat==2', text: '它又跑了。追', at: 'cat2' },
    { if: 'flag.c1_cat==3', text: '它往有人的地方跑了', at: 'cat3' },
    { if: '!flag.c1_granny', text: '跟着墨团走。前面好像有人家', at: 'granny' },
    { if: '!flag.gully && !image.gusong', text: '去崖边，对着歪脖子老松入神：按 Q（手机点眼睛），看住它别动', at: 'pine' },
    { if: '!flag.gully', text: '路断了。给断涧补上一座桥', at: 'gully' },
    { if: '!flag.c1_met', text: '有人在骂瀑布。顺着水声往上走', at: 'pool' },
    { if: '!flag.c1_shoe', text: '闯关：那位仁兄的鞋漂走了，去潭边捞', at: 'pool_edge' },
    { if: '!flag.met_libai', text: '把鞋还给他', at: 'pool' },
    { if: '!flag.c1_duel && !image.ziyan', text: '站在原地按 Q（手机点眼睛），顺着箭头抬头，看香炉峰顶的烟', at: 'censer', look: true },
    { if: '!flag.c1_duel && !image.feiliu', text: '按 Q 抬头，看这瀑布是怎么下来的', at: 'falls', look: true },
    { if: '!flag.c1_duel', text: '把看见的告诉李白', at: 'pool' },
    { if: '!flag.c1_night', text: '上石台去，李白在等', at: 'ledge' },
    { if: '!flag.told_done', text: '按 Q 看天。瀑布顶上，再往上', at: 'falls', look: true },
    { if: '', text: '去山口，和李白告别', at: 'exit' },
  ],
  sides: [
    { id: 'letter', title: '没闩的门', if: 'flag.c1_letter_ask', done: 'flag.granny_letter', text: '替阿婆给去了长安的儿子写封信', at: 'granny' },
    { id: 'deer', title: '画到一半的鹿', if: 'flag.c1_deer_tip || flag.c1_shrine', done: 'image.bailu', text: '废寺壁画上少了一头鹿。庙后的林子里有动静', at: 'deer' },
    { id: 'song', title: '砍柴的调子', if: 'flag.c1_duel', done: 'flag.c1_wood_song', text: '樵夫好像不服气，去找他聊聊', at: 'woodcutter' },
  ],
};
