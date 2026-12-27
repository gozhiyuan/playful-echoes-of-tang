// 剪辑表：把一部诗影变成 原诗版 / 讲解版 / 预告。只算时间，不碰画面；浏览器与离线渲染共用。
// 段 seg：{a,b 成片时间, s0,s1 片内时间, cut:'cut'|'dip', title}；字幕 cap：{a,b,zh,en,py,kind}；卡片 card：{a,b,type,…}；声轨 track：{url,at,off,dur,gain,loop,fi,fo,bus:'bed'|'voice'}
const A = 'assets/audio/';
export const MODES = { poem: '原诗版', explain: '讲解版', trailer: '预告' };
export const slug = (id) => id.replace(/^[a-z]\d?_/, '');
/** 句子切分（tools/audio/explain.py 里有同样的一份，改要一起改） */
export const sents = (s, en) => en ? s.match(/[^.!?]+[.!?]+["”’]?\s*/g)?.map((x) => x.trim()) || [s] : s.match(/[^。！？；]+[。！？；]+[”’]?/g) || [s];
/** 把一段旁白排成字幕：同语言按句对齐，另一种语言按字数摊开 */
function spread(clip, at, zh, en, lang) {
  const out = [], own = lang === 'en' ? 'en' : 'zh';
  const group = (arr, times, max) => { const g = []; arr.forEach((t, i) => { const l = g.at(-1), [a, b] = times[i]; if (l && (l.t + t).length <= max && l.t.length < max * .55) { l.t += (own === 'en' || / /.test(t) ? ' ' : '') + t; l.b = b; } else g.push({ t, a, b }); }); return g; };
  const prop = (arr, d) => { const L = arr.map((x) => x.length + 3), T = L.reduce((a, b) => a + b, 0); let c = 0; return L.map((l) => { const a = c / T * d; c += l; return [a, c / T * d]; }); };
  const mk = (txt, isEn) => { const a = sents(txt, isEn), same = (isEn ? 'en' : 'zh') === own && clip.s?.length === a.length; return group(a, same ? clip.s : prop(a, clip.dur), isEn ? 66 : 24); };
  for (const [k, txt] of [['zh', zh], ['en', en]]) { const g = mk(txt, k === 'en'); g.forEach((q, i) => out.push({ a: at + q.a, b: i < g.length - 1 ? at + g[i + 1].a - .04 : at + q.b + .5, [k]: q.t, kind: 'say', row: k })); }
  return out;
}
/** lang: 'zh'|'en'|'none' 旁白语言 */
export function plan({ id, mode, lang, tl, poem, script, narr, py, music }) {
  const D = tl.duration, L = tl.lines || [], P = { id, mode, segs: [], caps: [], cards: [], tracks: [], dark: !!script?.dark }; const cine = A + 'cine/' + id;
  const cap = (l, a, b) => ({ a, b, zh: poem.lines[l], en: poem.en[l], py: py?.[l], i: l, kind: 'verse' });
  if (mode === 'poem' || !script || !poem) {
    P.dur = D; P.segs.push({ a: 0, b: D, s0: 0, s1: D, title: true }); P.caps = null;
    if (lang === 'zh' || !poem) P.tracks.push({ url: cine + '.mp3', at: 0, off: 0, dur: D, gain: 1, bus: 'bed' }), P.premixed = true;
    else { P.tracks.push({ url: cine + '_b.mp3', at: 0, off: 0, dur: D, gain: 1, bus: 'bed' }); if (lang === 'en') P.tracks.push({ url: cine + '_ve.mp3', at: 0, off: 0, dur: D, gain: 1.15, bus: 'voice' }); else P.premixed = true; }
    return P;
  }
  let T = 0; const seg = (d, s0, s1, o = {}) => { P.segs.push({ a: T, b: T + d, s0: Math.max(0, s0), s1: Math.min(D - .02, s1), ...o }); T += d; };
  const speak = (l, at) => { const q = L.find((x) => x.i === l); if (lang === 'none') return; const en = lang === 'en', d = en ? (tl.en?.[l]?.[1] ?? q.end - q.start + .8) : q.end - q.start + .7; P.tracks.push({ url: cine + (en ? '_ve' : '_v') + '.mp3', at, off: Math.max(0, q.start - .06), dur: d + .1, gain: en ? 1.15 : 1.25, fi: .02, fo: .15, bus: 'voice' }); };
  const verse = (ls, o = {}) => { const a = L.find((x) => x.i === ls[0]), z = L.find((x) => x.i === ls.at(-1)), nx = L.find((x) => x.i === ls.at(-1) + 1), s0 = a.start - .5, s1 = Math.min(z.end + 1.1, nx ? nx.start - .35 : D - 1), t0 = T; for (const l of ls) { const q = L.find((x) => x.i === l), n = L.find((x) => x.i === l + 1); speak(l, t0 + q.start - s0 - .06); P.caps.push(cap(l, t0 + q.start - s0, t0 + Math.min(s1 - s0 - .1, l === ls.at(-1) ? 99 : n.start - s0 - .12))); } seg(s1 - s0, s0, s1, o); return [s0, s1]; };
  const cuts = script.trailer.cuts;
  if (mode === 'trailer') {
    const h = 2.7; P.cards.push({ a: 0, b: h, type: 'hook', zh: script.trailer.hook[0], en: script.trailer.hook[1] }); seg(h, cuts[0][0] - .01, cuts[0][0], { hold: true, blank: true });
    for (const [s, d, l] of cuts) { const t0 = T; if (l !== undefined) { const q = L.find((x) => x.i === l); speak(l, t0 + Math.max(0, q.start - s)); P.caps.push(cap(l, t0 + Math.max(.05, q.start - s), t0 + d - .05)); } seg(d, s, s + d, { cut: 'flash' }); }
    const e = 3.4, last = cuts.at(-1); P.cards.push({ a: T, b: T + e, type: 'end' }); seg(e, last[0] + last[1], last[0] + last[1] + e * .35, { cut: 'dip', under: true }); P.dur = T;
    P.tracks.push({ url: cine + '_b.mp3', at: 0, off: script.trailer.bed, dur: T, gain: 1, fi: .5, fo: 2.2, bus: 'bed' }); return P;
  }
  // —— 讲解版 ——
  const N = narr || { clips: {} }, clip = (k, zh) => N.clips?.[k] || { dur: zh.length / 4.4 + .6, at: 0 }, nurl = `${A}studio/${id}_${lang === 'en' ? 'en' : 'zh'}.mp3`;
  const tell = (k, txt, at, noCap) => { const c = clip(k, txt[0]); if (lang !== 'none') P.tracks.push({ url: nurl, at, off: c.at, dur: c.dur + .12, gain: 1.1, fi: .01, fo: .08, bus: 'voice' }); if (!noCap) P.caps.push(...spread(c, at, txt[0], txt[1], lang)); return c.dur; };
  { const d = clip('hook', script.hook[0]).dur + 1.3; tell('hook', script.hook, .55); const c = cuts.slice(-3), w = c.reduce((a, x) => a + x[1], 0); c.forEach((x, i) => seg(d * x[1] / w, x[0], x[0] + x[1], { cut: i ? 'dip' : 'cut' })); }
  seg(4.4, .8, 5.2, { cut: 'dip', title: true });
  script.groups.forEach((g, i) => { const [s0, s1] = verse(g.l, { cut: 'dip' }); const c = clip('g' + i, g.say[0]), d = c.dur + 1.1, t0 = T; tell('g' + i, g.say, t0 + .45); P.cards.push({ a: t0 + .1, b: t0 + d - .1, type: 'gloss', lines: g.l, gloss: g.gloss }); seg(d, g.src?.[0] ?? s0 + .3, g.src?.[1] ?? s1 - .1, { cut: g.src ? 'dip' : 'cut', panel: true }); });
  const bg = script.bgShot || cuts.at(-1);
  for (const [k, sealT] of [['fact', '史'], ['lie', '演']]) { const c = clip(k, script[k][0]), d = c.dur + 1.5, t0 = T; tell(k, script[k], t0 + .6, true); P.cards.push({ a: t0 + .15, b: t0 + d - .1, type: 'fact', seal: sealT, zh: script[k][0], en: script[k][1] }); const s = k === 'fact' ? bg[0] : cuts[Math.max(0, cuts.length - 2)][0], w = k === 'fact' ? bg[1] : cuts[Math.max(0, cuts.length - 2)][1]; seg(d, s, s + w, { cut: 'dip', card: true }); }
  P.cards.push({ a: T, b: T + 4, type: 'end' }); seg(4, cuts.at(-1)[0] + cuts.at(-1)[1] - .6, cuts.at(-1)[0] + cuts.at(-1)[1], { cut: 'dip', under: true }); P.dur = T;
  P.tracks.push({ url: `${A}music/${script.music || 'title'}.mp3`, at: 0, off: music?.loopStart || 0, dur: T, gain: .62, loop: music?.loopEnd ? [music.loopStart || 0, music.loopEnd] : [0, 0], fi: 1.2, fo: 3, bus: 'bed' });
  return P;
}
/** SRT。lang: zh|en|both|py */
export function srt(caps, lang = 'both') {
  const f = (t) => { t = Math.max(0, t); const ms = Math.round(t * 1000), p = (n, k = 2) => String(n).padStart(k, '0'); return `${p(ms / 36e5 | 0)}:${p((ms / 6e4 | 0) % 60)}:${p((ms / 1000 | 0) % 60)},${p(ms % 1000, 3)}`; };
  const L = []; const rows = caps.filter((c) => lang === 'both' || lang === 'py' ? 1 : lang === 'en' ? c.en : c.zh).sort((a, b) => a.a - b.a);
  if (lang === 'both') { const zh = rows.filter((c) => c.zh), en = rows.filter((c) => c.en && !c.zh); for (const c of zh) { const e = c.en || en.filter((q) => (q.a + q.b) / 2 >= c.a && (q.a + q.b) / 2 < c.b).map((q) => q.en).join(' '); L.push([c.a, c.b, e ? c.zh + '\n' + e : c.zh]); } for (const q of en) if (!zh.some((c) => (q.a + q.b) / 2 >= c.a && (q.a + q.b) / 2 < c.b)) L.push([q.a, q.b, q.en]); L.sort((a, b) => a[0] - b[0]); }
  else for (const c of rows) L.push([c.a, c.b, lang === 'en' ? c.en : lang === 'py' && c.py ? c.py.filter(Boolean).join(' ') + '\n' + c.zh : c.zh || c.en]);
  for (let i = 0; i < L.length - 1; i++) L[i][1] = Math.min(L[i][1], L[i + 1][0] - .02);
  return L.map(([a, b, t], i) => `${i + 1}\n${f(a)} --> ${f(b)}\n${t}\n`).join('\n');
}
