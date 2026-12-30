// 外传 · 筹边楼（薛涛）。造纸从捣到染到晒，三百多人和三百多匹马，一座刚盖好的楼。史、疑、演的分界写在 codex 里；一页纸的设计见 docs/V2/x_xuetao.md。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
import { onFlags } from '../_kit.js';
import { sheet, thTex, unpack, DYE } from './fx.js';
const M = { xue: 'xt_xue', boy: 'xt_boy', niu: 'xt_niu', li: 'xt_li', ma: 'x_horse_xt' };   // 换人只改这里；大像另有其人（face），图没到就不摆
const POEM = ['平临云鸟八窗秋', '壮压西川四十州', '诸将莫贪羌族马', '最高层处见边头'];
async function setup(w, g) {
  const S = w.xt, T = w.THREE, api = (w.api ||= {}), F = () => g.state.flags, [TX, TZ] = S.LAY.tower, FY = S.LAY.floorY, { crowd } = await import('../../../../engine/crowd.js');
  document.fonts?.load('60px "EOT Brush"', POEM.join('')).catch(() => 0);
  const at = (x, z, d, act, type, e = {}) => [TX + x, TZ + z, d, false, { type, act, y: FY, fix: true, exact: true, ...e }];
  const guests = crowd(w, { seed: 6, lanterns: 0, stand: [at(-1.2, -3.3, 20, 'fold', 'gent', { name: '圆脸的大人' }), at(-2.6, -3.5, 40, 'chat', 'gent', { name: '瘦大人' }), at(3.9, 1.2, 260, 'fold', 'gent'), at(4.1, -.6, 270, 'fold', 'elder'), at(1.1, 3.6, 200, 'listen', 'gent'), at(-1.6, 3.7, 150, 'fold', 'scholar'), at(4.6, -3.4, 300, 'guard', 'guard'), at(-4.6, 3.4, 130, 'guard', 'guard')] });
  // 她在楼上写的那一张
  const cv = document.createElement('canvas'); cv.width = 420; cv.height = 300; const tx = new T.CanvasTexture(cv), pap = sheet({ w: .84, h: .6, seed: 4, tr: .3 }), ink = new T.Mesh(new T.PlaneGeometry(.8, .57), w.paintMat({ map: tx, transparent: true, line: 0, wash: .1 })); pap.m.rotation.x = -Math.PI / 2; pap.m.position.set(TX - .75, FY + .775, TZ + .06); ink.position.z = .006; ink.renderOrder = 4; pap.m.add(ink); pap.m.visible = false; w.add(pap.m); let wrote = 0;
  const draw = (n, k = 1) => { const c = cv.getContext('2d'); c.clearRect(0, 0, 420, 300); c.fillStyle = '#231d1b'; c.font = '37px "EOT Brush","EOT Kai",serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; for (let i = 0; i < n; i++) { const s = POEM[i], m = i === n - 1 ? Math.ceil(s.length * k) : s.length; for (let j = 0; j < m; j++) c.fillText(s[j], 362 - i * 98, 34 + j * 39); } tx.needsUpdate = true; };
  api.pu = () => { const f = F(); pap.u.uAmt.value = f.xt_amt ?? .5; const m = unpack(f.xt_map); if (m) { pap.u.uTh.value = thTex().put(m.map((v) => v * .5 + .45)); pap.u.uHas.value = 1; } pap.u.uHole.value.set(.0, 1, f.xt_torn ? .1 : 0); pap.m.visible = true; wrote = 0; draw(0); };
  api.xie = (G, n) => new Promise((r) => { n = +n; if (!pap.m.visible) api.pu(); wrote = n; if (g.fast) { draw(n); r(); return; } let t = 0, last = 0; const f = (dt) => { t += dt; const k = Math.min(1, t / 1.9), c = Math.ceil(k * 7); if (c !== last) { last = c; g.audio.sfx('brush', .35); draw(n, k); } if (k >= 1) { g.ticks.delete(f); r(); } }; g.ticks.add(f); });
  api.floor = () => { F().xt_fl = 1; S.floor.m.visible = false; };
  api.mie = () => { S.flameOff = 1; g.audio.sfx('page', .2); };
  api.miao = (G, p) => { const c = g.cat; if (!c) return; const q = w.points[p]; S.awake = 1; S.nap = 0; c.scripted = false; c.setPose('sit'); c.stop?.(); c.pos.set(q.x, w.heightAt(q.x, q.z), q.z); c.g.visible = true; g.audio.sfx('cat', .5); };
  api.mise = (G) => { G.sync(true); };
  api.boygone = () => { const b = g.actor('qboy'); if (b) b.g.visible = false; };
  // 马嘴里叼的那半张纸：跟着下巴动，嚼一口短一截
  api.zhizui = (on) => { const m = g.actor('ma'), b = m?.bone('jaw'); if (S.zui) { S.zui.removeFromParent(); S.zui = null; } if (on === 'off' || !b) { m?.setPose('idle'); return; } const h = S.zui = sheet({ w: .17, h: .22, seed: 3, sway: .02 }).m; h.position.set(.035, -.28, .235); h.rotation.set(.4, .9, .15); b.add(h); m.setPose('eat'); };
  api.mazou = () => { const m = g.actor('ma'), n = w.points.gate; if (m) m.walk([[-6, 3], [n.x, n.z]]).then(() => { m.g.visible = false; }).catch(() => 0); };
  api.fang = () => { S.bars.visible = false; S.herd.run(); S.fanged = 1; if (g.fast) return; const s = g.stage; let t = 0; const f = (dt) => { t += dt; if (t > 9) g.ticks.delete(f); w.shake = Math.max(w.shake || 0, g.settings.shake ? .02 : 0); }; g.ticks.add(f); g.audio.sfx('horse', .5); g.audio.sfx('drum', .35, .7); setTimeout(() => g.audio.sfx('drum', .3, .8), 700); void s; };
  let seen = '';
  onFlags(w, g, (f) => {
    S.hour = f.xt_wei ? .98 : f.xt_lou ? .55 : f.xt_dawn ? .02 : f.xt_dusk ? .9 : f.xt_ran0 ? .66 : .42; S.dui = f.xt_dui && !f.xt_night || f.xt_wei ? 1 : 0; S.floor.m.visible = !f.xt_fl; S.lampOn = !!f.xt_wei; S.flameOff = !!f.xt_sat; S.smoke.visible = !!f.xt_lou && !f.xt_wei; S.prints.visible = !!f.xt_gone; S.door.rotation.y = f.xt_gone && !f.xt_lou ? -1.5 : 0; S.color(f.xt_ran ? f.xt_amt ?? .5 : 0);
    const line = !f.xt_dawn, wall = !f.xt_night; S.line.forEach((q, i) => { q.m.visible = line || !!f.xt_wei && i % 2 === 0; q.u.uAmt.value = f.xt_wei ? [.5, 0, .8, 0, .3][i] : [0, .12, 0, 0, .06][i]; if (f.xt_wei) q.u.uHole.value.set(0, 0, 0); }); S.wall.forEach((q, i) => { if (f.xt_dawn && !f.xt_lou) return; q.m.visible = wall && !f.xt_dawn; q.u.uCurl.value = wall ? [.1, .3, 0, .2, .4, .12][i] : 0; }); if (f.xt_lou) S.wall.forEach((q) => { q.m.visible = false; });
    S.cut.forEach((q) => { q.m.visible = !!f.xt_night && !f.xt_dawn || !!f.xt_wei; }); const up = !!f.xt_lou && !f.xt_wei; guests.set(up); if (!up) pap.m.visible = false; else if (f.xt_poem && !wrote) { api.pu(); draw(4); wrote = 4; } if (f.xt_wei) { S.herd.m.visible = false; S.bars.visible = false; }
    const k = f.xt_dui && !seen; if (k) seen = '1';
  });
  // 水碓没拔楔子以前，猫睡在碓头上；院子里走动带一点土
  w.onUpdate(() => { const c = g.cat, f = g.state.flags; if (c && !f.xt_dui && f.xt_met && !S.awake) { const p = w.points.cat; if (c.path) c.stop(); c.scripted = true; c.pos.set(p.x, p.y, p.z); c.g.visible = true; c.yaw = c.targetYaw = 1.7; if (c.basePose !== 'sleep') c.setPose('sleep'); S.nap = 1; } else if (c && S.nap) { S.nap = 0; c.scripted = false; c.setPose('sit'); } });
  S.mill.on = () => { const p = g.pl?.pos; if (!p || !g.audio.ctx || !g.playing) return; const d = Math.hypot(p.x + 11.6, p.z - 12); if (d < 30) g.audio.sfx('drum', .16 * (1 - d / 32), 1.5); };
}
const paperBg = (b, c = '#efe5cd') => b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], c, .75, 3);
addArt({
  x_furong(b) { const { g } = b; paperBg(b, '#e9e1cc'); g.lineCap = 'round'; g.strokeStyle = 'rgba(92,78,58,.9)'; g.lineWidth = 5; g.beginPath(); g.moveTo(60, 420); g.quadraticCurveTo(110, 300, 150, 90); g.stroke(); g.lineWidth = 3; for (const [x, y, u, v] of [[98, 310, 196, 262], [122, 224, 60, 176], [138, 150, 212, 116]]) { g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo((x + u) / 2, y - 14, u, v); g.stroke(); } const leaf = (x, y, a, s) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = 'rgba(94,128,92,.85)'; g.beginPath(); for (let i = 0; i < 5; i++) { const q = -1.2 + i * .6; g.moveTo(0, 0); g.quadraticCurveTo(Math.cos(q - .3) * s * .7, Math.sin(q - .3) * s * .7, Math.cos(q) * s, Math.sin(q) * s); g.quadraticCurveTo(Math.cos(q + .3) * s * .7, Math.sin(q + .3) * s * .7, 0, 0); } g.fill(); g.restore(); }; leaf(110, 268, .4, 44); leaf(86, 196, 2.6, 40); leaf(176, 128, .2, 38); leaf(84, 352, 2.8, 46); const fl = (x, y, s, c1, c2) => { for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) { const a = i * 1.047 + r * .5; g.fillStyle = r ? c2 : c1; g.beginPath(); g.ellipse(x + Math.cos(a) * s * (r ? .34 : .6), y + Math.sin(a) * s * (r ? .3 : .5), s * .46, s * .32, a, 0, 7); g.fill(); } g.fillStyle = '#d9ab45'; g.beginPath(); g.arc(x, y, s * .13, 0, 7); g.fill(); }; fl(212, 112, 42, '#fbf6ea', '#f1e4d2'); fl(58, 170, 46, '#efb3b6', '#e697a0'); fl(202, 256, 54, '#c22f4e', '#9d2440'); },
  x_baibian(b) { const { g } = b; paperBg(b, '#8d6f55'); g.save(); g.translate(150, 214); g.rotate(-.12); for (let i = 0; i < 13; i++) { const x = -62 + i * 10 + Math.sin(i * 2.3) * 4; g.save(); g.rotate(Math.sin(i * 1.7) * .035); g.fillStyle = i % 5 === 2 ? '#eec3c0' : ['#f6efdd', '#efe6d0', '#fbf6e8'][i % 3]; g.beginPath(); g.moveTo(x, -170 + (i * 13) % 22); g.quadraticCurveTo(x + 5 * Math.sin(i), 0, x + 2, 168 - (i * 17) % 26); g.lineTo(x + 11, 168 - (i * 17) % 26); g.quadraticCurveTo(x + 11 + 5 * Math.sin(i), 0, x + 10, -170 + (i * 13) % 22); g.fill(); g.strokeStyle = 'rgba(90,70,50,.28)'; g.lineWidth = 1; g.stroke(); g.restore(); } g.strokeStyle = '#a8322a'; g.lineWidth = 6; g.beginPath(); g.moveTo(-72, 10); g.quadraticCurveTo(0, 24, 78, 6); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(6, 18); g.quadraticCurveTo(30, 52, 18, 84); g.moveTo(6, 18); g.quadraticCurveTo(-18, 46, -10, 76); g.stroke(); g.restore(); },
  x_dengcao(b) { const { g } = b; paperBg(b, '#2f3a52'); b.soft(b.blob(150, 200, 120, 110, .3), '#e9a856', .75, 36); g.fillStyle = 'rgba(28,26,34,.9)'; g.beginPath(); g.moveTo(10, 130); g.lineTo(150, 58); g.lineTo(290, 130); g.lineTo(276, 142); g.lineTo(24, 142); g.fill(); g.fillRect(40, 140, 10, 200); g.fillRect(250, 140, 10, 200); g.fillStyle = '#6b543e'; g.fillRect(78, 292, 150, 54); g.fillStyle = '#efe6cd'; g.beginPath(); g.ellipse(153, 292, 72, 11, 0, 0, 7); g.fill(); g.fillStyle = '#ffd98e'; g.beginPath(); g.ellipse(196, 178, 13, 17, 0, 0, 7); g.fill(); b.figure(116, 296, 1.05, { robe: '#54616e' }); g.fillStyle = 'rgba(24,26,36,.9)'; g.fillRect(0, 344, 300, 76); },
});
// 手里拿得住的纸：微微弯着，有个厚度
const paper = (T, N, w, h, c, q = .16) => { const g = new T.BoxGeometry(w, .004, h, 10, 1, 4), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setY(i, p.getY(i) - (p.getX(i) / w) ** 2 * w * q + Math.sin(p.getZ(i) * 13) * .004); g.computeVertexNormals(); return N.mesh([N.part(g, { color: c, jitter: .04 })]); };
// 抄纸的帘子：竹丝编的，四边有框；shi = 帘上挂着一层浆
const lian = (T, N, shi) => N.mesh([...[-1, 1].flatMap((s) => [N.box(.66, .024, .024, { color: '#8a6a48', pos: [0, 0, s * .22] }), N.box(.024, .024, .44, { color: '#8a6a48', pos: [s * .32, 0, 0] })]), ...[...Array(15)].map((_, i) => N.box(.62, .006, .017, { color: i % 2 ? '#c2a870' : '#b39a63', pos: [0, 0, -.196 + i * .028] })), ...(shi ? [N.box(.58, .006, .4, { color: '#ede5cc', pos: [0, .01, 0], jitter: .06 })] : [])]);
const D = '!flag.xt_dusk', NI = 'flag.xt_night && !flag.xt_dawn', LOU = 'flag.xt_lou && !flag.xt_wei', DA = 'flag.xt_dawn && !flag.xt_lou';
export default {
  id: 'xuetao', title: '筹边楼', poet: '薛涛', year: '大和五年（831）秋', place: 'chengdu', unlock: 'reach.ch5', lead: { ch: 'ch6b', hear: '有人劝杜甫去成都，说浣花溪的纸好。', miss: '杜甫差点去了成都。你没问，他也没说。' }, back: { road: 'x_xuetao_bian', text: '她裁给你的那条边，还在你袖子里。' }, card: 'x_furong',
  blurb: '溪水是红的。有个老太太在裁纸，叫你别踩。她明天要去楼上，写一首好看的诗。', models: M,
  props: {
    x_dazhi: (T, N) => paper(T, N, .62, .46, '#f3ebd6'), x_zhi: (T, N) => paper(T, N, .4, .28, '#f3ebd6'), x_hong: (T, N) => paper(T, N, .34, .24, '#cf5a6d', .05), x_dan: (T, N) => paper(T, N, .34, .24, '#ecc9c4', .05), x_shen: (T, N) => paper(T, N, .34, .24, '#a5233f', .05),
    x_bian: (T, N) => N.mesh([...Array(7)].map((_, i) => N.box(.011, .004, .3 + (i * 5 % 3) * .02, { color: i % 5 === 2 ? '#eec3c0' : '#f4ecd8', pos: [(i - 3) * .008, (i % 3) * .005, (i * 7 % 4) * .008], rot: [0, (i % 3 - 1) * .05, 0] })).concat([N.box(.064, .02, .012, { color: '#a8322a', pos: [0, .004, 0] })])),
    x_lian: (T, N) => lian(T, N), x_lianshi: (T, N) => lian(T, N, 1),
    x_xie: (T, N) => N.mesh([N.part(new T.CylinderGeometry(.035, .016, .26, 6), { color: '#b08a5e', scale: [1, 1, .7], jitter: .15 })]),
    x_liao: (T, N) => N.mesh([N.ball(.075, { color: '#e9e0c6', scale: [1.2, .7, 1], jitter: .3 }, 2), N.ball(.05, { color: '#f2ead4', pos: [.05, .03, .02], scale: [1, .7, 1], jitter: .3 }, 2)]),
    x_hua: (T, N) => N.mesh([N.cyl(.005, .006, .24, { color: '#6d7a52', pos: [0, -.06, 0] }, 5), ...[0, 1, 2, 3, 4, 5].map((i) => N.ball(.03, { color: i % 2 ? '#d9647a' : '#e27f90', pos: [Math.cos(i * 1.047) * .034, .07, Math.sin(i * 1.047) * .034], scale: [1, .5, 1] }, 1)), N.ball(.014, { color: '#d9ab45', pos: [0, .086, 0] }, 1), N.box(.06, .006, .04, { color: '#6f8f5c', pos: [.035, .0, .01], rot: [0, .4, .3] })]),
  },
  scenes: { x_huanhua: () => import('./scene.js') },
  def: {
    id: 'xuetao', no: '外传', title: '筹边楼', sub: '大和五年 · 秋 · 成都浣花溪', scene: 'x_huanhua', variant: null, spawn: 'start', time: 'day', weather: 'none', music: 'none', story, start: 'xt_start', setup, models: Object.values(M), cat: true,
    v2: {
      cg: { x_xt_song: { art: 'cg/x_xt_song', focus: [.5, .5], focusP: [.44, .5, .7], how: 'pull' }, x_xt_ma: { art: 'cg/x_xt_ma', focus: [.55, .55], focusP: [.2, .5, .7], how: 'push' }, x_xt_ying: { art: 'cg/x_xt_ying', focus: [.5, .45], focusP: [.4, .5, .6], how: 'still' } },
      sound: ({ w, p, st }) => { const f = st.flags, up = f.xt_lou && !f.xt_wei, n = f.xt_night && !f.xt_dawn, dawn = f.xt_dawn && !f.xt_lou, dz = p ? Math.abs(p.z - 16) : 20; return { amb: { stream: up ? 0 : Math.max(.08, .55 - dz * .018) * (dawn ? .5 : 1), birds: up || n || dawn ? 0 : .3, bamboo: up ? 0 : .16, cricket: n ? .4 : 0, grass_birds: dawn ? .12 : 0, wind_cloth: up ? .34 : 0 }, mus: f.xt_end ? ['kongshan', { base: .55, light: .4 }] : f.xt_wei ? ['kongshan', { base: .4 }] : f.xt_poem && up ? ['kongshan', { base: .5 }] : null }; } },
    actors: [
      { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'xue_b', if: 'flag.xt_met && !flag.xt_cao', talk: 'xt_xue_n' }, { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'cao_xue', if: 'flag.xt_cao && !flag.xt_boy', talk: 'xt_xue_n' }, { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'ran_xue', if: `flag.xt_boy && ${D}`, talk: 'xt_xue_n' }, { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'ying_xue', if: 'flag.xt_dusk && !flag.xt_night' }, { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'desk_xue', if: 'flag.xt_night && !flag.xt_lou' /* 天亮了也还在屋里：xt_after 她从屋里出来 */ }, { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'lou_an', if: LOU }, { id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'wei_xue', if: 'flag.xt_wei', talk: 'xt_xue_n' },
      { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'hay', if: 'flag.xt_boy && !flag.xt_ran0', talk: 'xt_boy_n' }, { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'ran_boy', if: `flag.xt_ran0 && ${D}`, talk: 'xt_boy_n' }, { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'ying_boy', pose: 'crouch', if: 'flag.xt_dusk && !flag.xt_night' }, { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'boy_vat', if: NI }, { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'boy_vat', if: `${DA} && flag.xt_hushed` }, { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'qiang_b', if: `${DA} && flag.xt_back` }, { id: 'qboy', name: '少年', model: M.boy, face: 'qboy', at: 'boy_vat', if: 'flag.xt_wei', talk: 'xt_boy_n' },
      { id: 'ma', name: '马', model: M.ma, at: 'hay_ma', if: 'flag.xt_boy && !flag.xt_ran0' }, { id: 'ma', name: '马', model: M.ma, at: 'ran_ma', if: `flag.xt_ran0 && ${D}` }, { id: 'ma', name: '马', model: M.ma, at: 'ying_ma', if: 'flag.xt_dusk && !flag.xt_night' }, { id: 'ma', name: '马', model: M.ma, at: 'qiang_ma', if: 'flag.xt_night && !flag.xt_lou && !flag.xt_seen && !flag.xt_gone' },
      { id: 'niu', name: '牛虞候', model: M.niu, face: 'niuyuhou', at: 'niu', if: 'flag.xt_dusk && !flag.xt_night' }, { id: 'niu', name: '牛虞候', model: M.niu, face: 'niuyuhou', at: 'lou_niu', if: LOU }, { id: 'deyu', name: '李德裕', model: M.li, face: 'lideyu', at: 'lou_li', if: LOU },
    ],
    props: [
      { id: 'xt_xiezi', at: 'xie', if: '!flag.xt_dui', model: 'x_xie', rot: 20 }, { id: 'xt_dao', at: 'xue/R', if: 'flag.xt_met && !flag.xt_cao', model: 'knife' }, { id: 'xt_dao2', at: 'xue/R', if: 'flag.xt_night && !flag.xt_dawn', model: 'knife' },
      { id: 'xt_ce', at: 'niu/L', if: 'flag.xt_dusk && !flag.xt_night', model: 'book' }, { id: 'xt_lianz', at: 'qboy/R', if: 'flag.xt_night && !flag.xt_dawn || flag.xt_wei', model: 'x_lian' },
    ],
    hotspots: [
      { id: 'floor', at: 'floor', r: 2.2, label: '进院子', node: 'xt_meet', if: '!flag.xt_met', auto: true }, { id: 'dui', at: 'dui', r: 2.6, label: '水碓', node: 'xt_dui_n', if: 'flag.xt_met && !flag.xt_dui' }, { id: 'ran', at: 'ran', r: 2.2, label: '染缸', node: 'xt_ran_n', if: 'flag.xt_boy && !flag.xt_ran0', pri: -.5 },
      { id: 'leave', at: 'wai', r: 2.4, label: '走了', node: 'xt_leave', if: 'flag.xt_end' }, { id: 'sit', at: 'bank', r: 1.8, label: '坐一会儿', node: 'xt_sit', if: 'flag.xt_end && !flag.xt_sat' },
    ],
    gazes: [],
    goals: [
      { if: '!flag.xt_met', text: '溪水是红的。往上游走走看', at: 'floor' }, { if: '!flag.xt_dui', text: '水碓停了三天。在溪边，去看看', at: 'dui' }, { if: 'flag.xt_boy && !flag.xt_ran0', text: '染缸在院子当中', at: 'ran' }, { if: 'flag.xt_end', text: '门在东边。不急着走', at: 'wai' },   // 天亮以后没有目标：是故意的
    ],
    sides: [],
  },
  modes: { x_chao: () => import('./chao.js'), x_ran: () => import('./ran.js'), x_ying: () => import('./ying.js'), x_qiang: () => import('./qiang.js'), x_kan: () => import('./kan.js') },
  trials: {
    x_chao: { title: '抄纸', place: 'chengdu', scene: 'x_huanhua', variant: null, at: 'cao', time: 'day', weather: 'none', desc: '一帘水，十来秒漏干。哪边薄，就让水往哪边走。', stars: ['抄成了', '能写字', '平的'], unit: '分', unlock: 'flag.x_xuetao_done' },
    x_ran: { title: '芙蓉色', place: 'chengdu', scene: 'x_huanhua', variant: null, at: 'ran', time: 'day', weather: 'none', desc: '湿的时候深，干了就淡。照着那朵花，染一张纸。', stars: ['染上了', '差不多', '分不出来'], unit: '分', unlock: 'flag.x_xuetao_done' },
    x_ying: { title: '影子', place: 'chengdu', scene: 'x_huanhua', variant: null, at: 'ying', time: 'dusk', weather: 'none', desc: '夕阳底下，纸是一块幕。别让他看见马的脖子。', stars: ['藏住了', '他只问了一句', '他什么也没看见'], unit: '分', unlock: 'flag.x_xuetao_done', actors: [{ id: 'xue', name: '薛涛', model: M.xue, face: 'xuetao', at: 'ying_xue' }, { id: 'niu', name: '牛虞候', model: M.niu, face: 'niuyuhou', at: 'niu' }, { id: 'ma', name: '马', model: M.ma, at: 'ying_ma' }] },
  },
  roads: {
    x_xuetao_cang: { ch: 'x_xuetao', text: '马藏住了。牛虞候说，今天的光真晃眼。', hint: '夕阳底下，纸是一块幕。' }, x_xuetao_diu: { ch: 'x_xuetao', text: '马叫人牵走了。少年说，它不吃豆子。', hint: '马没藏住的话。' },
    x_xuetao_zhi: { ch: 'x_xuetao', text: '你问她纸为什么这么小。', hint: '夜里裁纸，可以问问纸。' }, x_xuetao_yuan: { ch: 'x_xuetao', text: '你问了元稹。你是第十二拨。', hint: '夜里裁纸，可以问一件人人都问的事。' }, x_xuetao_ma: { ch: 'x_xuetao', text: '你没有问，她自己说了松州路上那匹马。', hint: '夜里裁纸，也可以压着尺子，不说话。' },
    x_xuetao_shuo: { ch: 'x_xuetao', text: '你告诉了少年。他舅舅说，不认得。', hint: '那道旨意，可以告诉他。' }, x_xuetao_bushuo: { ch: 'x_xuetao', text: '你没有告诉他。他抄了十五张。', hint: '那道旨意，可以先不告诉他。' },
    x_xuetao_kan: { ch: 'x_xuetao', text: '你替她从楼上往西看了一回。', hint: '她眼睛不好。' }, x_xuetao_bian: { ch: 'x_xuetao', text: '你把明天的白边拿给她看。', hint: '第二回来，身上带着东西。', hidden: true },
    x_xuetao_deng: { ch: 'x_xuetao', text: '六张纸，你一张也没有揭。它们自己下来了。', hint: '天亮的时候，可以什么也不做。', hidden: true }, x_xuetao_zuo: { ch: 'x_xuetao', text: '你在溪边坐到只剩一盏灯。', hint: '走以前，溪边有块石头。', hidden: true },
  },
  memos: {
    x_xuetao_ma: { who: 'xue', short: '你压着尺子，没有问', line: '“你没问，我才说的。问的人，我给点心。”' }, x_xuetao_bian: { who: 'xue', short: '她给了你一捆白边', line: '“我的，别补。”' }, x_xuetao_huan: { who: 'xue', short: '第三句，她还了一匹马', line: '“我骑过，我还了。你知道就行。”' }, x_xuetao_cai: { who: 'xue', short: '她托你裁掉后来的人补上的', line: '“见着了，替我裁掉。别手软。”' },
    x_xuetao_shuo: { who: 'qboy', short: '你把旨意告诉了他', line: '“你那天的脸，比话说得清楚。”' }, x_xuetao_bushuo: { who: 'qboy', short: '你走到柱子跟前，又回去了', line: '“你走路声音很大。我数到柱子那儿，你就回去了。”' },
  },
  cast: {
    x_xt_g1: { name: '圆脸的大人', side: 'xuetao', bio: '要有云，有鸟。' }, x_xt_g2: { name: '瘦大人', side: 'xuetao', bio: '要壮。' }, x_xt_ke: { name: '来客', side: 'xuetao', bio: '第十二位。带了点心。' },
    xue: { name: '薛涛', model: M.xue, portrait: 'xuetao', alive: '约768—832', side: 'xuetao', bio: '字洪度，长安人，随父亲到了蜀地，在成都过了一辈子。写诗，造小笺。前后十来位西川节度使和她有诗来往。她的生平，多半是后来的人在笔记里写的，彼此对不上。' },
    qboy: { name: '少年', model: M.boy, portrait: 'qboy', side: 'xuetao', bio: '维州来的羌人。家里擀毡。头一帘纸就是平的。' }, ma: { name: '马', model: M.ma, side: 'xuetao', bio: '吃纸。不吃豆子。认得路。' },
    niu: { name: '牛虞候', model: M.niu, portrait: 'niuyuhou', side: 'xuetao', bio: '管点数的。有时候数不清。' }, deyu: { name: '李德裕', model: M.li, portrait: 'lideyu', alive: '787—850', side: 'xuetao', bio: '赵郡人，做过两回宰相。大和四年到西川，修楼，画地图，练兵，跟南诏要人。维州的事他争了一辈子，十二年后还在上表。' },
  },
  codex: {
    x_xt_ren: { title: '薛涛是谁', type: '疑', text: '能站住的是她的诗，和当时人写给她的诗。生年有几种推法，卒年通行说是大和六年（832）。她死后，李德裕写过一首哀悼的诗，刘禹锡和了，题目还在。王建管她叫“女校书”；韦皋或武元衡奏请她做校书郎的事，两种说法对不上，多半没有成。入乐籍、晚年穿道装一类的事，出自后来的笔记。', src: '刘禹锡《和西川李尚书伤孔雀及薛涛之什》、王建《寄蜀中薛涛校书》，核过《全唐诗》数据；卒年据 CBDB；笔记部分据转述，未核原书' },
    x_xt_nanzhao: { title: '点着名带走的人', type: '史', text: '大和三年（829）冬，南诏攻入成都外郭，退兵时掳走了大批工匠和百姓，史书说有几万人，南诏的手工从此可以和蜀中相比。李德裕到任以后派人去要，放回来四千人上下。薛涛的坊里有四十二个人，“写诗的，下一个”，是编的。', src: '《旧唐书·李德裕传》《资治通鉴》卷二百四十四（据通行转述，未核原书）；维基百科“李德裕”条' },
    x_xt_zao: { title: '捣、抄、染、晒', type: '史', text: '把麻或树皮沤烂、煮透、捣成浆，用竹帘从水里捞起一层，叠起来压去水，再贴到墙上晒干。唐代益州的麻纸很有名，朝廷抄书就用它。水碓捣料在后来的造纸坊里常见；浣花溪边这一座，是照后来的样子做的。', src: '《唐六典》集贤院用益州麻纸（据转述）；《天工开物·杀青》所记为明代工序' },
    x_xt_jian: { title: '到底什么颜色', type: '疑', text: '说法很多。韦庄在成都讨过彩笺，诗里说溪水“泼成纸上猩猩色”，是红的。唐末的《资暇集》说是松花色，“命匠人狭小之”；元人《笺纸谱》说她只做深红一色；《天工开物》说用芙蓉皮和芙蓉花汁。“十色笺”又常被记在别人名下。芙蓉早上白、傍晚红是真的，照着花染纸是编的，用什么染料也不清楚。', src: '韦庄《乞彩笺歌》核过《全唐诗》数据；《资暇集》《笺纸谱》未核到原书，据通行转述；《天工开物》一条见新华、人民网等文章转引' },
    x_xt_chicun: { title: '多大一张', type: '疑', text: '没有一张公认的真品传下来，所以没人知道确切尺寸。只知道她嫌原来的纸大，叫匠人改小，刚好写一首短诗。“嫌人家对着白纸叹气”是编的。', src: '《资暇集》（据转述，未核原书）；《薛涛笺引领的文化风尚》（人民日报客户端）称原作已不可见' },
    x_xt_yuan: { title: '薛涛和元稹', type: '疑', text: '流传最广的故事说，元和四年（809）元稹出使东川，两人相恋。根子在晚唐范摅的《云溪友议》，隔了几十年，细节和行程有对不上的地方。元稹有一首《寄赠薛涛》，说别后隔着烟水。还有一首《寄旧诗》，在《全唐诗》里一回归她，一回归他，字差不了几个。两人是什么交情，今人意见不一。元稹死在大和五年（831）七月，武昌。她哭没哭，没有人知道。', src: '元稹《寄赠薛涛》、互见的《寄旧诗》两首，核过《全唐诗》数据；《云溪友议》据转述，未核原书' },
    x_xt_songzhou: { title: '罚去松州', type: '疑', text: '她有四首诗，题目写明是罚赴边地时作的，上给韦皋和武元衡。所以去过边地大致可信。其中一首偏偏写着“不敢向松州”。哪一年、为了什么、到底走到哪儿，说法不一。《十离诗》常被当成这时候的求情诗，但五代的《唐摭言》说作者是元稹幕中另一位薛书记。让马给她骑的羌人，是编的。', src: '薛涛《罚赴边有怀上韦令公二首》《罚赴边上武相公二首》《十离诗》，核过《全唐诗》数据；《唐摭言》据转述，未核原书' },
    x_xt_lou: { title: '筹边楼', type: '史', text: '李德裕到西川以后修的。据记载，左墙画通南诏的路，右墙画通吐蕃的路，山川、城寨、道里、人口都标上，他天天叫熟悉边事的老兵来问。楼的样子、漆没干，是编的；“八窗”见薛涛的诗。', src: '《新唐书·李德裕传》《资治通鉴》大和四年条（据通行转述，未核原书）' },
    x_xt_weizhou: { title: '维州的三百多人', type: '史', text: '大和五年（831），吐蕃维州守将悉怛谋带着部众投奔成都，李德裕收了城。宰相牛僧孺认为不该失信于吐蕃，朝廷下令：城还回去，人也送回去。送回去的人，在边境上被杀了。十二年后李德裕重提此事，说三百多条命，是带着枷押走的，将吏都哭了。悉怛谋追赠右卫将军。本作把几个月的事挤到了一天里。', src: '《资治通鉴》卷二百四十四（未核原文）、卷二百四十七会昌三年李德裕追论（核到检索摘录）' },
    x_xt_fang: { title: '马和少年', type: '演', text: '扣马、放马、躲在坊里的少年、说“不认得”的舅舅，都是编的。史书里没有写维州来的马后来在哪儿。有的只是诗里那一句：诸将莫贪羌族马。', src: '本作虚构' },
  },
  poems: { x_choubianlou: { title: '筹边楼', author: '薛涛', year: '大和五年（831）前后，据建楼时间推定', en_title: 'The Tower for Planning the Frontier', side: 'xuetao', lines: POEM, en: ['Level with clouds and birds, eight windows of autumn;', 'its grandeur weighs on Xichuan’s forty prefectures.', 'Generals, do not covet the horses of the Qiang:', 'from the topmost floor you can see the frontier’s edge.'], fact: '见《全唐诗》卷八百三。李德裕大和四年冬到西川后建楼，诗应作于此后；薛涛卒于大和六年前后，这多半是她最晚的作品之一。正文和《全唐诗》数据逐字相同，纸本异文没有核。', lie: '“最高层处见边头”，那天她没有看见。是我替她看的，她叫我别补。' } },
  cards: {
    x_furong: { name: '三色芙蓉', cat: 'mu', mood: 'qing', ch: 'x', side: 'xuetao', desc: '早上白，晌午粉，天黑以前红透。她把最后一种留在了纸上。' },
    x_baibian: { name: '一捆白边', cat: 'ren', mood: 'jing', ch: 'x', side: 'xuetao', desc: '她裁掉的。补别人的可以。' },
    x_dengcao: { name: '照着纸槽的灯', cat: 'ren', mood: 'jing', ch: 'x', side: 'xuetao', desc: '灭了一盏，还剩一盏。' },
  },
};
