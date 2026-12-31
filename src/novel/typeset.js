// 中文书籍排版：断行（避头尾、标点挤压、两端对齐、孤字回收）→ 页面显示列表。阅读器与 PDF 共用。
import { cn } from './compile.js';
/** 名章：不足四字以“印”“之印”补齐 */
export const nameSeal = (n) => { const a = [...String(n)].filter((c) => /[\u3400-\u9fff]/.test(c)); if (!a.length) return '无名之印'; return a.length === 1 ? a[0] + '印' : a.length === 2 ? a.join('') + '之印' : a.length === 3 ? a.join('') + '印' : a.slice(0, 4).join(''); };
export const FONT = { kai: '"EOT Kai","LXGW WenKai",KaiTi,STKaiti,"Kaiti SC","Songti SC",serif', brush: '"EOT Brush","EOT Kai",KaiTi,STKaiti,"Kaiti SC",serif', cur: '"EOT Cursive","EOT Brush","EOT Kai",KaiTi,"Kaiti SC",serif', en: '"EOT Garamond","EOT Kai",Georgia,serif', eni: '"EOT GaramondI","EOT Garamond",Georgia,serif' };
export const INK = '#2a2420', SOFT = '#7d7061', FAINT = '#b3a48c', RED = '#a5321f', BLUE = '#2f5870', OCHRE = '#98681a';
let _m; const mc = () => _m ||= document.createElement('canvas').getContext('2d'); const wc = new Map();
export const resetMetrics = () => wc.clear();
export function mw(f, s) { const k = f + s; let v = wc.get(k); if (v === undefined) { const c = mc(); c.font = `100px ${FONT[f]}`; v = c.measureText(s).width / 100; wc.set(k, v); } return v; }

/** 该字体里是否真有这些字（没有则会退回文楷，字形度量相同） */
export function hasAll(f, str) { const c = mc(), fam = FONT[f].split(',')[0]; for (const ch of new Set([...str].filter((x) => /[\u3400-\u9fff]/.test(x)))) { const q = (F) => { c.font = `100px ${F}`; const m = c.measureText(ch); return [m.actualBoundingBoxLeft, m.actualBoundingBoxRight, m.actualBoundingBoxAscent, m.actualBoundingBoxDescent].map((v) => v.toFixed(1)).join(); }; if (q(`${fam},"EOT Kai"`) === q('"EOT Kai"')) return false; } return true; }
const wan = (n) => n < 1000 ? cn(Math.max(1, n / 100 | 0)) + '百' : n < 9500 ? cn(Math.round(n / 1000)) + '千' : cn(Math.floor(Math.round(n / 1000) / 10)) + '万' + (Math.round(n / 1000) % 10 ? cn(Math.round(n / 1000) % 10) + '千' : '');
const OPEN = '“‘（《〈「『【〔', CLOSE = '，。、；：”’）》〉」』】〕', STOP = '？！', NOSTART = CLOSE + STOP + '…—·%‰';
const isLatin = (c) => /[A-Za-z0-9.,%:+\-/']/.test(c);
/** 拆成不可断单元 {s,w,k} k: o 开标点 c 收标点 q 问叹 d 破折省略 l 西文 h 汉字 */
function units(str, f) {
  const a = [...str], u = [];
  for (let i = 0; i < a.length; i++) { const c = a[i];
    if (OPEN.includes(c)) u.push({ s: c, w: 1, k: 'o' }); else if (CLOSE.includes(c)) u.push({ s: c, w: 1, k: 'c' }); else if (STOP.includes(c)) u.push({ s: c, w: 1, k: 'q' });
    else if ((c === '…' || c === '—') && a[i + 1] === c) { u.push({ s: c + c, w: 2, k: 'd' }); i++; } else if (c === '…' || c === '—') u.push({ s: c, w: 1, k: 'd' });
    else if (c === ' ' || c === '\u3000') u.push({ s: ' ', w: c === ' ' ? .28 : 1, k: 's' });
    else if (isLatin(c)) { let s = c; while (a[i + 1] && isLatin(a[i + 1])) s += a[++i]; u.push({ s, w: [...s].reduce((q, x) => q + mw(f, x), 0), k: 'l' }); }
    else u.push({ s: c, w: Math.max(mw(f, c), c.charCodeAt(0) > 0x2e80 ? 1 : 0), k: 'h' }); }
  for (let i = 0; i < u.length; i++) { const p = u[i], n = u[i + 1], b = u[i - 1]; p.l = 0; p.r = 0; // l/r = 左右已挤掉的空白
    if (p.k === 'c' && n && 'coq'.includes(n.k)) p.r = .5; if (p.k === 'o' && b && b.k === 'o') p.l = .5; if (p.k === 'q' && n && n.k === 'c') p.r = .18; }
  return u;
}
const W = (p) => p.w - p.l - p.r;
/** 断行。返回 [{g:[{s,x}], str, w}]，单位 em，行宽 ms，首行缩进 ind */
export function breakLines(str, ms, { f = 'kai', ind = 0, last = 'left' } = {}, cut) {
  const u = units(str, f), L = []; let i = 0;
  while (i < u.length) {
    const lim = ms - (L.length ? 0 : ind); while (u[i]?.k === 's' && L.length) i++; const st = i; let w = 0;
    if (u[i]?.k === 'o') u[i].l = .5;
    while (i < u.length) { const p = u[i], add = W(p), tail = p.k === 'c' && !p.r ? .5 : 0; if (w + add - tail > lim + 1e-6) break; w += add; i++; }
    if (i < u.length) {
      // 避头：收标点落在行首 → 若行内可压缩则拉回，否则带走上一字
      if (NOSTART.includes(u[i].s[0])) { let cap = 0; for (let k = st; k < i; k++) if (u[k].k === 'c' && !u[k].r) cap += .45; const need = w + W(u[i]) - (u[i].k === 'c' && !u[i].r ? .5 : 0) - lim; if (need <= cap && !(u[i + 1] && NOSTART.includes(u[i + 1].s[0]))) { w += W(u[i]); i++; } else { do { i--; w -= W(u[i]); } while (i > st + 1 && (NOSTART.includes(u[i].s[0]))); } }
      while (i > st + 1 && u[i - 1].k === 'o') { i--; w -= W(u[i]); }
      if (cut && cut === L.length + 1 && i > st + 2) { i--; w -= W(u[i]); while (i > st + 2 && (NOSTART.includes(u[i].s[0]) || u[i - 1].k === 'o')) { i--; w -= W(u[i]); } }
    }
    if (i === st) i++;
    const ln = u.slice(st, i); while (ln.length && ln[ln.length - 1].k === 's') ln.pop(); const e = ln[ln.length - 1], end = i >= u.length; if (e?.k === 'c' && !e.r) { e.r = .5; e.hang = 1; }
    w = ln.reduce((q, p) => q + W(p), 0); let gap = 0; const x0 = L.length ? 0 : ind;
    if (w > lim + 1e-6) { const S = ln.filter((p) => p.k === 'c' && !p.r); const each = Math.min(.5, (w - lim) / (S.length || 1)); S.forEach((p) => p.r = each); }
    else if (!end || (last === 'just' && w > lim * .9)) { const n = ln.length - 1; if (n > 0 && lim - w < Math.max(2.2, lim * .12)) gap = (lim - w) / n; }
    let x = x0; const g = ln.map((p) => { const o = { s: p.s, x: x - p.l, k: p.k, w: p.w }; x += W(p) + gap; return o; });
    L.push({ g, str: ln.map((p) => p.s).join(''), x: x0, w: x - gap - x0, n: ln.filter((p) => 'hl'.includes(p.k)).length });
  }
  const z = L[L.length - 1]; if (!cut && L.length > 1 && z.n < 2 && [...z.str].length < 4) return breakLines(str, ms, { f, ind, last }, L.length - 1);
  return L;
}
/** 版式。A5 与任意屏幕尺寸 */
export function format(o) { const F = { fs: 11, lh: 20.5, W: 420, H: 595, mx: 56, top: 64, bottom: 62, phone: false, ...o }; F.em = Math.floor((F.W - F.mx * 2) / F.fs + 1e-6); F.ms = F.em * F.fs; F.mx = (F.W - F.ms) / 2; F.rows = Math.floor((F.H - F.top - F.bottom) / F.lh); F.k = F.W / 420; F.bodyH = F.rows * F.lh; return F; }
export const A5 = () => format({});

export function layout(ms, F) {
  const { fs, lh, W: PW, H: PH, mx, top } = F, k = F.k, pages = []; let pg = null;
  const page = (kind, o = {}) => { pg = { kind, ops: [], links: [], ...o }; pages.push(pg); return pg; };
  const T = (g, x, y, s, f = 'kai', c = INK, to = pg) => to.ops.push({ o: 't', f, s, c, x, y, g: g.g, str: g.str, w: g.w * s });
  const line1 = (str, x, y, s, o = {}, to = pg) => { const g = breakLines(str, 999, { f: o.f || 'kai' })[0]; if (!g) return 0; const w = g.w * s; const X = o.al === 'c' ? x - w / 2 : o.al === 'r' ? x - w : x; if (o.sp) { const n = g.g.length - 1; g.g.forEach((q, i) => q.x += i * o.sp); g.w += n * o.sp; const X2 = o.al === 'c' ? x - g.w * s / 2 : o.al === 'r' ? x - g.w * s : x; T(g, X2, y, s, o.f, o.c, to); return g.w * s; } T(g, X, y, s, o.f, o.c, to); return w; };
  const V = (str, x, y, s, o = {}, to = pg) => { to.ops.push({ o: 'v', f: o.f || 'brush', s, c: o.c || INK, x, y, ls: o.ls || 1.08, str }); return [...str].length * s * (o.ls || 1.08); };
  const rule = (x1, y1, x2, y2, c = FAINT, w = .5, to = pg) => to.ops.push({ o: 'l', x1, y1, x2, y2, c, w });
  const img = (key, x, y, w, h, mode, to = pg) => to.ops.push({ o: 'i', key, x, y, w, h, mode });
  const seal = (text, x, y, s, o = {}, to = pg) => to.ops.push({ o: 's', text, x, y, s, ...o });
  const para = (str, x, y, em, s, o = {}) => { const L = breakLines(str, em, { ind: o.ind || 0, f: o.f }); L.forEach((g, i) => T(g, x, y + i * (o.lh || s * 1.75), s, o.f, o.c)); return L.length * (o.lh || s * 1.75); };
  const by = (s) => s * .86; // 行内基线

  // ---- 封面、扉页、题记 ----
  page('cover', { title: '封面' }); pg.cover = { title: ms.title, sub: ms.subtitle, en: ms.en, series: ms.series };
  page('half');
  { const vx = PW / 2 + 16 * k; V(ms.title, vx, PH * .19, 38 * k, { ls: 1.14 }); V(ms.subtitle, vx - 47 * k, PH * .19 + 16 * k, 12.5 * k, { f: 'kai', c: SOFT, ls: 1.22 }); seal(ms.title, vx - 47 * k, PH * .19 + 16 * k + ([...ms.subtitle].length + 1.6) * 12.5 * k * 1.22, 21 * k); line1(ms.en, PW / 2, PH - 74 * k, 11 * k, { f: 'eni', c: SOFT, al: 'c' }); line1(ms.series, PW / 2, PH - 58 * k, 8 * k, { c: FAINT, al: 'c' }); }
  page('epi'); { const s = 13 * k; const y = PH * .36; line1(ms.epigraph[0], PW / 2, y, s * 1.25, { al: 'c', sp: .06 }); line1('——' + ms.epigraph[1], PW / 2, y + 30 * k, 8.6 * k, { c: SOFT, al: 'c' }); }
  // ---- 目录占位 ----
  const rows = [...ms.chapters.map((c) => ({ no: c.no, title: c.title, sub: c.sub, ref: c.id })), ...ms.appendix.map((a) => ({ no: a.no, title: a.title, sub: '', ref: a.id, app: 1 }))];
  const tocTop = top + 62 * k, rowH = Math.max(35 * k, Math.min(43 * k, (PH - tocTop - F.bottom + 14 * k) / rows.length)), per = Math.max(4, Math.floor((PH - tocTop - F.bottom + 15 * k) / rowH)), tocs = []; for (let i = 0; i < Math.ceil(rows.length / per); i++) tocs.push(page('toc', { title: i ? '' : '目录' }));
  const at = {}; // ref → 页序

  // ---- 正文流 ----
  let R = F.rows; let row = 0, chap = null, floats = []; const body = () => { page('text', { chap }); row = 0; };
  const flushFloats = (end) => { const f = floats; floats = []; if (end && f.length && f[f.length - 1].alone) { const q = f.pop(); f.push(q.alone); } f.forEach((x) => x()); if (f.length && !f[f.length - 1].flow) pg = null; return f.length && f[f.length - 1].flow; };
  const turn = (n) => { if (!flushFloats() || row + n > R) body(); };
  const need = (n) => { if (!pg || pg.kind !== 'text' || pg.chap !== chap) { body(); return; } if (row + n > R) turn(n); };
  const Y = () => top + row * lh + (lh - fs) / 2 + by(fs);
  const flowPara = (b) => { const q = b.note ? 1.5 : 0, L = breakLines(b.text, F.em - q, { ind: b.note ? 0 : 2 }); L.forEach((g, i) => { need(L.length > 1 && i === 0 && row === R - 1 && L.length === 2 ? 2 : 1); if (q) rule(mx + fs * .4, top + row * lh + (i ? 0 : lh * .14), mx + fs * .4, top + (row + 1) * lh - (i < L.length - 1 ? 0 : lh * .14), RED, .6); T(g, mx + fs * q, Y(), fs, 'kai', q ? SOFT : INK); row++; }); }; // note：全本里过后回头写的那一段，旁边一道朱线
  const flowQuote = (b, next) => { const s = fs * 1.28, em = Math.floor((F.ms - fs * 4.2) / s), G = b.lines.map((l) => ({ l, L: breakLines(l.text, em, { f: 'brush' }) })); const n = G.reduce((a, g) => a + g.L.length, 0) * 1.2, H = Math.ceil(n) + 1; if (row && row + H + (next ? 1 : 0) > R) turn(H + 1); else need(H); const Q = row ? H : Math.ceil(n); let y = row ? top + row * lh + lh * .5 + (H - 1 - n) * lh / 2 : top - lh * .1; for (const g of G) { const y0 = y; g.L.forEach((q) => { T(q, mx + fs * 4.2, y + (lh * 1.2 - s) / 2 + by(s), s, 'brush', INK); y += lh * 1.2; }); line1(g.l.who, mx + fs * 3.3, y0 + (lh * 1.2 - s) / 2 + by(s) - fs * .06, fs * .8, { al: 'r', c: RED }); rule(mx + fs * 3.72, y0 + lh * .22, mx + fs * 3.72, y - lh * .2, RED, .5); } row += Q; };
  const plateBreak = (b) => { flushFloats(); plate(b); pg = null; };
  const flowShot = (b, more) => { const a = b.aspect || 16 / 9, land = a >= 1.15; let w = F.ms, h = w / Math.max(1.42, Math.min(a, 2.1)); if (!land) { h = Math.min(F.bodyH * .62, w / Math.max(.72, a)); w = h * Math.max(.72, a); if (w > F.ms) { w = F.ms; h = w / Math.max(.72, a); } } const cap = b.caption ? 1 : 0, n = Math.ceil((h + lh * .9) / lh) + cap; if (n > R - 1) return plateBreak(b); if (row && row + n > R) { if (!more) return plateBreak(b); floats.push(Object.assign(() => { body(); shot(b, w, h, n, cap); }, { flow: 1, alone: () => plate(b) })); return; } need(n); shot(b, w, h, n, cap); };
  const shot = (b, w, h, n, cap) => { const y = top + row * lh + (row ? lh * .5 : 0); img(b, (PW - w) / 2, y, w, h, 'plate'); if (cap) line1(b.caption, PW / 2, y + h + lh * .78, fs * .78, { al: 'c', c: SOFT }); row += n; };
  const plate = (b) => { page('plate', { chap }); const h = Math.min(PH * .66, b.aspect > 1.15 ? PW / 1.3 : 1e9); img(b, 0, 0, PW, h, 'bleed'); const y = h + (PH - h) * .34; if (b.id === 'shot') { if (b.caption) line1(b.caption, PW / 2, y, 11 * k, { al: 'c', c: SOFT, sp: .06 }); return; } line1(b.caption, PW / 2, y, 21 * k, { f: 'brush', al: 'c', sp: .12 }); if (b.sub) line1(b.sub, PW / 2, y + 24 * k, 9.2 * k, { al: 'c', c: SOFT, sp: .08 }); };
  const poem = (b) => {
    const all = b.lines.map((l) => l.replace(/，/g, '')), noteS = Math.max(8.4 * k, F.phone ? 12 : 0), y0 = top - 4 * k;
    const nb = [['史', RED, b.fact], ['演', BLUE, b.lie]].filter((x) => x[2]), emN = Math.floor((F.ms - noteS * 2.2) / noteS), hN = nb.reduce((a, x) => a + breakLines(x[2], emN).length * noteS * 1.7 + noteS * .7, 0);
    // 一页诗的版式：字号由“列高”和“列数”共同决定
    const plan = (L, first, notes) => {
      const yN = PH - F.bottom - (notes ? hN : -30 * k) + 8 * k, avail = yN - y0 - 50 * k, s0 = first ? 52 * k + (b.note ? 8 * k : 0) : 6 * k, wB = F.ms - s0 - 8 * k;
      const fit = (pair) => { const cols = []; if (pair) for (let i = 0; i < L.length; i += 2) cols.push([L[i], L[i + 1] || '']); else L.forEach((l) => cols.push([l])); const chars = Math.max(...cols.map((c) => c.reduce((a, l) => a + [...l].length, 0) + (c.length > 1 && c[1] ? .9 : 0))); return { cols, chars, yN, avail, s0, wB, notes, first, s: Math.min(36 * k, avail / (chars * 1.12), wB / (cols.length - .4) / 1.26) }; };
      if (!F.phone) return fit(L.length > 8); const a = fit(false), c = fit(true); return L.length > 4 && c.s > a.s ? c : a;
    };
    let P = [plan(all, true, true)];
    // 手机上的长诗分作几页，不缩成蝇头小字；放不下的史注另起一页
    if (F.phone && P[0].s < 15) { const n = all.length; out: for (let m = 1; m <= 8; m++) for (const own of [1, 0]) { const q = Math.ceil(n / m / 2) * 2, T2 = []; for (let i = 0; i < n; i += q) T2.push(plan(all.slice(i, i + q), !i, !!own && i + q >= n)); P = T2; if (T2.every((x) => x.s >= 15)) break out; } if (!P[P.length - 1].notes) P.push({ only: 1 }); }
    for (const p of P) {
      page('poem', { chap }); if (p.only) { notes(b, nb, emN, noteS, top + 20 * k); continue; }
      const { cols, chars, avail, s0, wB, s, yN } = p; let step = Math.min(s * 2.05, (wB - s) / Math.max(1, cols.length - 1)); if (cols.length > 10) step = Math.min(s * 1.62, step);
      const dy = Math.max(0, (avail - chars * s * 1.12) * .42), right = mx + F.ms - 6 * k, tw = 17 * k;
      if (p.first) { V(b.title, right - tw / 2, y0 + dy, tw * 1.12, { ls: 1.1 }); V(b.author, right - tw / 2 - 1 * k, y0 + dy + [...b.title].length * tw * 1.12 * 1.1 + 12 * k, 9.4 * k, { f: 'kai', c: SOFT, ls: 1.25 }); if (b.note) V(b.note, right - tw * 1.75, y0 + dy + 4 * k, 8.4 * k, { f: 'kai', c: RED, ls: 1.16 }); }
      const x1 = mx + F.ms - s0 - s / 2 + 4 * k, slack = x1 - (cols.length - 1) * step - mx - s / 2; let x = x1 - Math.max(0, Math.min(slack / 2, p.first ? 40 * k : 1e9)); const ys = y0 + dy + 10 * k;
      cols.forEach((c) => { let y = ys; c.forEach((l) => { if (l) { V(l, x, y, s, { ls: 1.12, f: 'brush' }); y += ([...l].length + .8) * s * 1.12; } }); x -= step; });
      if (p.notes) notes(b, nb, emN, noteS, yN);
    }
  };
  const notes = (b, nb, emN, noteS, y) => { if (b.year) line1(b.year, mx, y - 20 * k, noteS * .92, { c: SOFT }); rule(mx, y - 14 * k, mx + F.ms, y - 14 * k, FAINT, .5); for (const [t, c, tx] of nb) { const L2 = breakLines(tx, emN); seal(t, mx + noteS * .62, y + noteS * .52, noteS * 1.24, { c }); L2.forEach((g, i) => T(g, mx + noteS * 2.2, y + i * noteS * 1.7 + by(noteS), noteS, 'kai', '#5b5046')); y += L2.length * noteS * 1.7 + noteS * .7; } };
  const mine = (b) => { page('mypoem', { chap }); const L = b.lines, hand = hasAll('cur', L.join('')) ? 'cur' : 'brush', max = Math.max(...L.map((l) => [...l].length)); const s = Math.min(29 * k, PH * .5 / (max * 1.12)), step = Math.min(s * 1.95, (F.ms - 90 * k) / Math.max(1, L.length - 1)), bw = (L.length - 1) * step; const ti = b.title === '无题' ? '无题' : b.title; let x = PW / 2 + (bw + 46 * k) / 2; const y0 = Math.max(PH * .15, (PH - 60 * k - max * s * 1.12 - 60 * k) * .42); V(ti, x, y0, 15 * k, { ls: 1.14 }); x -= 46 * k; let end = y0; L.forEach((l) => { const h = V(l.replace(/[。]/g, '').replace(/，/g, '　'), x, y0 + 8 * k, s, { f: hand, ls: 1.12 }); end = Math.max(end, y0 + h); x -= step; }); const sx = x + step - 0 * k; seal(nameSeal(b.author), sx, end + 34 * k, 25 * k); const w = b.coop ? `与${b.with || '友人'}同作` : b.with ? `与${b.with}斗诗时作` : '途中作'; line1(`${b.author} · ${w}`, PW / 2, PH - 72 * k, 8.8 * k, { al: 'c', c: SOFT }); };
  const ending = (b) => { flushFloats(); page('ending', { chap }); const y = PH * .15; line1('结局', PW / 2, y, 9 * k, { al: 'c', c: RED, sp: .5 }); line1(b.title, PW / 2, y + 52 * k, 36 * k, { f: 'brush', al: 'c', sp: .16 }); rule(PW / 2 - 14 * k, y + 74 * k, PW / 2 + 14 * k, y + 74 * k, RED, .6); const em = F.em - (F.phone ? 0 : 4), s = fs, x = (PW - em * s) / 2; let yy = y + 108 * k; for (const p of b.text.split('\n')) yy += para(p, x, yy, em, s, { ind: 2, lh }) + lh * .35; };

  const chapter = (c) => {
    chap = c; floats = []; page('opener', { chap: c, title: `${c.no}　${c.title}` }); at[c.id] = pages.length;
    img({ id: 'card', art: c.art }, 0, PH * .40, PW, PH * .60, 'mist'); const x = PW - mx - 20 * k, n = [...c.title].length, s = Math.min(56 * k, PH * .36 / (n * 1.12)); V(c.title, x, top - 8 * k, s, { ls: 1.1 }); V(c.no, x - s * .5 - 22 * k, top - 2 * k, 13 * k, { f: 'kai', c: RED, ls: 1.24 }); const parts = c.sub.split(' · '); V(parts.join('　'), x - s * .5 - 45 * k, top - 2 * k, 10 * k, { f: 'kai', c: SOFT, ls: 1.2 });
    if (c.battery != null) pg.ops.push({ o: 'b', x: mx, y: top - 4 * k, k, v: c.battery }), line1(`${c.battery}%`, mx + 21 * k, top + 3.6 * k, 8 * k, { f: 'en', c: SOFT });
    pg = null; row = 0; const B = c.blocks;
    B.forEach((b, i) => { const nx = B[i + 1];
      if (b.t === 'p') flowPara(b); else if (b.t === 'quote') flowQuote(b, !!nx && nx.t === 'p'); else if (b.t === 'sep') { need(1); if (row) row++; }
      else if (b.t === 'illus' && b.id === 'shot') flowShot(b, B.slice(i + 1).some((q) => q.t === 'p' || q.t === 'quote'));
      else if (b.t === 'ending') { ending(b); pg = null; }
      else { const f = b.t === 'illus' ? () => plate(b) : b.t === 'poem' ? () => poem(b) : () => mine(b); if (pg && pg.kind === 'text' && row < R * .6 && B.slice(i).some((q) => q.t === 'p' || q.t === 'quote')) floats.push(f); else { flushFloats(); f(); pg = null; } } });
    flushFloats(1); pg = null;
  };
  // 逐章试排几种版心行数，避免章末或插图前只剩一两行的残页
  const runts = (a) => pages.slice(a).reduce((q, p) => { if (p.kind !== 'text') return q; const n = p.ops.some((o) => o.o === 'i') ? (p.ops.filter((o) => o.o === 't').length < 4 ? 3 : 99) : (Math.max(0, ...p.ops.map((o) => o.y)) - top) / lh; return q + (n < 2.2 ? 10 : n < 4.2 ? 4 : 0) + .4; }, 0);
  const span = F.phone ? [0] : [0, 1, -1, -2]; for (const c of ms.chapters) { const a = pages.length; let best = null; for (const d of span) { pages.length = a; R = F.rows + d; chapter(c); const v = runts(a) + Math.abs(d) * .3; if (!best || v < best.v) best = { v, d }; } if (span.length > 1 && best.d !== span[span.length - 1]) { pages.length = a; R = F.rows + best.d; chapter(c); } }

  if (!ms.done && ms.unfinished) { chap = null; page('tail'); line1('未完', PW / 2, PH * .38, 25 * k, { f: 'brush', al: 'c', sp: .3 }); ms.unfinished.forEach((t, i) => line1(t, PW / 2, PH * .38 + (36 + i * 20) * k, 10 * k, { al: 'c', c: SOFT })); }
  // ---- 附录 ----
  const head = (a) => { page('app', { title: `${a.no}　${a.title}`, chap: { title: a.title } }); at[a.id] = pages.length; line1(a.no, mx, top + 6 * k, 9.4 * k, { c: RED }); line1(a.title, mx, top + 38 * k, 25 * k, { f: 'brush', sp: .06 }); rule(mx, top + 52 * k, mx + F.ms, top + 52 * k, FAINT); return top + 74 * k; };
  const lim = PH - F.bottom;
  for (const a of ms.appendix) { let y = head(a); const s = fs * .93, l = s * 1.7, more = (h) => { if (y + h > lim) { page('app', { chap: { title: a.title } }); y = top; } };
    if (a.id === 'facts') { if (a.intro) y += para(a.intro, mx, y, F.ms / s, s, { c: SOFT, lh: l }) + l * .4;
      const M = { shi: ['史', RED], yan: ['演', BLUE], yi: ['疑', OCHRE] }, em = Math.floor((F.ms - s * 2.4) / s);
      for (const g of a.groups) { const first = breakLines((g.shi[0] || g.yan[0] || ''), em).length; more(l * (2.2 + first)); y += l * .35; line1(g.title, mx, y + by(s * 1.5), s * 1.6, { f: 'brush' }); line1(g.no, mx + F.ms, y + by(s * 1.5), s * .82, { al: 'r', c: SOFT }); y += l * 1.55; for (const q of ['shi', 'yan', 'yi']) for (const tx of g[q]) { const L = breakLines(tx, em); more(L.length * l); seal(M[q][0], mx + s * .68, y + s * .5, s * 1.24, { c: M[q][1] }); L.forEach((z, i) => T(z, mx + s * 2.4, y + by(s) + i * l, s)); y += L.length * l + l * .22; } y += l * .5; } }
    else { const em = Math.floor(F.ms / fs); for (const p of a.people) { const L = breakLines(p.text, em), N = p.note ? breakLines(p.note, em) : []; more((L.length + N.length) * lh + 52 * k); const w = line1(p.name, mx, y + 18 * k, 21 * k, { f: 'brush' }); line1(p.alive || (p.fict ? '此人史书不载' : ''), mx + w + 9 * k, y + 17 * k, 8.4 * k, { c: SOFT }); y += 34 * k; [...L, ...N].forEach((g, i) => T(g, mx, y + by(fs) + i * lh, fs, 'kai', i < L.length ? INK : '#6a5d50')); y += (L.length + N.length) * lh + 19 * k; }
      if (a.others.length) { const O = a.others.map((t) => breakLines(t, em, {})); more(O[0].length * lh + 30 * k); rule(mx, y, mx + 24 * k, y, RED, .6); y += 16 * k; O.forEach((L) => { more(L.length * lh); L.forEach((g, i) => T(g, mx, y + by(fs) + i * lh, fs, 'kai', '#5b5046')); y += L.length * lh + lh * .3; }); } } }
  // ---- 版权页 ----
  page('colo', { title: '版权页', chap: null }); { const s = Math.max(8.3 * k, F.phone ? 12 : 0), em = Math.floor(F.ms / s), l = s * 1.75; const P = ms.colophon.map((t) => breakLines(t, em)), h = P.reduce((a, L) => a + L.length * l + l * .45, 0); let y = lim - h; const info = [['书名', `${ms.title}　${ms.subtitle}`], ['作者', ms.author], ['成书', ms.date], ['篇幅', `${ms.chapters.length === 1 ? '一章' : cn(ms.chapters.length) + '章'}，正文约${wan(ms.words)}字`], ...(ms.playtime ? [['行程', ms.playtime]] : [])]; const yi = y - 40 * k - info.length * l * 1.1; info.forEach(([a, b], i) => { line1(a, mx, yi + i * l * 1.1, s, { c: SOFT }); line1(b, mx + s * 3.2, yi + i * l * 1.1, s); }); rule(mx, y - 18 * k, mx + F.ms, y - 18 * k, FAINT); P.forEach((L) => { L.forEach((g, i) => T(g, mx, y + by(s) + i * l, s, 'kai', '#5b5046')); y += L.length * l + l * .45; }); seal(ms.title, mx + F.ms - 15 * k, yi + 10 * k, 30 * k); }
  page('back', { chap: null }); seal('在场', PW / 2, PH * .47, 26 * k); 
  // ---- 目录落页码、版心、页码 ----
  tocs.forEach((p, i) => { if (!i) { line1('目录', mx, top + 26 * k, 25 * k, { f: 'brush', sp: .3 }, p); } const r = rows.slice(i * per, i * per + per); r.forEach((e, j) => { const tx = rows.some((q) => [...q.no].length > 4) ? 66 * k : 46 * k, y = (i ? top + 20 * k : tocTop + 18 * k) + j * rowH, no = String(at[e.ref] || ''), s1 = 15.5 * k; line1(e.no, mx, y, 8.6 * k, { c: e.app ? SOFT : RED }, p); const w = line1(e.title, mx + tx, y + 1 * k, s1, { f: 'brush', sp: .04 }, p); if (e.sub) line1(e.sub, mx + tx, y + 14.5 * k, 7.6 * k, { c: SOFT }, p); const pn = line1(no, mx + F.ms, y, 10.5 * k, { f: 'en', al: 'r' }, p); p.ops.push({ o: 'd', x1: mx + tx + w + 9 * k, x2: mx + F.ms - pn - 8 * k, y: y - 2.4 * k }); p.links.push({ x: mx, y: y - 16 * k, w: F.ms, h: rowH - 4, page: at[e.ref] }); }); });
  pages.forEach((p, i) => { p.no = i + 1; if (!['text', 'app', 'poem', 'mypoem', 'ending'].includes(p.kind)) return; const odd = p.no % 2 === 1; if (F.phone) { if (p.kind === 'text' || p.kind === 'app') line1(p.chap?.title || '', PW / 2, top - 24, 11, { al: 'c', c: FAINT }, p); line1(String(p.no), PW / 2, PH - 20, 11, { f: 'en', al: 'c', c: FAINT }, p); return; } const x = odd ? PW - mx * .46 : mx * .46; line1(String(p.no), x, PH - 40 * k, 8.6 * k, { f: 'en', al: 'c', c: SOFT }, p); if (p.kind === 'text' || p.kind === 'app') { p.ops.push({ o: 'y', x, y: PH * .30, k }); V(p.chap?.title || '', x, PH * .30 + 9 * k, 7.6 * k, { f: 'kai', c: SOFT, ls: 1.22 }, p); } });
  return { pages, F, at };
}
