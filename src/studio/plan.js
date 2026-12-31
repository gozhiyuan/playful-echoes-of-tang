// 剪辑表：把一部诗影变成 原诗版 / 讲解版 / 预告。只算时间，不碰画面；浏览器与离线渲染共用。
// 段 seg：{a,b 成片时间, s0,s1 片内时间, cut:'cut'|'dip', title}；字幕 cap：{a,b,zh,en,py,kind}；卡片 card：{a,b,type,…}；声轨 track：{url,at,off,dur,gain,loop,fi,fo,bus:'bed'|'voice'}
const A = 'audio/';
const BED = [['_m.mp3', 'bed'], ['_a.mp3', 'amb']]; // 诗影配乐拆成音乐与环境两轨
export const MODES = { poem: '诗境版', story: '故事版', explain: '逐句讲解', doc: '深度讲解', journey: '我的故事', trailer: '预告' };
export const MODES_EN = { poem: 'Cinematic', story: 'Story', explain: 'Line by line', doc: 'Documentary', journey: 'My Journey', trailer: 'Trailer' };
export const slug = (id) => id.replace(/^[a-z]\d?_/, '');
/** 句子切分（tools/audio/explain.py 里有同样的一份，改要一起改） */
export const sents = (s, en) => en ? s.match(/[^.!?]+[.!?]+["”’]?\s*/g)?.map((x) => x.trim()) || [s] : s.match(/[^。！？；]+[。！？；]+[”’]?/g) || [s];
/** 中英逐句配对：允许一句对两三句，按长度找总代价最小的一种（Gale–Church 的简化） */
export function pair(zs, es) {
  const r = es.join(' ').length / Math.max(1, zs.join('').length), n = zs.length, m = es.length, C = Array.from({ length: n + 1 }, () => Array(m + 1).fill(1e9)), B = C.map((x) => x.map(() => null)); C[0][0] = 0; const len = (a, i, j) => { let t = 0; for (let k = i; k < j; k++) t += a[k].length; return t; };
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) { if (C[i][j] > 1e8) continue; for (const [a, b, pen] of [[1, 1, 0], [1, 2, .5], [2, 1, .5], [2, 2, 1.1], [1, 3, 1.1], [3, 1, 1.1], [2, 3, 1.8], [3, 2, 1.8], [1, 4, 1.8], [4, 1, 1.8]]) { if (i + a > n || j + b > m) continue; const x = len(zs, i, i + a) * r, y = len(es, j, j + b), c = C[i][j] + pen + Math.abs(x - y) / Math.sqrt((x + y) / 2 + 6) / 2.2; if (c < C[i + a][j + b]) { C[i + a][j + b] = c; B[i + a][j + b] = [a, b]; } } }
  if (!B[n][m]) return [{ z: [0, n], e: [0, m] }]; const out = []; for (let i = n, j = m; i || j;) { const [a, b] = B[i][j]; out.unshift({ z: [i - a, i], e: [j - b, j] }); i -= a; j -= b; } return out;
}
const marks = (t, m) => { const o = []; for (let i = 1; i < t.length - 2; i++) if (m[t[i]] && !/\d/.test(t[i + 1])) o.push([i + 1, m[t[i]]]); return o; };
/** 一句太长要断开：两种语言的断点一起挑，两边断在差不多的地方，才不会各说各的 */
const halve = (z, e) => { let best = null, d = .42; for (const [a, p] of marks(z, { '。': 0.01, '！': .01, '？': .01, '；': .02, '：': .1, '，': .1, '、': .3 })) for (const [b, q] of marks(e, { '.': .01, '!': .01, '?': .01, ';': .02, ':': .1, ',': .1 })) { const x = a / z.length, y = b / e.length, c = Math.abs(x - y) * 2 + Math.abs(x - .5) * .3 + (Math.abs(p - q) > .05 ? .12 : 0) + (p + q) * .2; if (c < d) { d = c; best = [[z.slice(0, a), z.slice(a)], [e.slice(0, b).trim(), e.slice(b).trim()]]; } } return best; };
/** 把一段旁白排成字幕：先中英配对，再放到旁白那门语言的真实时间上；两行永远同进同出 */
export function spread(clip, at, zh, en, lang) {
  const zs = sents(zh, false), es = sents(en, true), isE = lang === 'en', own = isE ? es : zs; let c = 0; const T0 = own.reduce((a, x) => a + x.length + 3, 0), tm = clip.s?.length === own.length ? clip.s : own.map((x) => { const a = c / T0 * clip.dur; c += x.length + 3; return [a, c / T0 * clip.dur]; });
  let G = pair(zs, es).map((p) => { const o = isE ? p.e : p.z; return { zh: zs.slice(...p.z).join(''), en: es.slice(...p.e).join(' '), a: tm[o[0]][0], b: tm[o[1] - 1][1] }; });
  const cut = (g) => { if (g.zh.length <= 26 && g.en.length <= 84) return [g]; const h = halve(g.zh, g.en); if (!h) return [g]; const [z, e] = h, k = isE ? e[0].length / g.en.length : z[0].length / g.zh.length, q = g.a + (g.b - g.a) * k; return [...cut({ zh: z[0], en: e[0], a: g.a, b: q }), ...cut({ zh: z[1], en: e[1], a: q, b: g.b })]; }; G = G.flatMap(cut);
  const M = []; for (const g of G) { const l = M.at(-1); if (l && l.zh.length + g.zh.length <= 20 && l.en.length + g.en.length <= 62 && Math.min(l.zh.length, g.zh.length) <= 9) { l.zh += g.zh; l.en += ' ' + g.en; l.b = g.b; } else M.push({ ...g }); }
  return M.map((q, i) => ({ a: at + q.a, b: i < M.length - 1 ? at + M[i + 1].a - .04 : at + q.b + .5, zh: q.zh, en: q.en, kind: 'say' }));
}
/** lang: 'zh'|'en'|'none' 旁白语言 */
export function plan({ id, mode, lang, rec = lang, stems, level = 'full', tl, poem, script, narr, py, music }) {
  const D = tl.duration, L = rec === 'en' && tl.en ? tl.lines.map((l, i) => ({ ...l, start: tl.en[i][0], end: tl.en[i][0] + tl.en[i][1] })) /* 英文念得长，还在原来的地方 */ : tl.lines || [], P = { id, mode, segs: [], caps: [], cards: [], tracks: [], dark: !!script?.dark }; const cine = A + 'cine/' + id;
  const cap = (l, a, b) => ({ a, b, zh: poem.lines[l], en: poem.en[l], py: py?.[l], i: l, kind: 'verse' });
  if (mode === 'poem' || !script || !poem) {
    P.dur = D; P.segs.push({ a: 0, b: D, s0: 0, s1: D, title: true }); P.caps = null; P.marks = poem ? [{ t: 0, zh: '片头', en: 'Opening' }, ...L.map((l) => ({ t: l.start - .4, zh: poem.lines[l.i], en: poem.en[l.i] }))] : [];
    if ((rec === 'zh' || !poem) && !stems) P.tracks.push({ url: cine + '.mp3', at: 0, off: 0, dur: D, gain: 1, bus: 'bed' }), P.premixed = true;
    else { for (const [x, bus] of BED) P.tracks.push({ url: cine + x, at: 0, off: 0, dur: D, gain: 1, bus }); if (poem && rec !== 'none') L.forEach((q) => { const e = rec === 'en', d = e ? tl.en?.[L.indexOf(q)]?.[1] ?? q.end - q.start : q.end - q.start + .7; P.tracks.push({ url: cine + (e ? '_ve' : '_v') + '.mp3', at: Math.max(0, q.start - .06), off: Math.max(0, q.start - .06), dur: d + .1, gain: e ? 1.15 : 1.25, fi: .02, fo: .15, bus: 'voice' }); }); }
    return P;
  }
  let T = 0; const seg = (d, s0, s1, o = {}) => { P.segs.push({ a: T, b: T + d, s0: Math.max(0, s0), s1: Math.min(D - .02, s1), ...o }); T += d; };
  const speak = (l, at) => { const q = L.find((x) => x.i === l); if (rec === 'none') return; const en = rec === 'en', d = en ? (tl.en?.[l]?.[1] ?? q.end - q.start + .8) : q.end - q.start + .7; P.tracks.push({ url: cine + (en ? '_ve' : '_v') + '.mp3', at, off: Math.max(0, q.start - .06), dur: d + .1, gain: en ? 1.15 : 1.25, fi: .02, fo: .15, bus: 'voice' }); };
  const verse = (ls, o = {}) => { const a = L.find((x) => x.i === ls[0]), z = L.find((x) => x.i === ls.at(-1)), nx = L.find((x) => x.i === ls.at(-1) + 1), s0 = a.start - .5, s1 = Math.min(z.end + 1.1, nx ? nx.start - .35 : D - 1), t0 = T; for (const l of ls) { const q = L.find((x) => x.i === l), n = L.find((x) => x.i === l + 1); speak(l, t0 + q.start - s0 - .06); P.caps.push(cap(l, t0 + q.start - s0, t0 + Math.min(s1 - s0 - .1, l === ls.at(-1) ? 99 : n.start - s0 - .12))); } seg(s1 - s0, s0, s1, o); return [s0, s1]; };
  const cuts = script.trailer.cuts;
  if (mode === 'trailer') {
    const h = 2.7; P.cards.push({ a: 0, b: h, type: 'hook', zh: script.trailer.hook[0], en: script.trailer.hook[1] }); seg(h, cuts[0][0] - .01, cuts[0][0], { hold: true, blank: true });
    for (const [s, d, l] of cuts) { const t0 = T; if (l !== undefined) { const q = L.find((x) => x.i === l); speak(l, t0 + Math.max(0, q.start - s)); P.caps.push(cap(l, t0 + Math.max(.05, q.start - s), t0 + d - .05)); } seg(d, s, s + d, { cut: 'flash' }); }
    const e = 3.4, last = cuts.at(-1); P.cards.push({ a: T, b: T + e, type: 'end' }); seg(e, last[0] + last[1], last[0] + last[1] + e * .35, { cut: 'dip', under: true }); P.dur = T;
    for (const [x, bus] of BED) P.tracks.push({ url: cine + x, at: 0, off: script.trailer.bed, dur: T, gain: 1, fi: .5, fo: 2.2, bus }); return P;
  }
  // —— 讲解版 ——
  const N = narr || { clips: {} }, clip = (k, zh) => N.clips?.[k] || { dur: zh.length / 4.4 + .6, at: 0 }, nurl = `${A}studio/${id}_${lang === 'en' ? 'en' : 'zh'}.mp3`;
  const tell = (k, txt, at, noCap) => { const c = clip(k, txt[0]); if (lang !== 'none') P.tracks.push({ url: nurl, at, off: c.at, dur: c.dur + .12, gain: 1.1, fi: .01, fo: .08, bus: 'voice' }); if (!noCap) P.caps.push(...spread(c, at, txt[0], txt[1], lang)); return c.dur; };
  { const d = clip('hook', script.hook[0]).dur + 1.3; tell('hook', script.hook, .55); const c = cuts.slice(-3), w = c.reduce((a, x) => a + x[1], 0); c.forEach((x, i) => seg(d * x[1] / w, x[0], x[0] + x[1], { cut: i ? 'dip' : 'cut' })); }
  seg(4.4, .8, 5.2, { cut: 'dip', title: true });
  script.groups.forEach((g, i) => { (P.marks ||= [{ t: 0, zh: '开场', en: 'Opening' }]).push({ t: T, zh: g.l.map((l) => poem.lines[l]).join('，'), en: poem.en[g.l[0]] }); const [s0, s1] = verse(g.l, { cut: 'dip' }); const c = clip('g' + i, g.say[0]), d = c.dur + 1.1, t0 = T; tell('g' + i, g.say, t0 + .45); P.cards.push({ a: t0 + .1, b: t0 + d - .1, type: 'gloss', lines: g.l, gloss: g.gloss }); seg(d, g.src?.[0] ?? s0 + .3, g.src?.[1] ?? s1 - .1, { cut: g.src ? 'dip' : 'cut', panel: true }); });
  const bg = script.bgShot || cuts.at(-1);
  for (const [k, sealT] of level === 'brief' ? [] : [['fact', '史'], ['lie', '演']]) { const c = clip(k, script[k][0]), d = c.dur + 1.5, t0 = T; tell(k, script[k], t0 + .6, true); P.cards.push({ a: t0 + .15, b: t0 + d - .1, type: 'fact', seal: sealT, zh: script[k][0], en: script[k][1] }); const s = k === 'fact' ? bg[0] : cuts[Math.max(0, cuts.length - 2)][0], w = k === 'fact' ? bg[1] : cuts[Math.max(0, cuts.length - 2)][1]; seg(d, s, s + w, { cut: 'dip', card: true }); }
  P.cards.push({ a: T, b: T + 4, type: 'end' }); seg(4, cuts.at(-1)[0] + cuts.at(-1)[1] - .6, cuts.at(-1)[0] + cuts.at(-1)[1], { cut: 'dip', under: true }); P.dur = T;
  P.tracks.push({ url: `${A}music/${script.music || 'title'}.mp3`, at: 0, off: music?.loopStart || 0, dur: T, gain: .62, loop: music?.loopEnd ? [music.loopStart || 0, music.loopEnd] : [0, 0], fi: 1.2, fo: 3, bus: 'bed' });
  return P;
}
// —— 节拍式影片：故事版 / 深度讲解 / 我的故事 ——
// beat：{id, say:[中,英], shots:[镜头…], tag:'史'|'疑'|'演', pad, name:[中,英]}（旁白）｜{poem:true}（整首诗，原配音乐）｜{verse:[句…], shots?}（朗诵几句）｜{hold:秒, shots}（无旁白）
// 镜头：片场镜头（见 theatre.js）或 {film:[诗影 id, 起, 止]}；w=占这一拍的份量；cut:'dip' 化入
// 另有两样：cap:[中,英] 后来补的一句。录了音（tools/audio/explain.py --caps，按 id 找，声音在 …_b_zh.mp3）就念，没录就只上字幕不出声；pick:[从,到] 只用这段旁白的第几句到第几句（pickEn 是英文的，句数不同时才写）。剧情改了，录音不重录，把对不上的句子剪掉。
export function part(c, b, en) {
  const all = b.say.map((x, i) => sents(x, !!i)), P = [b.pick, b.pickEn || b.pick], own = all[en ? 1 : 0], [i, j] = P[en ? 1 : 0], S = c.s?.length === own.length ? c.s : null, say = all.map((L, k) => L.slice(P[k][0], P[k][1] + 1).join(k ? ' ' : ''));
  if (!S) { const k = own.slice(i, j + 1).join('').length / own.join('').length; return [{ dur: c.dur * k, at: c.at || 0, est: 1 }, { ...b, say }]; }
  const o = Math.max(0, S[i][0] - .04), e = S[j][1]; return [{ at: c.at + o, dur: e - o, s: S.slice(i, j + 1).map(([x, y]) => [Math.max(0, x - o), y - o]) }, { ...b, say }];
}
export function planBeats({ id, mode, lang, rec = lang, level = 'full', tl, poem, beats, narr, nurl, py, M, bed = 'title', amb = {} }) {
  const P = { id, mode, segs: [], caps: [], cards: [], tracks: [], marks: [], poem }, cine = A + 'cine/' + id, en = lang === 'en', L = rec === 'en' && tl?.en ? tl.lines.map((l, i) => ({ ...l, start: tl.en[i][0], end: tl.en[i][0] + tl.en[i][1] })) : tl?.lines || []; let T = 0, mus = null, ambs = [];
  const endMus = (fo = 1.6) => { if (!mus) return; const m = M?.music?.[mus.k]; if (T - mus.a > 1) P.tracks.push({ url: `${A}music/${mus.k}.mp3`, at: mus.a, off: m?.loopStart || 0, dur: T - mus.a + (fo > 2 ? 0 : .6), gain: .60, loop: m?.loopEnd ? [m.loopStart || 0, m.loopEnd] : [0, 0], fi: mus.a ? 1.4 : .6, fo, bus: 'bed' }); mus = null; };
  const voice = (l, at) => { const q = L.find((x) => x.i === l); if (rec === 'none' || !q) return; const en = rec === 'en', d = en ? (tl.en?.[l]?.[1] ?? q.end - q.start + .8) : q.end - q.start + .7; P.tracks.push({ url: cine + (en ? '_ve' : '_v') + '.mp3', at, off: Math.max(0, q.start - .06), dur: d + .1, gain: en ? 1.15 : 1.25, fi: .02, fo: .15, bus: 'voice' }); };
  const lay = (shots, d, b) => { const w = shots.reduce((a, x) => a + (x.w || 1), 0); shots.forEach((x, i) => { const q = d * (x.w || 1) / w, s = { a: T, b: T + q, cut: x.cut || (i ? 'cut' : 'dip'), beat: b }; if (x.film) Object.assign(s, { film: x.film[0], s0: x.film[1], s1: x.film[2] ?? x.film[1] + q }); else { Object.assign(s, { shot: x, s0: 0, s1: 1 }); const k = x.amb ?? amb[x.set]; if (k) { const z = ambs.at(-1); if (z?.k === k && T - z.b < .1) z.b = T + q; else ambs.push({ k, a: T, b: T + q }); } } if (x.tag || b.tag) P.cards.push({ a: T + .3, b: T + q - .1, type: 'tag', seal: x.tag || b.tag, zh: x.tagZh || b.tagZh, en: x.tagEn || b.tagEn }); P.segs.push(s); T += q; }); };
  if (level === 'brief') beats = beats.filter((b) => !b.more); beats.forEach((b, i) => {
    if (b.name) P.marks.push({ t: T, zh: b.name[0], en: b.name[1] });
    if (b.poem) { endMus(1.2); const t0 = T, D = tl.duration; P.segs.push({ a: T, b: T + D, s0: 0, s1: D, title: true, cut: 'dip', beat: b }); for (const [x, bus] of BED) P.tracks.push({ url: cine + x, at: t0, off: 0, dur: D, gain: 1, fo: 1.2, bus }); L.forEach((l, j) => { voice(l.i, t0 + l.start - .06); P.caps.push({ a: t0 + l.start, b: t0 + Math.min(l.end + 2.4, (L[j + 1]?.start ?? 1e9) - .12), zh: poem.lines[l.i], en: poem.en[l.i], py: py?.[l.i], i: l.i, kind: 'verse' }); }); T += D; return; }
    if (!mus) mus = { k: b.music || bed, a: T }; else if (b.music && b.music !== mus.k) { endMus(1.4); mus = { k: b.music, a: T }; }
    if (b.verse) { const q = b.verse.map((l) => L.find((x) => x.i === l)), len = q.map((x, j) => (rec === 'en' ? Math.max(tl.en?.[x.i]?.[1] || 0, x.end - x.start) : x.end - x.start) + .9), d = Math.max(b.d || 0, len.reduce((a, x) => a + x, 0) + .8), t0 = T; let c = t0 + .5; q.forEach((x, j) => { voice(x.i, c); P.caps.push({ a: c, b: c + len[j] - .1, zh: poem.lines[x.i], en: poem.en[x.i], py: py?.[x.i], i: x.i, kind: 'verse' }); c += len[j]; }); lay(b.shots || [{ film: [id, q[0].start - .5, q.at(-1).end + 1] }], d, b); return; }
    if (b.cap && b.id && lang !== 'none' && narr?.clips?.[b.id]) b = { ...b, say: b.cap };
    else if (b.cap) { const d = b.hold || Math.max(2.8, b.cap[0].length / 5.2 + 1.3); P.caps.push({ a: T + .35, b: T + d - .15, zh: b.cap[0], en: b.cap[1], kind: 'say' }); lay(b.shots, d, b); return; }
    if (b.say) { let c = narr?.clips?.[b.id] || { dur: en ? b.say[1].split(' ').length / 2.35 + .5 : b.say[0].length / 4.3 + .5, at: 0, est: 1 }; if (b.pick) [c, b] = part(c, b, en); if (c.est) P.est = true; const lead = b.lead ?? (i ? .35 : .9), d = Math.max(b.min || 0, lead + c.dur + (b.pad ?? .75)); if (lang !== 'none' && !c.est) P.tracks.push({ url: c.f ? nurl.replace(/_(zh|en)\.mp3$/, `_${c.f}$&`) : nurl, at: T + lead, off: c.at, dur: c.dur + .12, gain: 1.1, fi: .01, fo: .08, bus: 'voice' }); P.caps.push(...spread(c, T + lead, b.say[0], b.say[1], lang).map((q) => (b.quiet ? { ...q, hide: 1 } : q))); lay(b.shots, d, b); return; }
    lay(b.shots, b.hold || 3, b);
  });
  P.bodyEnd = T; P.fin = (t) => { T = t; endMus(3); for (const z of ambs) { const m = M?.amb?.[z.k]; P.tracks.push({ url: `${A}amb/${z.k}.mp3`, at: Math.max(0, z.a - .3), off: 0, dur: z.b - z.a + .6, gain: .34, loop: m?.loopEnd ? [m.loopStart || 0, m.loopEnd] : [0, 0], fi: .8, fo: .8, bus: 'amb' }); } P.dur = t; return P; }; return P;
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
