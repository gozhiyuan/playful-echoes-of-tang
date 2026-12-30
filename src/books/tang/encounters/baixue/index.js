// 外传 · 白雪歌送武判官归京（岑参）。轮台、判官、马料账、入京使都有出处；谁送的平安、拐角后头有什么，是本作的演绎。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
import { onFlags, polyline } from '../_kit.js';
const M = { cen: 'bx_cen', wu: 'bx_wu', chen: 'bx_chen', gen: 'bx_gen', bing: 'bx_bing', cook: 'bx_cook', pipa: 'bx_pipa', horse: 'x_horse_bx' };   // 换人只改这里
const MODELS = { bx_chen: { stand: 'woodcutter' }, bx_bing: { stand: 'soldier_tang' }, bx_pipa: { clips: { play: 'pipa' } } };   // 前两位的模型没到，先借人；她弹的是琵琶，不是琴
async function setup(w, g) {
  const S = w.bx, api = (w.api ||= {}); S.models = M; let snow = -1, look = 0, first = true;
  const { LAY } = await import('./scene.js'), { crowd } = await import('../../../../engine/crowd.js'), P = (d, r) => [-14 + Math.sin(d * Math.PI / 180) * r, 12 + Math.cos(d * Math.PI / 180) * r], sit = (d, r, act, type = 'guard') => { const [x, z] = P(d, r); return [x, z, d + 180, true, { type, act, y: S.hall.y0 + .09, fix: true }]; };
  const feast = crowd(w, { seed: 5, lanterns: 0, stand: [sit(190, 6, 'drink'), sit(218, 6.2, 'chat', 'gent'), sit(286, 6.2, 'clap'), sit(322, 6.2, 'drink', 'hu'), sit(342, 5, 'cheer'), sit(20, 5.6, 'clap', 'hu'), sit(138, 5.4, 'chat', 'hu'), sit(162, 5.6, 'clap', 'elder')] });
  const sleep = crowd(w, { seed: 8, lanterns: 0, stand: [sit(195, 5.6, 'sleepy'), sit(212, 5.9, 'sleepy'), sit(228, 5.6, 'sleepy', 'elder'), sit(284, 6, 'sleepy', 'hu'), sit(330, 5.7, 'sleepy'), sit(346, 6, 'sleepy', 'gent'), sit(12, 5.7, 'sleepy'), sit(150, 5.8, 'sleepy', 'hu')] });
  for (const f of ['Brush', 'Cursive']) document.fonts?.load(`40px "EOT ${f}"`, '岑参武判官陈金雪上梨花马行处平安').catch(() => 0);   // 名签竖排、雪上的字要先有字形
  api.front = () => new Promise((r) => { const u = S.grass.uFront, t0 = performance.now(); S.grass.uGale.value = 1; if (g.fast) { u.value = 60; S.grass.uGale.value = .5; r(); return; } g.audio.sfx('wind', .8); const f = () => { const t = (performance.now() - t0) / 1000; u.value = -78 + t * 12; if (t > 7.5) { u.value = 60; S.grass.uGale.value = .5; g.ticks.delete(f); r(); } }; g.ticks.add(f); });
  api.mise = (G) => G.sync(true);   // 剧情中途换场：把人按 flag 重新摆好
  api.mayin = () => { const at = polyline(LAY.road); let e = 1; for (let s = 48; s < 80; s += .8) { const q = at(s); e = -e; for (const [l, a] of [[.16 * e, 0], [-.14 * e, .34]]) S.prints.add(q.x + Math.cos(q.yaw) * l + Math.sin(q.yaw) * a, q.z - Math.sin(q.yaw) * l + Math.cos(q.yaw) * a, q.yaw, 0, { hold: 1 }); } const V = (k, y) => w.camera.position.clone().set(k.x + Math.cos(k.yaw) * .55, w.heightAt(k.x, k.z) + y, k.z - Math.sin(k.yaw) * .55); w.shot(V(at(50.5), 1.55), V(at(58), .1), 46, 3); w.cut(); };   // 念到末句，雪上要有那行印子
  api.bloom = (G, k) => { S.bloomTo = +k; if (g.fast) S.bloom = +k; };
  onFlags(w, g, (f) => {
    const k = +(f.bx_snow || 0); if (k !== snow) { S.setSnow(k); snow = k; S.prints.clear(); } S.freeze = f.bx_dawn ? 1 : 0; if (f.bx_wind && S.grass.uFront.value < -500) { S.grass.uFront.value = 60; S.grass.uGale.value = .5; } if (f.bx_dawn) S.grass.uGale.value = f.bx_white ? 1 : .12;
    S.whiteTo = f.bx_white ? 1 : f.bx_poem ? 0 : f.bx_gate ? .12 : 0; if (first) S.white = S.whiteTo; if (f.bx_saw && !f.bx_feast) S.bloomTo = 1; else if (f.bx_feast && !f.bx_poem && !f.bx_stay) S.bloomTo = 0; if (first) S.bloom = S.bloomTo; if (f.bx_poem) { S.night = 0; S.bloomTo = 0; }
    feast.set(!!f.bx_feast && !f.bx_gate || !!f.bx_poem); sleep.set(!!f.bx_night && !f.bx_dawn); first = false;
  });
  // 天亮以后，站住，朝榆树看一会儿：雪自己变成花。不用按任何东西
  w.onUpdate((t, dt) => { const f = g.state.flags; if (!f.bx_dawn || f.bx_saw || g.runner.busy || !g.playing || !g.pl) return; const p = g.pl.pos, c = w.camera; if (S.indoor || p.x < -6 || p.z < 2 || g.pl.moving) { look = Math.max(0, look - dt * 2); S.bloomTo = Math.min(S.bloomTo, look * .1); return; } const a = c.position, b = w.cam.look, dx = 19 - a.x, dz = 17 - a.z, l = Math.hypot(dx, dz), ex = b.x - a.x, ez = b.z - a.z, e = Math.hypot(ex, ez); if (l > 30 || (dx * ex + dz * ez) / (l * e) < .72) { look = Math.max(0, look - dt); return; } look += dt; if (look > 1.2) S.bloomTo = Math.min(.42, (look - 1.2) * .12); if (look > 4.4) { look = 0; g.start('bx_bloom'); } });
}
const wall = (b, g) => { b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#e9edf1', .6, 2); };
addArt({
  x_lihua(b) { const { g } = b; wall(b, g); g.lineCap = 'round'; g.strokeStyle = 'rgba(62,50,42,.92)'; for (const [w, ...p] of [[9, 40, 420, 96, 300, 150, 236], [6, 120, 272, 84, 214, 92, 150], [6, 150, 236, 214, 190, 246, 120], [3.5, 92, 190, 60, 160, 48, 120], [3.5, 206, 196, 196, 140, 210, 84], [3, 150, 236, 160, 170, 142, 112]]) { g.lineWidth = w; g.beginPath(); g.moveTo(p[0], p[1]); g.quadraticCurveTo(p[2], p[3], p[4], p[5]); g.stroke(); } const at = [[92, 150], [84, 178], [48, 120], [62, 146], [246, 120], [228, 150], [210, 84], [202, 120], [142, 112], [152, 150], [158, 192], [186, 206], [118, 236]]; at.forEach(([x, y], i) => { for (let k = 0; k < 4; k++) { const cx = x + Math.cos(i * 2 + k * 1.7) * 15, cy = y + Math.sin(i * 3 + k * 1.7) * 13, r = 6.5 + (i + k) % 3; g.fillStyle = k % 2 ? '#fffdf8' : '#f3f0f2'; for (let j = 0; j < 5; j++) { g.beginPath(); g.arc(cx + Math.cos(j * 1.257 + i) * r * .72, cy + Math.sin(j * 1.257 + i) * r * .72, r * .62, 0, 7); g.fill(); } g.fillStyle = '#c9a466'; g.beginPath(); g.arc(cx, cy, 1.7, 0, 7); g.fill(); } }); g.fillStyle = 'rgba(255,255,255,.95)'; for (let i = 0; i < 26; i++) { g.beginPath(); g.arc(20 + (i * 67) % 262, 250 + (i * 41) % 150, 1.6 + i % 3 * .7, 0, 7); g.fill(); } },
  x_mayin(b) { const { g } = b; wall(b, g); b.soft(b.blob(210, 120, 120, 60, .4), '#8d9ab0', .5, 22); g.strokeStyle = 'rgba(60,66,82,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(300, 96); g.quadraticCurveTo(236, 84, 206, 150); g.quadraticCurveTo(196, 176, 150, 182); g.stroke(); for (let i = 0; i < 13; i++) { const t = i / 12, x = 96 + 116 * t * t + (i % 2 ? 9 : -9) * (1 - t * .8), y = 398 - 228 * Math.pow(t, .72), s = 13 * (1 - t * .78); g.save(); g.translate(x, y); g.rotate(.25 + t * .5); g.strokeStyle = `rgba(74,88,116,${.9 - t * .45})`; g.lineWidth = s * .42; g.beginPath(); g.arc(0, 0, s * .8, Math.PI * .72, Math.PI * 2.28); g.stroke(); g.restore(); } },
  x_madeng(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#59657f', .9, 2); b.soft(b.blob(150, 220, 120, 110, .3), '#f0b25e', .75, 34); g.fillStyle = 'rgba(40,42,56,.92)'; g.beginPath(); g.moveTo(0, 420); g.lineTo(0, 90); g.lineTo(70, 90); g.lineTo(70, 420); g.moveTo(300, 420); g.lineTo(300, 90); g.lineTo(230, 90); g.lineTo(230, 420); g.fill(); g.beginPath(); g.moveTo(60, 190); g.quadraticCurveTo(150, 40, 240, 190); g.lineTo(300, 190); g.lineTo(300, 60); g.lineTo(0, 60); g.lineTo(0, 190); g.fill(); b.figure(150, 312, 1.25, { robe: '#5a4a3c' }); g.fillStyle = '#ffd48a'; g.beginPath(); g.ellipse(184, 268, 12, 16, 0, 0, 7); g.fill(); g.fillStyle = '#eef2f7'; g.beginPath(); g.moveTo(0, 420); g.lineTo(0, 352); g.quadraticCurveTo(150, 322, 300, 356); g.lineTo(300, 420); g.fill(); g.fillStyle = 'rgba(255,255,255,.9)'; for (let i = 0; i < 34; i++) { g.beginPath(); g.arc((i * 83) % 296, (i * 59) % 380, 1.2 + i % 3 * .6, 0, 7); g.fill(); } },
});
const day = '!flag.bx_night', morn = 'flag.bx_dawn && !flag.bx_feast', feast = 'flag.bx_feast && !flag.bx_gate', gate = 'flag.bx_gate';
export default {
  id: 'baixue', title: '白雪歌', poet: '岑参', year: '天宝十三载（754）八月', place: 'luntai', unlock: 'reach.ch5', lead: { ch: 'ch2', hear: '米七娘说，过轮台，八月里一夜就白了。', miss: '米七娘来的路上见过雪，你没有问她。' }, back: { road: 'x_baixue_stay', text: '雪上还有马蹄印的时候，你就转身了。' }, card: 'x_mayin',
  blurb: '八月下雪了。有个人要回家，有个人要写诗，墨冻住了。', models: { ...MODELS },
  scenes: { x_luntai: () => import('./scene.js') },
  def: {
    id: 'baixue', no: '外传', title: '白雪歌送武判官归京', sub: '天宝十三载 · 八月 · 轮台', scene: 'x_luntai', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'none', story, start: 'bx_start', setup, models: Object.values(M), cat: true,
    v2: { sound: ({ w, p, st }) => { const S = w.bx, f = st.flags, i = !!S?.indoor, wh = S?.white || 0, dawn = f.bx_dawn && !f.bx_feast, party = f.bx_feast && !f.bx_gate, dh = p ? Math.hypot(p.x + 14, p.z - 12) : 99, alone = f.bx_sent && !f.bx_back; return { amb: { wind_cloth: (i ? .12 : dawn ? .06 : .35) + wh * .25, wind_gorge: (i ? .08 : dawn ? 0 : .22) + wh * .7, snow: i ? 0 : dawn ? .6 : alone ? .8 : f.bx_snow ? .4 : 0, fire: i ? .7 : 0, banquet: party ? (i ? .55 : Math.max(0, .3 - dh * .008)) : 0 }, mus: f.bx_poem ? ['kongshan', { base: .7, light: .5 }] : dawn && f.bx_saw ? ['kongshan', { base: .5, light: .35 }] : alone ? ['kongshan', { gone: .5 }] : null }; } },
    actors: [
      { id: 'chen', name: '陈金', model: M.chen, at: 'field', if: '!flag.bx_met' }, { id: 'horse', name: '平安', model: M.horse, at: 'east2', if: '!flag.bx_met' },
      { id: 'chen', name: '陈金', model: M.chen, at: 'horse_b', if: `flag.bx_met && (${day} || ${morn})`, say: ['陈金: 平安。平安。……它听得懂。', '陈金: 别的马吃料看槽，它看人。'], again: ['陈金: 明天是它驮武判官。单程。'] },
      { id: 'chen', name: '陈金', model: M.chen, at: 'gate_chen', if: `${gate} && (!flag.bx_sent || flag.bx_back)` },
      { id: 'horse', name: '平安', model: M.horse, at: 'horse', if: 'flag.bx_met && !flag.bx_gate' }, { id: 'horse', name: '平安', model: M.horse, at: 'gate_horse', if: `${gate} && !flag.bx_back` },
      { id: 'cook', name: '火长', model: M.cook, at: 'cook', if: `${day} || ${morn}`, talk: 'bx_cook' }, { id: 'cook', name: '火长', model: M.cook, at: 'sleep_b', pose: 'sit', if: `flag.bx_night && !flag.bx_gate` },
      { id: 'bing', name: '小兵', model: M.bing, at: 'armor', if: `!flag.bx_tongue && (${day} || ${morn})`, talk: 'bx_tongue' }, { id: 'bing', name: '小兵', model: M.bing, at: 'armor_b', if: `${day} || ${morn}`, say: ['小兵: 别舔。', '小兵: 我是说，万一你想。'] }, { id: 'bing', name: '小兵', model: M.bing, at: 'sleep_c', pose: 'sit', if: 'flag.bx_night && !flag.bx_gate' },
      { id: 'cen', name: '岑参', model: M.cen, face: 'cencan', at: 'desk_cen', pose: 'sit', if: '!flag.bx_night', talk: 'bx_desk' }, { id: 'cen', name: '岑参', model: M.cen, face: 'cencan', at: 'ice', if: `${morn} && flag.bx_woke`, talk: 'bx_ice' }, { id: 'cen', name: '岑参', model: M.cen, face: 'cencan', at: 'seat_cen', pose: 'sit', if: feast }, { id: 'cen', name: '岑参', model: M.cen, face: 'cencan', at: 'gate_cen', if: `${gate}` },
      { id: 'wu', name: '武判官', model: M.wu, face: 'bx_wu', at: 'seat_wu', pose: 'sit', if: 'flag.bx_night && !flag.bx_dawn' }, { id: 'wu', name: '武判官', model: M.wu, face: 'bx_wu', at: 'seat_wu', pose: 'sit', if: `${feast} && !flag.bx_white` }, { id: 'wu', name: '武判官', model: M.wu, face: 'bx_wu', at: 'horse_c', if: 'flag.bx_wuout' }, { id: 'wu', name: '武判官', model: M.wu, face: 'bx_wu', at: 'gate_wu', if: `${gate} && !flag.bx_back` },
      { id: 'gen', name: '将军', model: M.gen, face: 'bx_gen', at: 'seat_gen', pose: 'sit', if: 'flag.bx_night && !flag.bx_gate' }, { id: 'pipa', name: '胡姬', model: M.pipa, at: 'seat_pipa', pose: 'play', if: feast },
    ],
    hotspots: [
      { id: 'night', at: 'door', r: 2.6, label: '进帐', node: 'bx_night', if: 'flag.bx_desk && !flag.bx_night' },
      { id: 'elm', at: 'elmgaze', r: 5, label: '站住看看', node: 'bx_bloom', if: 'flag.bx_dawn && !flag.bx_saw' },
      { id: 'feast', at: 'door', r: 2.6, label: '进帐', node: 'bx_feast', if: 'flag.bx_woke && !flag.bx_feast' },
      { id: 'flag', at: 'yuan_out', r: 2.4, label: '旗', node: 'bx_flag', if: 'flag.bx_woke && !flag.bx_feast && !flag.bx_flag' },
      { id: 'wall', at: 'wall_top', r: 3, label: '往北看', node: 'bx_wall', if: 'flag.bx_woke && !flag.bx_feast && !flag.bx_wall' },
    ],
    gazes: [],
    goals: [
      { if: '!flag.bx_desk', text: '岑判官缺个写字的。进东门往右，头一顶蓝边的帐', at: 'desk_in', actor: 'cen' }, { if: '!flag.bx_night', text: '天黑了。去中军帐，跟大伙挤一挤', at: 'door' },
      { if: '!flag.bx_saw', text: '外头没有声音了。出去看看', at: 'elmgaze' }, { if: 'flag.bx_woke && !flag.bx_feast', text: '中军帐里摆酒，送武判官', at: 'door' },   // 往后没有目标：是故意的
    ],
    sides: [
      { id: 'bx_cook', title: '去年的饼', if: 'flag.bx_met', done: 'flag.bx_cook', text: '有人在敲锅。去看看是什么饭', at: 'cook' }, { id: 'bx_tongue', title: '贴在铁衣上的兵', if: 'flag.bx_met', done: 'flag.bx_tongue', text: '中军帐外头，有个兵一直弯着腰', at: 'armor' },
      { id: 'bx_ice', title: '百丈', if: 'flag.bx_woke', done: 'flag.bx_ice', text: '岑参一早出了东门，往冰崖那边去了', at: 'ice' }, { id: 'bx_wall', title: '千树万树', if: 'flag.bx_woke', done: 'flag.bx_wall', text: '北墙有台阶，上头看得远', at: 'wall_top' },
    ],
  },
  modes: { x_he: () => import('./he.js'), x_baimang: () => import('./baimang.js'), x_song: () => import('./song.js') },
  trials: {
    x_he: { title: '呵墨', place: 'luntai', scene: 'x_luntai', variant: null, at: 'desk_me', time: 'day', weather: 'none', desc: '墨冻得比字快。按住呵气，别让它硬，也别把纸呵湿了。', stars: ['写完了', '墨没冻过几回', '一气写成'], unit: '分', unlock: 'flag.x_baixue_done' },
    x_baimang: { title: '三十步', place: 'luntai', scene: 'x_luntai', variant: null, at: 'door', time: 'day', weather: 'none', desc: '出中军帐，到文书帐，三十步。什么也看不见。风停了，抬头看旗。', stars: ['摸到了', '没有冻僵', '走得差不多直'], unit: '分', unlock: 'flag.x_baixue_done' },
  },
  roads: {
    x_baixue_wu: { ch: 'x_baixue', text: '八月的早上，你把武判官叫起来看梨花。', hint: '有一个人，家门口有两棵梨树。' }, x_baixue_cen: { ch: 'x_baixue', text: '你把岑参叫起来看梨花。他改了一个字。', hint: '有个人出来，身上没带纸笔。' }, x_baixue_alone: { ch: 'x_baixue', text: '你谁也没叫。有人比你早。', hint: '花也可以一个人看。' },
    x_baixue_xin: { ch: 'x_baixue', text: '你看了案上那封旧信。', hint: '文书帐里有一封摊开的信。' },
    x_baixue_self: { ch: 'x_baixue', text: '你叫他自己说。雪里多了一根榆树枝。', hint: '那件事，可以叫他自己说。' }, x_baixue_me: { ch: 'x_baixue', text: '你答应替他说。他在拐角后头跪下了。', hint: '那件事，可以替他说。' }, x_baixue_none: { ch: 'x_baixue', text: '你说不用说。他在雪上写了两个字。', hint: '那件事，也可以不说。' },
    x_baixue_stay: { ch: 'x_baixue', text: '你一直站到雪上什么也没有了。', hint: '没有人叫你回去。', hidden: true },
  },
  memos: {
    x_baixue_pear: { who: 'wu', short: '你叫他起来看梨花', line: '“那天早上是你叫的我。我差一点就到家了。”' }, x_baixue_ruru: { who: 'cen', short: '你陪他看梨花，他改了一个字', line: '“‘忽如’是我改的。你在场，你作证。”' },
    x_baixue_self: { who: 'wu', short: '你叫他自己说', line: '“这回是我自己敲的门。水也喝了，两碗。”' }, x_baixue_me: { who: 'wu', short: '你答应替他说', line: '“等我走远了再说。远到哪儿，我没讲。”' }, x_baixue_none: { who: 'wu', short: '你说，平安是送到了的', line: '“你说得对，是送到了的。我一路都在想这句。”' },
    x_baixue_kong: { who: 'cen', short: '你告诉他，雪上不是空的', line: '“我写了‘空’字。你别到处跟人说。”' }, x_baixue_chen: { who: 'cen', short: '你看着马蹄印填平了', line: '“后来连马行处也没了。这个我没写，你替我记着。”' },
  },
  cast: {
    cen: { name: '岑参', model: M.cen, portrait: 'cencan', alive: '约717—770', side: 'baixue', bio: '出身相门，到他这一代家道已经落了，三十岁上下中进士。两度出塞，先在安西，后在北庭，写雪、写火山、写大风和石头，写得像头一回有人看见。他说百丈，就是真的觉得有百丈。' },
    wu: { name: '武判官', model: M.wu, portrait: 'bx_wu', alive: '生卒不详', side: 'baixue', bio: '只在一首诗的题目里出现过。姓武，做过判官，那年秋天回了长安。别的，没有人知道。' },
    chen: { name: '陈金', model: M.chen, portrait: M.chen, alive: '天宝年间', side: 'baixue', bio: '健儿，管马料。会写两个字。' }, gen: { name: '将军', model: M.gen, portrait: M.gen, side: 'baixue', bio: '有一张好弓。还没有人拉开过。' }, cook: { name: '火长', model: M.cook, portrait: M.cook, side: 'baixue', bio: '十个人一口锅，他管锅。' }, bing: { name: '小兵', model: M.bing, portrait: M.bing, side: 'baixue', bio: '知道都护的铁衣是什么味道。' }, pipa: { name: '胡姬', model: M.pipa, portrait: M.pipa, side: 'baixue', bio: '手暖了才弹得准。' }, horse: { name: '平安', model: M.horse, side: 'baixue', bio: '一匹马。右前腿有旧伤。' },
  },
  codex: {
    x_bx_nian: { title: '哪一年的雪', type: '疑', text: '诗里没有写年份。通行的说法是：天宝十三载（754）岑参再次出塞，在安西北庭节度使封常清幕中任判官，这首诗作于此后一两年间的八月。本作取十三载。农历八月，相当于现在的九月到十月初，天山北麓确实会下雪。', src: '今人编年通说；《全唐诗》卷一百九十九' },
    x_bx_luntai: { title: '轮台在哪儿', type: '疑', text: '唐代的轮台县属庭州，借了汉代轮台的旧名，两地并不在一处。遗址至今没有定论：不少学者主张是乌鲁木齐南郊的乌拉泊古城，也有昌吉、米泉、阜康等说。还有人认为，岑参诗里的“轮台”是泛指节度使驻军的地方。', src: '《元和郡县图志》卷四十（据通行转述，未核原书）；《唐轮台，今何在》（新华网，2025年1月）等' },
    x_bx_wu: { title: '武判官是谁', type: '疑', text: '不知道。只知道姓武，做判官。常见的说法是他是岑参的前任，诗里没有明说。吐鲁番出土的马料账里，据今人介绍也有一位“武判官”，是不是同一个人，无从断定。', src: '岑参诗题；燕晓洋《岑参诗歌与凉州馆驿》（《中华读书报》2021年7月28日）' },
    x_bx_maliao: { title: '马料账', type: '疑', text: '吐鲁番阿斯塔那古墓出土过一批天宝年间驿馆的马料账，据今人介绍，上面记着岑参等人的马匹吃了多少料。网上流传的原文有“岑判官马柒匹”“付健儿陈金”等字样，本作没有核对到图版和正式录文，只能存疑。陈金的性情、他和马的交情，是编的。', src: '燕晓洋《岑参诗歌与凉州馆驿》（《中华读书报》2021年7月28日）；录文待核《吐鲁番出土文书》' },
    x_bx_huru: { title: '忽如，忽然', type: '史', text: '《全唐诗》里这一句作“忽然一夜春风来”。今天课本和多数选本作“忽如”，流传更广。同一首诗里，“惨淡”一作“黲淡”，“难着”一作“犹着”。岑参自己改字的情节是本作编的。', src: '《全唐诗》卷一百九十九及今通行本' },
    x_bx_hanhai: { title: '瀚海百丈冰', type: '疑', text: '“瀚海”通常指沙漠。沙漠里没有水，哪来的百丈冰？施蛰存认为是诗人用错了词。也有人说那是指天山的冰崖，或者极言其冷。岑参另一首送人的雪诗里写过“阑干阴崖千丈冰”，本作就照着崖上的冰来做。', src: '施蛰存《唐诗百话》；岑参《天山雪歌送萧治归京》' },
    x_bx_shizhe: { title: '入京使', type: '演', text: '《逢入京使》里那位使者没有名字。说他就是五年后的武判官，说他没有亲自去报平安，都是本作编的。两首诗里各有一个姓名不全的人，都在回长安的路上，我们让他们成了同一个。', src: '本作虚构；岑参《逢入京使》' },
    x_bx_yinzi: { title: '拐角后头', type: '演', text: '诗只写到“空留马行处”。拐角后头发生了什么，没有人写过。榆枝、膝印、雪上的字，都是本作的猜测，每一种只有走过去的人才看得见。', src: '本作虚构' },
  },
  poems: { x_baixue: { title: '白雪歌送武判官归京', author: '岑参', year: '天宝十三载（754）前后，轮台，通行系年', en_title: 'Song of White Snow, Seeing Off Assistant Wu to the Capital', side: 'baixue',
    lines: ['北风卷地白草折', '胡天八月即飞雪', '忽如一夜春风来', '千树万树梨花开', '散入珠帘湿罗幕', '狐裘不暖锦衾薄', '将军角弓不得控', '都护铁衣冷难着', '瀚海阑干百丈冰', '愁云惨淡万里凝', '中军置酒饮归客', '胡琴琵琶与羌笛', '纷纷暮雪下辕门', '风掣红旗冻不翻', '轮台东门送君去', '去时雪满天山路', '山回路转不见君', '雪上空留马行处'],
    en: ['North wind rolls up the ground; the white grass snaps.', 'Under these skies the eighth month already flies with snow.', 'As if, one night, a spring wind came', 'and on ten thousand trees the pear blossom opened.', 'It drifts through beaded blinds and wets the silk;', 'fox fur gives no warmth, brocade quilts are thin.', 'The general’s horn bow will not draw;', 'the commander’s iron coat is too cold to wear.', 'The desert is crossed and barred with a hundred fathoms of ice;', 'sad clouds hang frozen for ten thousand miles.', 'In the main tent wine is poured for the one going home,', 'to fiddle and lute and the pipes of the Qiang.', 'Thick, thick the evening snow comes down at the camp gate;', 'wind tugs the red flags, too frozen to turn.', 'At Luntai’s eastern gate I see you off;', 'you go, and snow fills the Tianshan road.', 'The mountain turns, the road bends, you are not there.', 'On the snow, only the place where a horse went.'],
    fact: '《全唐诗》“忽如”作“忽然”，“惨淡”作“黲淡”，“难着”一作“犹着”。作年据通行说法。武判官的名字不可考。', lie: '“空留”的“空”字不准。马在拐角后头停过，回过头。走过去看的那个人，也没有写进诗里。' } },
  cards: {
    x_lihua: { name: '雪上梨花', cat: 'mu', mood: 'qi', ch: 'x', side: 'baixue', desc: '站住，看久一点。它自己会变。' },
    x_mayin: { name: '马行处', cat: 'ren', mood: 'qing', ch: 'x', side: 'baixue', desc: '人走了，路还认得他一会儿。' },
    x_madeng: { name: '城门灯', cat: 'ren', mood: 'jing', ch: 'x', side: 'baixue', desc: '有人看你没动，就没有叫你。' },
  },
};
