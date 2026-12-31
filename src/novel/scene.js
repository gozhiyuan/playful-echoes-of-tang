// 全本：把当时说过的话、做过的选择按先后写进书里。
// 新存档在 log 里记着念过的每一句（{t:'say', l:[行的指纹…]}）；老存档没记，就用“读过的句子”那本账倒推。
import { parse, lineKey } from '../engine/story.js';
const strip = (s) => String(s ?? '').replace(/\{(if|need)[^}]*\}/g, '').replace(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g, '$1');
const CTRL = /按住|点一下|长按|屏幕|方向键|左半屏|右半屏|（.*键）/; // 教操作的话不进书
/** 用到的章的剧本，先取来拆好 */
export async function scripts(state, book) {
  const out = {}, need = new Set((state?.log || []).filter((e) => e.t === 'chapter' || e.t === 'side').map((e) => e.id));
  for (const id of need) {
    const ch = book?.chapters?.find?.((c) => c.id === id), side = ch ? null : book?.encounters?.find?.((p) => p.def?.id === id || p.id === id)?.def; if (!ch && !side) continue;
    try { if (ch && !ch.story) await book.story?.(ch); const src = (ch || side).story; if (src) out[id] = index(parse(src, id)); } catch { /* 取不到就只出简本的这一章 */ }
  } return out;
}
function index(nodes) {
  const key = new Map(), list = []; let n = 0;
  for (const node in nodes) { const walk = (L) => { for (const s of L) { const at = { s, node, n: n++ }; if (s.k === 'say') { list.push(at); const k = lineKey(s.who, s.text); if (!key.has(k)) key.set(k, at); } else if (s.k === 'cmd' && s.c === 'novel') list.push(at); else if (s.k === 'if') s.br.forEach((b) => walk(b.body || [])); else if (s.k === 'choice') s.ch.forEach((c) => { list.push({ s: { k: 'opt', text: c.text }, node, n: n++ }); walk(c.body || []); }); } }; walk(nodes[node]); }
  return { key, list };
}
/** 一章的 log → 夹着 {t:'scene', L:[{who,kind,expr,text}|{me,text}]} 的 log。没有剧本可对就原样还回去 */
export function weave(log, S, scr, isRead) {
  const out = [], P = S.player?.name || '无名', F = S.flags || {};
  const fill = (t) => strip(t).replace(/\{name\}/g, P).replace(/\{verse\}/g, F.my_verse || '拔剑惊星落').replace(/\{word\}/g, F.xiaoman_word || '人').replace(/\{f:(\w+)\}/g, (_, k) => typeof F[k] === 'string' ? F[k] : '');
  const norm = (t) => fill(t).replace(/「/g, '“').replace(/」/g, '”').replace(/『/g, '‘').replace(/』/g, '’'), bare = (t) => norm(t).replace(/[\s“”‘’]/g, '');
  const line = (s) => ({ who: s.who, kind: s.kind, expr: s.expr, text: fill(s.text) }), opt = (e) => ({ me: 1, text: strip(e.text) });
  const seg = (id, L) => { const n = out.length; fillIn(id, L); if (!out.slice(n).some((e) => e.t === 'scene')) out.splice(n, 1e9, ...L); }; // 一句也对不上：这一章照简本
  const fillIn = (id, L) => {
    const x = scr[id]; if (!x) { out.push(...L); return; } let sc = null; const put = (q) => { if (!sc) out.push(sc = { t: 'scene', L: [] }); sc.L.push(q); }, other = (e) => { sc = null; out.push(e.t === 'novel' ? { ...e, note: 1 } : e); };
    if (L.some((e) => e.t === 'say')) { const once = new Set(); let old = !0; // 半路换的新版：前半章没记，先倒推
      const first = L.findIndex((e) => e.t === 'say'); if (!L.slice(0, first).some((e) => e.t === 'choice' || e.t === 'novel')) old = false; if (old) guess(L.slice(0, first), x, put, other, new Set(L.flatMap((e) => e.t === 'say' ? e.l : [])));
      for (const e of old ? L.slice(first) : L) { if (e.t === 'say') { for (const k of e.l) { const a = x.key.get(k); if (a && !once.has(k)) { once.add(k); put(line(a.s)); } } } else if (e.t === 'choice') put(opt(e)); else if (e.t !== 'quote') other(e); } return; }
    guess(L, x, put, other, new Set());
  };
  // 倒推：读过的句子按剧本里的先后，插在各自那一场的选择和段落之前
  const guess = (L, x, put, other, skip) => {
    const read = x.list.filter((a) => a.s.k === 'say' && !skip.has(lineKey(a.s.who, a.s.text)) && isRead?.(norm(a.s.text))); if (!read.length) { for (const e of L) if (e.t !== 'say') e.t === 'novel' || e.t === 'choice' || e.t === 'quote' ? other({ ...e }) : other(e); return; }
    const anchor = (e) => e.t === 'choice' ? x.list.find((a) => a.s.k === 'opt' && a.node === e.node && bare(a.s.text) === bare(e.text)) || x.list.find((a) => a.s.k === 'opt' && a.node === e.node) : e.t === 'novel' ? x.list.find((a) => a.s.k === 'cmd' && bare(a.s.rest) === bare(e.text)) : null;
    const A = L.map(anchor), hit = new Set(A.filter(Boolean).map((a) => a.node)), order = [...new Set(x.list.map((a) => a.node))], home = {}; let prev = order.find((n) => hit.has(n)); for (const n of order) { if (hit.has(n)) prev = n; home[n] = prev; } // 没留下记号的场，跟着剧本里前一场走
    const left = new Set(read), done = new Set(), emit = (f) => { for (const a of read) if (left.has(a) && f(a)) { left.delete(a); const k = lineKey(a.s.who, a.s.text); if (!done.has(k)) { done.add(k); put(line(a.s)); } } };
    L.forEach((e, i) => { const a = A[i]; if (a) emit((r) => home[r.node] === a.node && r.n < a.n); if (e.t === 'choice') put(opt(e)); else if (e.t !== 'quote' && e.t !== 'say') other(e); if (a && !A.slice(i + 1).some((b) => b?.node === a.node)) emit((r) => home[r.node] === a.node); });
    emit(() => true);
  };
  let id = S.chapter, L = []; const cut = () => { if (L.length) seg(id, L); L = []; };
  for (const e of log) { if (e.t === 'chapter') { cut(); id = e.id; out.push(e); } else if (e.t === 'side') { cut(); const keep = out.splice(0); seg(e.id, (e.log || []).filter((q) => q.t !== 'chapter')); const inner = out.splice(0); out.push(...keep, { ...e, log: inner }); } else L.push(e); } cut(); return out;
}
const HOW = { laugh: '笑道', smile: '笑着说', sad: '低声说', angry: '火了', surprise: '一愣', drunk: '带着酒意说', serious: '正色道' }, END = /[。！？…”’—?!]$/;
/** 一场 → 几段文字。两个人一来一往，认得出是谁就不必句句点名 */
export function prose(L, fmt, name) {
  const out = []; let buf = '', a = '', b = '', run = 0; const flush = () => { if (buf) out.push(buf); buf = ''; }, q = (t) => `“${t.replace(/“/g, '‘').replace(/”/g, '’')}”`;
  for (const x of L) {
    let t = fmt(x.text).replace(/[（(](?:一|两|二|三)个时辰[）)]/g, '').trim(); if (!t || CTRL.test(t)) continue;
    const say = (who, how) => { flush(); if (who === a && [...out.at(-1)].length < 90) { out.push(out.pop().slice(0, -1) + t.replace(/“/g, '‘').replace(/”/g, '’') + '”'); return; } /* 一个人接着说，并在一处 */ const r = who === b && who !== a && run < 5; out.push(r ? q(t) : `${who}${how}：${q(t)}`); run = r ? run + 1 : 0; b = a; a = who; };
    if (x.me) { if (/^[（(]/.test(t)) { t = t.replace(/^[（(]|[）)]$/g, ''); if (/^不说$/.test(t)) t = '没有说话'; } else if (END.test(t)) { say('我', '说'); continue; } if ([...t].length < 2) { say('我', '说'); continue; } buf += (/^我/.test(t) ? '' : '我') + t.replace(/[。，]$/, '') + '。'; a = b = ''; continue; }
    if (x.kind === 'say') { say(x.who === '我' || x.who === name ? '我' : x.who, HOW[x.expr] || '说'); continue; }
    if ([...(buf + t)].length > 170) flush(); buf += t + (END.test(t) || /[，、：；]$/.test(t) ? '' : '。'); a = b = '';
  } flush(); return out;
}
