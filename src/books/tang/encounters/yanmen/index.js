// 外传 · 雁门太守行（李贺）。一首打仗的诗，是从赶集的路上捡来的。史、疑、演的分界写在 codex 里；一页纸的设计见 docs/V2/x_yanmen.md。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
import { onFlags } from '../_kit.js';
import { STRIPS, strip, bag, longScroll, M } from './fx.js';
// 都是借来的身子：文件一到（models/<名>.glb），stand 自动让位；大像另有其人（face），图没到就不摆
const MODELS = { ym_he: { stand: 'libai_young' }, ym_tong: { stand: 'child' }, ym_mu: { stand: 'granny' }, ym_men: { stand: 'villager_m' } };
const POEM = ['黑云压城城欲摧', '甲光向日金鳞开', '角声满天秋色里', '塞上燕脂凝夜紫', '半卷红旗临易水', '霜重鼓寒声不起', '报君黄金台上意', '提携玉龙为君死'];
async function setup(w, g) {
  const S = w.ym, api = (w.api ||= {}), F = () => g.state.flags; let pile = null;
  document.fonts?.load('60px "EOT Brush"', POEM.join('') + STRIPS.map((s) => s.t).join('')).catch(() => 0);
  api.mise = () => { g.sync(true); };
  api.luoyang = (G, on) => { S.han.visible = on !== '0'; };
  // 口袋抖出来的，落了一地
  api.sa = (G, on) => { if (on === '0') { if (pile) pile.forEach((m) => w.scene.remove(m)); pile = null; return; } if (pile) return; const p = w.points.men_me; pile = Array.from({ length: 16 }, (_, i) => { const m = strip(w, STRIPS[i % STRIPS.length].t, { W: .16, H: .4 }), a = i * 2.4, r = .25 + .13 * Math.sqrt(i) * 1.6; m.u.uBend.value = .12; const x = p.x + .75 + Math.cos(a) * r, z = p.z - .35 + Math.sin(a) * r; m.position.set(x, w.heightAt(x, z) + .03 + i * .002, z); m.rotation.set(-Math.PI / 2 + Math.sin(i) * .12, 0, i * 1.9); w.add(m); return m; }); };
  // 案上那张：0 收走，1 洇了一个字的，2 描实了的，3 他最后写的
  let an = null; api.an = (G, k) => { k = +k; if (!k) { if (an) an.visible = false; return; } if (!an) { an = strip(w, '', { W: .3, H: .84 }); an.rotation.order = 'YXZ'; an.rotation.set(-Math.PI / 2, 0, .05); an.u.uBend.value = .05; an.u.uGl.value = .35; w.add(an); } const [x, z] = S.LAY.desk; an.position.set(x - .08, .815, z + (k === 3 ? .1 : .02)); an.setText(k === 3 ? '提携玉龙为君死' : `甲光向${F().ym_ri === 'yue' ? '月' : '日'}金鳞开`, k === 1 ? 3 : -1); an.visible = true; };
  // 夜里摊在案上的十张纸条：一张一张落下去，摆法和 cou.js 一样
  let tan = null; api.tan = (G, on) => { if (on === '0') { tan?.forEach((m) => w.scene.remove(m)); tan = null; return; } if (tan) return; const [x, z] = S.LAY.desk, it = STRIPS.filter((s) => s.k); tan = ['jiao', 'bi', 'lin', 'jiu', 'gu', 'yan', 'mei', 'yun', 'lv', 'qi'].map((k, i) => { const m = strip(w, it.find((q) => q.k === k).t, { W: .19, H: .43 }); m.u.uBend.value = .06; m.rotation.order = 'YXZ'; m.rotation.set(-Math.PI / 2, 0, Math.sin(i * 5.1) * .09); m.position.set(x - .82 + (i % 5) * .33, .812 + i * .001, z - .22 + (i / 5 | 0) * .47); m.visible = !!G?.fast; w.add(m); if (!G?.fast) setTimeout(() => { m.visible = true; }, 250 + i * 230); return m; }); };
  api.guan = (G, on) => { S.guan.visible = on !== '0'; if (on === '0') S.beans.visible = false; };
  api.daodou = () => { S.beans.visible = false; g.audio.sfx('pour', .5); };
  onFlags(w, g, (f) => { S.han.visible = !!f.ym_luo && !f.ym_hui; S.cook = f.ym_zao; S.lit = !!f.ym_ye && !f.ym_zao; S.beans.visible = !f.ym_end; });
}
const paperBg = (b, c = '#efe5cd') => b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], c, .75, 3);
addArt({
  x_heiyun(b) { const { g } = b; paperBg(b, '#cdb98f'); for (let i = 0; i < 26; i++) { const x = (i * 47) % 320 - 10, y = 20 + (i * 31) % 170; b.soft(b.blob(x, y, 70 + (i * 13) % 40, 44, .35), i % 3 ? '#23242e' : '#353845', .7, 20); } g.fillStyle = 'rgba(244,206,120,.75)'; g.beginPath(); g.moveTo(206, 214); g.lineTo(222, 214); g.lineTo(196, 420); g.lineTo(120, 420); g.fill(); g.fillStyle = '#3a332e'; g.fillRect(30, 262, 240, 44); for (let i = 0; i < 15; i++) g.fillRect(30 + i * 16.4, 254, 9, 10); g.fillStyle = '#2a2523'; g.fillRect(128, 232, 46, 30); g.beginPath(); g.moveTo(112, 234); g.lineTo(151, 210); g.lineTo(190, 234); g.fill(); g.fillStyle = '#cdb98f'; g.fillRect(143, 280, 16, 26); for (let i = 0; i < 30; i++) { g.fillStyle = i % 2 ? '#e8bd58' : '#f6dc8c'; g.beginPath(); g.ellipse(118 + (i * 17) % 82, 336 + (i * 23) % 66, 5, 3, .3, 0, 7); g.fill(); } },
  x_ym_ren(b) { const { g } = b; paperBg(b, '#8d765a'); g.save(); g.translate(150, 210); g.rotate(-.07); g.fillStyle = '#f1e7cf'; g.fillRect(-58, -176, 116, 352); g.strokeStyle = 'rgba(120,96,64,.4)'; g.strokeRect(-58, -176, 116, 352); g.fillStyle = '#251e1b'; g.font = '34px "EOT Brush","EOT Kai",serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; [...'天上掉下来一个人'].forEach((c, i) => g.fillText(c, 22, -150 + i * 37)); g.strokeStyle = '#251e1b'; g.lineCap = 'round'; g.lineWidth = 5; g.beginPath(); g.arc(-26, 122, 12, 0, 7); g.moveTo(-26, 110); g.lineTo(-25, 62); g.lineTo(-40, 26); g.moveTo(-25, 62); g.lineTo(-8, 30); g.moveTo(-26, 96); g.lineTo(-46, 116); g.moveTo(-26, 96); g.lineTo(-6, 118); g.stroke(); g.restore(); },
  x_ym_shi(b) { const { g } = b; paperBg(b, '#dfd6bd'); g.lineCap = 'round'; g.strokeStyle = '#4b3c33'; g.lineWidth = 9; g.beginPath(); g.moveTo(-6, 90); g.quadraticCurveTo(120, 110, 306, 40); g.stroke(); g.lineWidth = 4; const fr = [[86, 104, 170], [168, 92, 236], [244, 66, 150]]; for (const [x, y, q] of fr) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 8, (y + q) / 2, x, q); g.stroke(); } for (const [x, , q] of fr) { g.fillStyle = '#d8642a'; g.beginPath(); g.ellipse(x, q + 34, 41, 36, 0, 0, 7); g.fill(); b.soft(b.blob(x - 12, q + 24, 16, 12, .3), '#f3a35c', .8, 8); g.fillStyle = '#5d5a3a'; for (let i = 0; i < 4; i++) { g.save(); g.translate(x, q + 4); g.rotate(-.9 + i * .6); g.beginPath(); g.ellipse(0, 8, 6, 14, 0, 0, 7); g.fill(); g.restore(); } } },
});
const YE = 'flag.ym_ye && !flag.ym_zao', ZAO = 'flag.ym_zao && !flag.ym_luo', LUO = 'flag.ym_luo && !flag.ym_hui', P = (id, name, model, face, at, cond, e = {}) => ({ id, name, model, ...(face ? { face } : {}), at, if: cond, ...e });
export default {
  id: 'yanmen', title: '雁门太守行', poet: '李贺', year: '元和三年（808）秋', place: 'luoyang', unlock: 'reach.ch6', card: 'x_heiyun', back: { road: 'x_yanmen_hou', text: '那句“我不愿意去”，她还没有听过。' },
  blurb: '有个人骑着瘦驴，写一张，往后扔一张。书童扭了脚，你替他接。', models: { ...MODELS }, dye: { ym_he: ['#77838f', '#3f4652'], ym_tong: ['#8a7355', '#5a4636'], ym_mu: ['#5b6b80', '#8a7f6a'], ym_men: ['#6f6250', '#3f3a36'] },
  props: { x_zhe: (T, N) => N.mesh([N.box(.045, .014, .036, { color: '#ece0c4' }), N.box(.04, .01, .03, { color: '#dccdaa', pos: [.004, .011, .002], rot: [0, .16, .06] })]), x_shizi: (T, N) => N.mesh([N.ball(.034, { color: '#d9782f', scale: [1, .8, 1] }, 2), N.cyl(.014, .02, .008, { color: '#6c6a3e', pos: [0, .026, 0] }, 5)]),
    x_guan: (T, N) => N.mesh([N.part(new T.LatheGeometry([[.01, 0], [.14, 0], [.2, .16], [.16, .34], [.12, .38], [.14, .4], [.11, .38], [.13, .3]].map((q) => new T.Vector2(...q)), 16).translate(0, -.2, 0), { color: '#8a6a4e' })]), x_nang: (T, N) => bag({ N }), x_tiao: () => strip(null, '提携玉龙为君死', { W: .15, H: .5 }), x_tiaokong: () => strip(null, '', { W: .15, H: .5 }),
    // 摊在膝盖上的卷子：七句，末尾空着一行；解下来的带子
    x_juankai: (T, N, g) => { const G = new T.Group(), S = longScroll(['雁门太守行', ...POEM.slice(0, 6), '', ''].map((t, i) => ({ t: i === 2 ? `甲光向${g?.state?.flags.ym_ri === 'yue' ? '月' : '日'}金鳞开` : t, s: i ? 44 : 36, y: i ? 58 : 100 }))), rod = [-1, 1].map((s) => N.cyl(.017, .017, .31, { color: '#e6d9b8', pos: [s * .3, 0, 0] }, 10)); S.m.scale.set(.6, .28, 1); S.u.uG.value = .2; G.add(S.m, N.mesh([...rod, ...[-1, 1].map((s) => N.cyl(.008, .008, .37, { color: '#5b3a2c', pos: [s * .3, 0, 0] }, 7))])); G.rotation.x = -1.05; const O = new T.Group(); O.add(G); return O; },
    x_daizi: (T, N) => { const L = [[-.34, .0, -.1], [-.22, .004, .02], [-.08, .006, -.03], [.06, .004, .04], [.19, .004, .05], [.25, -.03, .13], [.27, -.17, .15]]; return N.mesh([...L.slice(1).map((b, i) => { const a = L[i], d = b.map((v, k) => v - a[k]), g = new T.BoxGeometry(.04, .01, Math.hypot(...d) + .02); g.lookAt(new T.Vector3(...d)); return N.part(g, { color: i % 2 ? '#b0793f' : '#a56f38', pos: a.map((v, k) => (v + b[k]) / 2), jitter: .06 }); }), N.box(.055, .02, .05, { color: '#e0c070', pos: [-.33, .008, -.1] })]); }, x_tiaoren: () => strip(null, '天上掉下来一个人', { W: .15, H: .5 }) },
  scenes: { x_changgu: () => import('./scene.js') },
  def: {
    id: 'yanmen', no: '外传', title: '雁门太守行', sub: '元和三年 · 秋 · 昌谷到洛阳', scene: 'x_changgu', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'none', story, start: 'ym_start', setup, models: Object.values(M),
    v2: {
      cg: {},
      sound: ({ p, st }) => { const f = st.flags, n = f.ym_ye && !f.ym_zao, luo = f.ym_luo && !f.ym_hui, dz = p ? Math.abs(p.z - 17) : 20; return { amb: { stream: luo ? 0 : Math.max(.05, .5 - dz * .02) * (n ? .6 : 1), wind_cloth: luo || n ? 0 : f.ym_jie ? .14 : .3, cricket: n ? .4 : 0, bamboo: luo ? .5 : 0, pines: luo ? .4 : 0, birds: luo ? .3 : 0, grass_birds: f.ym_hui || f.ym_zao && !luo ? .16 : 0 }, mus: f.ym_end ? ['kongshan', { base: .5, light: .4 }] : null }; } },
    actors: [
      P('ym_lv', '驴', M.lv, '', 'he0', '!flag.ym_jie'), P('ym_lv', '驴', M.lv, '', 'h_lv', LUO), P('ym_lv', '驴', M.lv, '', 'lv0', 'flag.ym_jie', { talk: 'ym_lv_n' }),
      P('lihe', '李贺', M.he, 'lihe', 'he0', '!flag.ym_jie'), P('lihe', '李贺', M.he, 'lihe', 'men_he', 'flag.ym_jie && !flag.ym_ye'), P('lihe', '李贺', M.he, 'lihe', 'desk_he', 'flag.ym_ye && !flag.ym_luo'), P('lihe', '李贺', M.he, 'lihe', 'h_he', LUO),
      P('batong', '巴童', M.tong, 'batong', 'tong0', '!flag.ym_jie', { pose: 'sit' }), P('batong', '巴童', M.tong, 'batong', 'men_tong', 'flag.ym_jie && !flag.ym_ye', { talk: 'ym_tong_n' }), P('batong', '巴童', M.tong, 'batong', 'tong_zao', `${ZAO} || flag.ym_hui`, { talk: 'ym_tong_n' }),
      P('limu', '李母', M.mu, 'limu', 'men_mu', 'flag.ym_jie && !flag.ym_ye'), P('limu', '李母', M.mu, 'limu', 'desk_mu', YE), P('limu', '李母', M.mu, 'limu', 'mu_pot', ZAO), P('limu', '李母', M.mu, 'limu', 'mu_kan', 'flag.ym_hui && !flag.ym_end'), P('limu', '李母', M.mu, 'limu', 'mu_pot', 'flag.ym_end', { talk: 'ym_mu_n' }),
      P('hanyu', '韩愈', M.han, 'hanyu', 'h_han', `flag.ym_nei && !flag.ym_hui`, { pose: 'sit' }), P('menfang', '门房', M.men, 'menfang', 'h_men', LUO),
    ],
    props: [{ id: 'ym_bag', at: 'desk_f+.35,.2,-.05,y', if: 'flag.ym_wen && !flag.ym_luo', model: 'x_nang', scale: .9 }],
    hotspots: [
      { id: 'jie', at: 'he0', r: 3, label: '接口袋', node: 'ym_jie_n', if: '!flag.ym_jie' }, { id: 'men', at: 'gate', r: 1.6, label: '进院子', node: 'ym_men', if: 'flag.ym_jie && !flag.ym_men' },
      { id: 'leave', at: 'gate', r: 1.7, label: '走了', node: 'ym_leave', if: 'flag.ym_end' }, { id: 'shi', at: 'shi', r: 1.7, label: '柿子', node: 'ym_shi', if: 'flag.ym_end && !flag.ym_shi' },
    ],
    gazes: [],
    goals: [
      { if: '!flag.ym_jie', text: '他要走了。跟上那匹驴', at: 'he0' }, { if: '!flag.ym_men', text: '院门就在跟前。也可以回头走走', at: 'gate' }, { if: 'flag.ym_end', text: '门在西边。不急着走', at: 'gate' },   // 夜里没有目标：是故意的
    ],
    sides: [],
  },
  modes: { x_ym_jie: () => import('./jie.js'), x_ym_cou: () => import('./cou.js'), x_ym_deng: () => import('./deng.js'), x_ym_zhan: () => import('./zhan.js') },
  trials: {
    x_ym_jie: { title: '接句', place: 'luoyang', scene: 'x_changgu', variant: null, at: 'jie', time: 'day', weather: 'none', desc: '他写一张，往后扔一张。口袋底下有个窟窿，跑快了漏。', stars: ['跟到了家', '接住八张', '只漏了一张'], unit: '分', unlock: 'flag.x_yanmen_done' },
    x_ym_zhan: { title: '展卷', place: 'luoyang', scene: 'x_changgu', variant: null, at: 'h_in', time: 'dusk', weather: 'none', desc: '韩愈困得睁不开眼。照着他眼睛走的快慢，把卷子放开。', stars: ['看完了', '只睡着一回', '一眼没闭'], unit: '分', unlock: 'flag.x_yanmen_done' },
  },
  roads: {
    x_yanmen_ri: { ch: 'x_yanmen', text: '那个洇了的字，你认作“日”。', hint: '有一个字，他自己也不认得。' }, x_yanmen_yue: { ch: 'x_yanmen', text: '那个洇了的字，你认作“月”。', hint: '有一个字，也可以认成另一个。' },
    x_yanmen_nian: { ch: 'x_yanmen', text: '她问那张写的什么。你照着念了。', hint: '她不识字，问你一张纸上写的什么。' }, x_yanmen_long: { ch: 'x_yanmen', text: '你说上头有一条龙。她点了七下。', hint: '那张纸，也可以不照着念。' }, x_yanmen_ta: { ch: 'x_yanmen', text: '你叫她去问他。她早问过了。', hint: '那张纸，也可以叫她去问别人。' },
    x_yanmen_hou: { ch: 'x_yanmen', text: '你告诉她一句他还没说的话。', hint: '第二回来，你知道的比头一回多。', hidden: true }, x_yanmen_ba: { ch: 'x_yanmen', text: '你把鼻子和眉毛挑给了他。', hint: '夜里挑纸条，不一定都要挑打仗的。', hidden: true }, x_yanmen_dou: { ch: 'x_yanmen', text: '你坐着没动，听见了豆子。', hint: '夜里，可以坐着，不动。', hidden: true },
    x_yanmen_hui: { ch: 'x_yanmen', text: '你提了那个名字。韩愈回头找笔。', hint: '门房把一个名字念了两遍。' },
  },
  memos: { x_yanmen_jiu: { who: 'limu', short: '罐底那张纸条，她收回去了', line: '“数到头了。煮了吧。”' } },
  cast: {
    lihe: { name: '李贺', model: M.he, portrait: 'lihe', alive: '790—816', side: 'yanmen', bio: '字长吉，家在福昌昌谷。瘦，两条眉毛连在一起，指甲长。写诗写得早，进士没有考成，做过三年奉礼郎。二十七岁。' },
    batong: { name: '巴童', model: M.tong, portrait: 'batong', side: 'yanmen', bio: '李贺的书童。鼻子大，李贺在诗里写过。他也在诗里回了嘴，那首也是李贺写的。' },
    limu: { name: '李母', model: M.mu, portrait: 'limu', side: 'yanmen', bio: '李贺的母亲。书上只留下她两三句话。不识字、数豆子，是本篇的虚构。' },
    menfang: { name: '门房', model: M.men, portrait: 'menfang', side: 'yanmen', bio: '管收卷子。记名字要念出声。' }, ym_lv: { name: '驴', model: M.lv, side: 'yanmen', bio: '天天饿。认得路。' },
  },
  codex: {
    x_ym_he: { title: '李贺是谁', type: '史', text: '生在贞元六年（790），唐朝宗室远支，家早就穷了。住在福昌县的昌谷，今天河南宜阳一带。元和年间到长安做过奉礼郎，管祭祀时喊礼，后来辞了。元和十一年（816）去世，二十七岁。', src: '两《唐书》李贺传（据通行转述，未核原书）；李贺《昌谷读书示巴童》等诗，核过《全唐诗》数据' },
    x_ym_nang: { title: '破锦囊', type: '疑', text: '李商隐写过一篇《李贺小传》，说他常带着一个小书童，骑一匹疲驴，背一只又古又破的锦囊，碰上想到的句子，就写下来投进袋里，晚上回家再凑成篇。李商隐出生时李贺还在，两人没有见过；他说这些是听李贺嫁到王家的姐姐讲的。往后扔、口袋有窟窿，是本篇的虚构。', src: '李商隐《李贺小传》（据陈长旭文引录，未核全文）' },
    x_ym_ou: { title: '呕出心来', type: '疑', text: '《李贺小传》说，晚上母亲叫使女把锦囊里的东西倒出来，见写得太多，就说：“是儿要当呕出心乃已尔。”意思是，这孩子非得把心吐出来才肯停。有的本子作“始已尔”。“呕心”这个词，一多半是从这儿来的。', src: '李商隐《李贺小传》（据引录，两种字句都见过，未核原书）' },
    x_ym_batong: { title: '巴童和他的鼻子', type: '史', text: '李贺有一首《昌谷读书示巴童》，又替巴童写了一首《巴童答》。答诗说：“巨鼻宜山褐，庞眉入苦吟。非君唱乐府，谁识怨秋深。”巨鼻说的是巴童，庞眉说的是李贺自己。主仆两个，一人一句。扭了脚，是本篇的虚构。', src: '两首都核过《全唐诗》数据' },
    x_ym_riyue: { title: '甲光向日，甲光向月', type: '疑', text: '《全唐诗》里这首诗收了两回：李贺集里是“向日”，《相和歌辞》里是“向月”。有人考证，早的几种李贺集刻本多作“月”，《文苑英华》作“日”。据说王安石笑过：黑云都压城了，哪来的日光？后来明清人替李贺说话，说亲眼见过黑云底下漏出太阳。两边都有人信。认字的是我，这一条是本篇的虚构。', src: '两处文字核过《全唐诗》数据；版本情况见李博《“甲光向日金鳞开”辨》，未核各本原书；王安石一条据通行转述，未核' },
    x_ym_nian: { title: '哪一年写的', type: '疑', text: '没有定论。一说在元和二、三年以前，李贺带着它去见韩愈；一说元和四年，写的是当时北方用兵；一说元和九年，写朝廷派兵平雁门的乱事。本作用头一说。诗题是乐府旧题，不必真有一位雁门太守，也不必真去过雁门。', src: '各说据田恩铭文转述，未核各家年谱' },
    x_ym_jiedai: { title: '解了的带子', type: '疑', text: '故事说，韩愈做国子博士、分司洛阳时，李贺拿诗去见他。韩愈送客回来，极困。门人递上卷子，他一边解衣带一边读，头一篇就是《雁门太守行》。读了两句，又把带子系上，马上叫人请他进来。他听见的是末两句、末尾空着一行、系错了孔，是本篇的虚构。', src: '《太平广记》卷一百七十“韩愈”条（中国哲学书电子化计划），注出《云溪友议》，明钞本作《幽闲鼓吹》；两部原书都没有核' },
    x_ym_di: { title: '三个不挨着的地方', type: '史', text: '雁门在今天山西北边。易水在河北，有人在那儿唱过“风萧萧”。黄金台相传是燕昭王招人才的台子，也在河北。塞上的紫土，古人拿来解释“紫塞”。一首诗里全放在一块儿，因为他要的不是地图。路上的城墙、鱼、酒旗、鼓，是本篇的虚构。', src: '地名据通行注本转述，未逐条核原书；对应的赶集路为本作虚构' },
    x_ym_hui: { title: '晋和进', type: '史', text: '李贺的父亲名叫晋肃。“晋”和“进士”的“进”同音，有人就说，做儿子的该避讳，不能去考进士。韩愈写了一篇《讳辩》替他争：“父名晋肃，子不得举进士；若父名仁，子不得为人乎？”道理讲得很清楚。李贺还是没有考成。门房和那天晚上的话，是本篇的虚构。', src: '韩愈《讳辩》（据通行文本，未核原书）；是哪一年的事，说法不一' },
    x_ym_bailou: { title: '他后来说的那一句', type: '疑', text: '《李贺小传》说，李贺快死的时候，大白天看见一个穿红衣的人，骑着红色的龙，来召他，说天帝盖成了一座白玉楼，请他去写文章。他下床叩头，说母亲老了，又病着，不愿意去。来人说，天上不苦。他一个人哭了，旁边的人都看见。过了一会儿，气就断了。', src: '李商隐《李贺小传》，取大意，未核原句' },
    x_ym_dou: { title: '豆子和那张纸', type: '演', text: '母亲不识字、一张纸放一颗豆子、抽走“为君死”那一句、最后煮了粥，都是本篇的虚构。书上没有写她看不看得懂。书上只写，她看见倒出来的纸太多了。', src: '本作虚构' },
  },
  poems: { x_yanmen: { title: '雁门太守行', author: '李贺', year: '约元和三年（808）以前，说法不一', en_title: 'Song of the Governor of Yanmen', side: 'yanmen', lines: POEM, en: ['Black clouds press the city; the city is about to break.', 'Armour turns to the sun: golden scales open.', 'The sound of horns fills a sky the colour of autumn;', 'on the frontier, rouge earth sets into night purple.', 'Red banners, half furled, come down to the Yi River;', 'the frost is heavy, the drums are cold, the sound won’t rise.', 'To answer what my lord meant by the Golden Terrace,', 'I take up my Jade Dragon and will die for him.'], fact: '“向日”，《全唐诗》所收《相和歌辞》作“向月”；“燕脂”作“燕支”。写作年份至少有三说。正文和《全唐诗》李贺集逐字相同，纸本异文没有核。', lie: '“为君死”写好的那天，那个君还没有。头一个问“哪个君”的，是他母亲。' } },
  cards: {
    x_heiyun: { name: '压着县城的黑云', cat: 'tian', mood: 'qi', ch: 'x', side: 'yanmen', desc: '城很小，云很大。底下有一竿子鱼，正在发光。' },
    x_ym_ren: { name: '天上掉下来一个人', cat: 'ren', mood: 'qi', ch: 'x', side: 'yanmen', desc: '脚朝上。她数过，一颗。' },
    x_ym_shi: { name: '没下霜的柿子', cat: 'mu', mood: 'jing', ch: 'x', side: 'yanmen', desc: '涩的。得等。' },
  },
};
