// 存档 → 结构化书稿。纯数据，不碰 DOM。
import * as TANG from './tang.js'; import * as BLANK from './blank.js';
import { weave, prose } from './scene.js';
/** 《梦回大唐》用 tang.js；别的书自己给 book.novel，没给的字段用空底子 */
export const dataOf = (book) => book?.novel?.chapters ? { ...BLANK, ...book.novel, meta: { ...BLANK.meta, ...book.novel.meta } } : TANG;
const PUNCT = /[“”‘’「」『』（）()《》\s….,，。？！?!、：:]/g;
export const cn = (n) => { n = Math.round(n); const d = '零一二三四五六七八九'; if (n < 10) return d[n]; if (n < 20) return '十' + (n % 10 ? d[n % 10] : ''); if (n < 100) return d[n / 10 | 0] + '十' + (n % 10 ? d[n % 10] : ''); if (n < 1000) { const r = n % 100; return d[n / 100 | 0] + '百' + (r ? (r < 10 ? '零' : r < 20 ? '一' : '') + cn(r) : ''); } return String(n); };

/** opts.scr：各章剧本（scene.js 的 scripts()）。给了就出全本：当时的对话都在 */
export function compile(state, book = {}, { scr, isRead } = {}) {
  const S = state || {}, D = dataOf(book), F = S.flags || {}, name = (S.player?.name || '').trim() || '无名';
  const fmt = (s) => String(s ?? '').replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1').replace(/\{name\}/g, name).replace(/\{word\}/g, F.xiaoman_word || '月').replace(/「/g, '“').replace(/」/g, '”').replace(/『/g, '‘').replace(/』/g, '’').replace(/\.{3,}/g, '……').replace(/([\u4e00-\u9fff]),/g, '$1，').trim();
  const poems = book.poems || D.poems, cineT = book.cinema || {}, poemOf = (id) => poems?.[id] || Object.values(poems || {}).find((p) => p.cine === id);
  const log = scr ? weave(S.log || [], S, scr, isRead) : S.log || [], out = []; let cur = null; const byId = {};
  const open = (id, e = {}) => { if (byId[id]) return (cur = byId[id]); flush(); e = { ...e, ...(D.chapterFix?.[id]?.(S) || {}) }; const bc = (Array.isArray(book.chapters) ? book.chapters.find((c) => c.id === id) : book.chapters?.[id]) || {}, dc = D.chapters[id] || {}; cur = byId[id] = { id, no: e.no || bc.no || dc.no || '', title: e.title || bc.title || dc.title || '', sub: (e.sub || bc.sub || dc.sub || '').replace(/\s*·\s*/g, ' · '), battery: bc.battery ?? dc.batt, art: dc.art, blocks: [] }; out.push(cur); return cur; };
  const seen = new Set(), chosen = new Set(); let pend = [];
  const P = (text) => cur.blocks.push({ t: 'p', text });
  // 未等到落点的选择，放回当时说这句话的地方；找不到了才放章末
  function flush() { if (cur) for (const x of pend) { const i = x.at ? cur.blocks.indexOf(x.at) : -1; if (i >= 0) cur.blocks.splice(i + 1, 0, { t: 'p', text: x.text }); else P(x.text); } pend = []; }
  const fixOf = (node) => ({ ...(D.choices?.[node] || {}), ...(D.choiceFix?.[node]?.(S) || {}) });
  if (log[0]?.t !== 'chapter') open(S.chapter && !log.length ? S.chapter : Object.keys(D.chapters)[0]);
  // 外传：自成一章，夹在当时的主线章节之后
  const side = (e) => { const L = (e.log || []).filter((x) => x.t !== 'chapter' && x.t !== 'side'); if (!L.some((x) => x.t !== 'say')) return; const main = cur, was = pend, k = 'x:' + e.id; pend = []; let c = byId[k]; if (!c) { c = byId[k] = { id: k, no: '外传', title: e.title || '', sub: String(e.sub || '').replace(/\s*·\s*/g, ' · '), art: e.art || 'yunhai', side: true, blocks: [] }; let i = out.indexOf(main); while (out[i + 1]?.side) i++; out.splice(i + 1, 0, c); } cur = c; L.forEach(take); flush(); cur = main; pend = was; };
  for (const e of log) take(e);
  function take(e) {
    if (e.t === 'chapter') { open(e.id, e); return; } if (e.t === 'side') return side(e);
    const B = cur.blocks, last = B[B.length - 1];
    if (e.t === 'scene') { const T = prose(e.L, fmt, name); if (!T.length) return; if (last && last.t !== 'illus') B.push({ t: 'sep' }); T.forEach((text) => B.push({ t: 'p', text, live: 1 })); return; }
    if (e.t === 'novel') {
      const text = fmt(e.text); if (!text || seen.has(text)) return; seen.add(text);
      // 读档后走了另一条分支：同章内段首相同的旧段落以后写的为准（保留在原处不如移到新处）
      const head = text.slice(0, 9), k = B.findIndex((b) => b.t === 'p' && b.head === head && b.text !== text); if (k >= 0) { const n = B[k].tail || 0; B.splice(k, 1 + n); }
      const p = { t: 'p', text, head, ...(e.note && { note: 1 }) }; if (e.note && last?.live) B.push({ t: 'sep' }); B.push(p);
      const mine = pend.filter((x) => !x.after || text.startsWith(x.after)); pend = pend.filter((x) => !mine.includes(x));
      if (mine.length) { P(mine.map((x) => x.text).join('')); p.tail = 1; }
    } else if (e.t === 'quote') {
      const L = { who: fmt(e.who), text: fmt(e.text) }; if (!L.text || seen.has(L.who + L.text)) return; seen.add(L.who + L.text);
      if (last?.t === 'quote') last.lines.push(L); else B.push({ t: 'quote', lines: [L] });
    } else if (e.t === 'choice') {
      const raw = String(e.text || '').replace(/\{(if|need)[^}]*\}/g, ''), key = fmt(raw).replace(PUNCT, ''); const id = e.node + '|' + key; if (chosen.has(id)) return; chosen.add(id);
      const T = fixOf(e.node), k = Object.keys(T).find((x) => key.startsWith(fmt(x).replace(PUNCT, ''))); let v = k && T[k]; if (typeof v === 'function') v = v(S);
      if (v) { if (Array.isArray(v)) { const i = B.findIndex((b) => b.t === 'p' && b.text.startsWith(v[0])); const text = fmt(v[1]); if (i >= 0) B.splice(i + 1, 0, { t: 'p', text }); else pend.push({ after: v[0], text, at: last }); } else if (v[0] === '+') pend.push({ text: fmt(v.slice(1)) }); else if (!seen.has(v)) { seen.add(v); P(fmt(v)); } }
      else if (!Object.keys(D.choices || {}).some((n) => n.slice(0, 3) === String(e.node).slice(0, 3)) && /^[“「]/.test(raw.trim())) P(`我说：${fmt(raw)}`); // 没有专门改写表的书
    } else if (e.t === 'illus') {
      if (e.id === 'shot') { if (!e.data || seen.has(e.data.length + e.data.slice(-80))) return; seen.add(e.data.length + e.data.slice(-80)); let c = ''; if (last?.head) { const q = last.text.replace(/”$/, '').split(/(?<=[。？！])/).filter(Boolean).pop() || ''; if (q.length >= 4 && q.length <= 24 && !/[“”]/.test(q)) c = q.replace(/。$/, ''); } B.push({ t: 'illus', id: 'shot', data: e.data, art: D.shotArt?.[cur.id], caption: c }); return; }
      const u = 'il' + e.id; if (seen.has(u)) return; seen.add(u); const po = poemOf(e.id), cap = D.cineCaption?.[e.id]; const b = { t: 'illus', id: e.id, art: D.cineArt?.[e.id], caption: po ? po.title : cap?.[0] || cineT[e.id]?.title || '', sub: po ? po.lines[po.lines.length - 1] : cap?.[1] || '' };
      const i = B.findIndex((x) => x.t === 'poem' && x.id === e.id); if (i >= 0) B.splice(i, 0, b); else B.push(b);
    } else if (e.t === 'poem') { const u = 'po' + e.id, p = poemOf(e.id); if (!p || seen.has(u)) return; seen.add(u); if (D.cineArt?.[e.id] && !seen.has('il' + e.id)) { seen.add('il' + e.id); B.push({ t: 'illus', id: e.id, art: D.cineArt[e.id], caption: p.title, sub: p.lines[p.lines.length - 1] }); } B.push({ t: 'poem', id: e.id, ...p }); }
    else if (e.t === 'mypoem') pushMine(e.poem);
    else if (e.t === 'ending') { flush(); const en = book.endings?.[e.id] || D.endings?.[e.id] || {}; const b = { t: 'ending', id: e.id, title: en.title || '终', text: fmt(en.text || '') }; const i = B.findIndex((x) => x.t === 'ending'); if (i >= 0) B[i] = b; else B.push(b); }
  }
  flush();
  function pushMine(p) { if (!p?.lines?.length) return; const u = 'my' + p.lines.join(); if (seen.has(u)) return; seen.add(u); const w = p.with; cur.blocks.push({ t: 'mypoem', title: fmt(p.title || '无题'), lines: p.lines.map(fmt), with: D.opponents?.[w] || book.cast?.[w]?.name || (w && !/^[\w-]+$/.test(w) ? w : ''), coop: w === 'finale', author: name, score: p.score }); }
  for (const m of S.myPoems || []) { const c = byId[m.ch]; if (c) { const keep = cur; cur = c; const end = c.blocks.findIndex((x) => x.t === 'ending'); const tail = end >= 0 ? c.blocks.splice(end) : []; pushMine(m); c.blocks.push(...tail); cur = keep; } }
  const chaptersOut = out.filter((c) => c.blocks.length || (c === cur && !c.side)); chaptersOut.forEach((c) => c.blocks.forEach((b) => { delete b.head; delete b.tail; }));
  const done = chaptersOut.some((c) => c.blocks.some((b) => b.t === 'ending')), rev = done || !!F.c8_book;
  // ---- 续写：玩家请人写的下几回，收在正文之后 ----
  (S.sequel || []).forEach((q, i) => { const L = String(q.text || '').split(/\n+/).map((x) => fmt(x)).filter(Boolean); if (L.length) chaptersOut.push({ id: 'seq_' + q.ts, no: '续' + cn(i + 1), title: String(q.title || '无题').slice(0, 14), sub: '书成之后 · 续写', art: D.seqArt || 'yunhai', seq: true, blocks: L.map((text) => ({ t: 'p', text })) }); });
  // ---- 附录 ----
  const appendix = [];
  const played = chaptersOut.filter((c) => !c.side).slice(0, done ? undefined : -1).filter((c) => D.facts?.[c.id] && (c.id !== 'ch8' || rev));
  if (played.length) appendix.push({ id: 'facts', no: '附录一', title: '哪些是真的', intro: '史，是有书为证的。演，是这本书的虚构。疑，是至今没有定论的。', groups: played.map((c) => ({ id: c.id, no: c.no, title: c.title, shi: [D.facts[c.id].shi || []].flat().map(fmt), yan: [D.facts[c.id].yan || []].flat().map(fmt), yi: [D.facts[c.id].yi || []].flat().map(fmt) })) });
  const bw = D.bondWords || {}, ppl = Object.keys(bw).filter((id) => (S.bond?.[id] || 0) > 0 || (S.met || []).includes(id)).map((id) => { const v = S.bond?.[id] || 0, i = v >= 65 ? 3 : v >= 40 ? 2 : v >= 15 ? 1 : 0, c = book.cast?.[id] || D.cast?.[id] || {}; return { id, name: c.name || id, alive: c.alive && !c.fict ? c.alive : '', fict: !!c.fict, text: bw[id][i], note: D.bondNote?.[id]?.(S) || '' }; });
  const oth = (D.others || []).filter(([f]) => F[f]).map((x) => x[1]);
  if (ppl.length) appendix.push({ id: 'people', no: played.length ? '附录二' : '附录一', title: '人物与你', people: ppl, others: oth });
  const words = chaptersOut.reduce((a, c) => a + c.blocks.reduce((q, b) => q + (b.t === 'p' ? b.text.length : b.t === 'quote' ? b.lines.reduce((z, l) => z + l.text.length, 0) : 0), 0), 0);
  const d = new Date(), date = [...String(d.getFullYear())].map((c) => '〇一二三四五六七八九'[+c]).join('') + `年${cn(d.getMonth() + 1)}月${cn(d.getDate())}日`;
  const mins = Math.round((S.playtime || 0) / 60);
  return { title: D.meta.title, en: D.meta.en, series: D.meta.series, subtitle: D.meta.subtitle(name), author: name, epigraph: D.meta.epigraph, unfinished: done ? null : D.meta.unfinished, done, revealed: rev, words, date, playtime: mins ? (mins >= 60 ? `${cn(mins / 60 | 0)}小时${mins % 60 ? cn(mins % 60) + '分' : ''}` : `${cn(mins)}分钟`) : '', chapters: chaptersOut, appendix, colophon: [...D.meta.colophon(name), ...(chaptersOut.some((c) => c.seq) ? ['题作“续”的几回，是成书之后请 AI 接着写的，不在本作原稿之内。'] : [])] };
}
