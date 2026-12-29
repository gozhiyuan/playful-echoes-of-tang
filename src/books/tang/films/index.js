// 影阁的片单：每部诗影的故事版 / 深度讲解，和按存档拼成的“我的故事”。新的一本书提供同样形状的 films 即可。
const F = import.meta.glob('./[cx]*_*.js');
const byId = {}; for (const [k, load] of Object.entries(F)) { const id = k.slice(2, -3); byId[id] = { load: async () => (await load()).default }; }
// 有哪些版本（不必先把稿子下载下来）
export const HAVE = { c5_chunwang: ['story'], c7_wenyue: ['story'], x_huixiang: ['story'], x_weicheng: ['story'], c1_lushan: ['story'], c2_yuexia: ['story'], c3_luzhai: ['story'], c4_jiangjinjiu: ['story'], c6_baidi: ['story', 'doc'] };
for (const [id, l] of Object.entries(HAVE)) if (byId[id]) for (const m of l) byId[id][m] = true;
// 存档 → 拍片要用的摘要。名字、诗句只上画面，不念出来
// c4b、c6b 是两章外篇，没有自己的诗影：走完那一章就有
const CH = ['c0', 'c1_lushan', 'c2_yuexia', 'c3_luzhai', 'c4_jiangjinjiu', 'c4b', 'c5_chunwang', 'c6_baidi', 'c6b', 'c7_wenyue', 'c8'], NO = (id) => id.match(/^c(\d+b?)/)[1], SOLO = { c4b: 'tm_done', c6b: 'w8_autumn' }, names = { c0: '序章', c4b: '天姥', c6b: '客秦州', c8: '尾声' };
export function stateOf(s) {
  if (!s?.chapter && !s?.endings?.length) return null; const n = +String(s.chapter || 'ch0').match(/\d+/)?.[0] || 0, F = s.flags || {};
  return { name: (s.player?.name || '').trim(), body: s.player?.body || 'm', hero: `player_${s.player?.body || 'm'}`, flags: F, ch: n, endings: s.endings || [], cines: s.cines || [], word: F.xiaoman_word || '月', verses: Object.fromEntries((s.myPoems || []).map((p) => [p.ch, p])) };
}
const has = (id, st) => st && (id === 'c0' ? st.ch > 0 : id === 'c8' ? st.endings.length > 0 : SOLO[id] ? !!st.flags[SOLO[id]] : CH.includes(id) && st.cines.includes(id));
const deep = (x, f) => typeof x === 'string' ? f(x) : Array.isArray(x) ? x.map((y) => deep(y, f)) : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, deep(v, f)])) : x;
async function journey(id, st) {
  const J = (await import('./_journey.js')).default[id], n = NO(id), q = st.verses['ch' + n]; let beats = J.beats.filter((b) => !b.if || b.if(st.flags, st)).map((b) => b.word ? { ...b, shots: deep(b.shots, (s) => s.replace('{word}', st.word)) } : b);
  const L = (q?.lines || (q?.text ? String(q.text).split(/[，。！？\n]/) : [])).map((x) => (typeof x === 'string' ? x : x.text || '').trim()).filter(Boolean).slice(0, 4); // 斗诗席上自己得的句子
  if (L.length) { const i = beats.findIndex((b) => b.poem); beats.splice(i < 0 ? beats.length : i + 1, 0, { hold: 2.2 + L.length * 1.1, tag: '演', tagZh: '我的句子', tagEn: 'My own lines', shots: [{ verse: { lines: L, by: st.name || '无名' } }] }); }
  return { ...J, beats, cine: names[id] ? null : id, narr: 'journey_' + id, hero: st.hero + (/^[018]$/.test(n) ? '' : '_tang'), noEnd: id === 'c0', title: { c8: ['梦回大唐', 'Echoes of Tang'], c4b: ['天姥', 'Mount Tianmu'], c6b: ['客秦州', 'A Guest in Qinzhou'] }[id] };
}
/** 整部电影：走到过的各章，前后接成一部 */
const movie = (st) => CH.filter((id) => has(id, st));
// 换一种配乐
const scores = [['title', '琴'], ['wangchuan', '空山'], ['lushan', '云瀑'], ['gorge', '江行'], ['changan', '灯市'], ['caishi', '江月'], ['ruin', '荒城']];
// 封面取诗影里的哪一秒
const cover = { c0_open: 18.6, c1_lushan: 41, c2_yuexia: 41, c3_luzhai: 31.3, c4_jiangjinjiu: 39.2, c5_chunwang: 19.5, c6_baidi: 19.4, c7_wenyue: 95.5, x_huixiang: 20, x_weicheng: 20 };
export default { scores, cover, names, byId, stateOf, journeyOf: has, journey, movie, movieTitle: ['梦回大唐 · 我的电影', 'Echoes of Tang: The Movie'] };
