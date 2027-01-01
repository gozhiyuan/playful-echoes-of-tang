// 章末一页：舆图铺开，这一章的山水从白描洇成青绿，地名落印；墨线画到下一站，那边亮着；右边（竖屏在下边）是这一章得了什么、下一步去哪儿。
// 整段六秒不到，画面只由 t 决定（step(t)），点一下或按一下就跳到末尾。每章的“下一步”写在书里（books/<书>/next.js）。
import './zhangmo.css';
import { h, btn, seal, enter, leave, CN, reduced, trapFocus } from './dom.js';
import { cardURL } from './cardart.js';
import { paintWash, MW, MH, P } from './mapart.js';
import { spots } from './map.js';
import { noise2 } from './ink.js';
import { tally, stars, pagesAt } from './quest.js';
import { waiting } from '../engine/ink.js';
const two = n => n === 2 ? '两' : CN(n), cl = x => Math.max(0, Math.min(1, x)), io = x => { x = cl(x); return x * x * (3 - 2 * x); }, seg = (t, a, b) => cl((t - a) / (b - a)), main = id => /^ch\d+$/.test(id);
/** 时刻表（秒） */
const T = { wash: .55, washed: 2.7, name: 2.25, slip: 1.1, done: 2.95, move: 3.25, moved: 4.45, line: 3.85, lined: 4.95, next: 5, end: 5.75 };

/** 主线九章走到第几章：[{id, 字, on 走过, nx 下一站, b 外篇}] */
export function beads(chapters, cur, nx, been) {
  const i = chapters.findIndex(c => c.id === cur), L = chapters.map((c, k) => ({ id: c.id, b: !main(c.id), on: k <= i && (main(c.id) || c.id === cur || been.has(c.id)), nx: c.id === nx, t: main(c.id) ? /^第(.)章/.exec(c.no || '')?.[1] || (c.no || '')[0] || '' : '' })); return L.filter(q => !q.b || q.on || q.nx);
}
/** 这一章在图上的落脚处：places 里登记过的，或者 next.js 里给了经纬度的 */
const spotOf = (B, L, id) => L.find(l => l.id === B.next?.[id]?.at?.id) || L.find(l => (l.p.ch || []).includes(id));

function rowsOf(ui, ch, s) {
  const Q = tally(ui, ch, s), B = ui.book_, b0 = s.c0?.bond || {}, bonds = Object.entries(s.bond || {}).map(([id, v]) => [id, v - (b0[id] ?? v)]).filter(([id, d]) => d && B.cast?.[id]), side = Q.sides.filter(q => q.on), pg = pagesAt(ui, null, s), of = (a, b) => `${CN(a)} / ${CN(b)}`;
  const row = (t, v, ...k) => h('div.ce-r', null, h('span', { text: t }), h('b', { text: v }), k.length ? h('div', null, ...k) : null);
  const log = s.log || [], at = log.findLastIndex(l => l.t === 'chapter' && l.id === ch.id), pm = [...new Set(log.slice(Math.max(0, at)).flatMap(l => l.t === 'poem' ? [l.id] : l.t === 'illus' ? Object.keys(B.poems).filter(k => B.poems[k].cine === l.id) : []))].filter(id => B.poems[id]);
  return [pm.length ? row('诗', CN(pm.length) + '首', h('p', null, pm.slice(0, 6).map(id => h('span.zmw', { text: `《${B.poems[id].title}》` })), pm.length > 6 ? '……' : '')) : null, Q.cards.length ? row('意象', of(Q.got.length, Q.cards.length), Q.got.map(([id, c]) => h('i.cim', { title: c.name, style: { backgroundImage: `url(${cardURL(id, 300, c.cat)})` } }, h('em', { text: c.name })))) : null,
    Q.cx.length ? row('典故', of(Q.cg.length, Q.cx.length), h('p', null, Q.cg.slice(-5).map((id, i) => h('span.zmw', { text: (i ? '　' : '') + B.codex[id].title })), Q.cg.length > 5 ? '……' : '')) : null,
    side.length ? row('闲笔', of(side.filter(q => q.ok).length, side.length), h('p', null, side.map(q => h('span.ssq' + (q.ok ? '.ok' : ''), { text: q.title })))) : null,
    Q.trials.length ? row('关卡', of(Q.trials.reduce((a, t) => a + (t.r?.stars || 0), 0), Q.trials.length * 3), Q.trials.map(t => h('p.tl', null, h('span', { text: t.t.title }), stars(t.r?.stars || 0, 'sm')))) : null,
    pg.n ? row('残页', of(pg.n, pg.all)) : null,
    bonds.length ? row('羁绊', '', h('p', null, bonds.map(([id, d]) => h('span.bd1', null, h('b', { text: B.cast[id].name }), d > 0 ? `近了${CN(d)}分` : `远了${CN(-d)}分`)))) : null].filter(Boolean);
}

/** 全书走完：把走过的章从头列一遍 */
const roadOf = (B, L, ids) => ids.map(id => { const c = B.chapters.find(q => q.id === id); return h('div.ce-r.zm-r', null, h('span', { text: c.title }), h('b', { text: c.no }), h('small', { text: spotOf(B, L, id)?.p.name || '' })); });

// ---------- 路：一笔带着枯湿粗细的墨线 ----------
const K = .75; // 路那张画布比舆图小一号
function leg(a, b, side) { const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 1, q = Math.min(90, d * .16) * side, mx = (a.x + b.x) / 2 - dy / d * q, my = (a.y + b.y) / 2 + dx / d * q, n = Math.max(8, Math.ceil(d / 3)), L = []; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; L.push([u * u * a.x + 2 * u * t * mx + t * t * b.x, u * u * a.y + 2 * u * t * my + t * t * b.y]); } const c0 = Math.min(n * .3, 30 / 3), c1 = Math.min(n * .3, 48 / 3); return L.slice(c0 | 0, n + 1 - (c1 | 0)); }
function brush(g, L, from, to, { w = 7, a = .9, halo = true } = {}) {
  const n = L.length, wob = noise2(17), dot = (i, r, c) => { const [x, y] = L[i]; g.fillStyle = c; g.beginPath(); g.arc(x + (wob(i * .07, 3) - .5) * 5, y + (wob(5, i * .07) - .5) * 5, r, 0, 7); g.fill(); };
  if (halo) for (let i = from ? Math.min(n, from + 6) : 0; i < Math.min(n, to + 6); i++) dot(i, w * 1.05, 'rgba(243,234,212,.34)'); // 纸色垫一道，线才不陷进山里
  for (let i = from; i < Math.min(n, to); i++) { const u = i / n, press = (u < .08 ? 1.25 - u * 4 : .92) * (u > .82 ? 1 - (u - .82) * 2.6 : 1), r = w * .5 * press * (.62 + .76 * wob(i * .11, 9)); dot(i, r, `rgba(26,20,17,${a})`); if (wob(i * .5, 21) > .66) dot(Math.max(0, i - 1), r * 1.5, `rgba(26,20,17,${a * .22})`); }
}

/** ch 刚走完的一章，s 存档，next 下一章的 id（没有就是全书走完） */
export async function zhangmo(ui, ch, s, next) {
  const g = ui.game, B = ui.book_; if (!ch || g?.fast) return; const nc = B.chapters.find(c => c.id === next) || null, over = !nc && !__DEMO__, N = B.next || {}, been = new Set((s.log || []).filter(l => l.t === 'chapter').map(l => l.id)), idx = B.chapters.indexOf(ch);
  // ---- 图上的点 ----
  const { L } = spots(ui, s), walked = B.chapters.filter((c, i) => i < idx && (main(c.id) || been.has(c.id))).map(c => c.id); for (const id of [...walked, ch.id, next]) { const a = N[id]?.at; if (a && !L.some(l => l.id === a.id)) { const [x, y] = P(...a.ll); L.push({ id: a.id, p: { name: a.name }, x, y, art: a.art, on: id !== next }); } }
  const A = spotOf(B, L, ch.id), Z = nc && spotOf(B, L, next), way = [...walked, ch.id].map(id => spotOf(B, L, id)).filter((l, i, q) => l && l !== q[i - 1]), sfx = (id, v, r) => g?.audio?.sfx?.(id, v, r); if (!A) return;
  const W = await ui.loading(new Promise(r => setTimeout(() => r(paintWash(L, A)), 40)));
  const legs = (over ? way : [...way.slice(-1), Z].filter(Boolean)).map((l, i, q) => i && leg(q[i - 1], l, i % 2 ? 1 : -1)).filter(Boolean), old = over ? [] : way.map((l, i) => i && leg(way[i - 1], l, i % 2 ? 1 : -1)).filter(Boolean);
  const wc = h('canvas.zm-c', { width: W.W, height: W.H, style: { left: W.x0 + 'px', top: W.y0 + 'px', width: W.W + 'px', height: W.H + 'px' } }), wx = wc.getContext('2d'), rc = h('canvas.zm-c', { width: MW * K, height: MH * K, style: { width: MW + 'px', height: MH + 'px' } }), rx = rc.getContext('2d'); rx.scale(K, K); W.before.className = 'zm-c'; for (const q of old) brush(rx, q, 0, q.length, { w: 4.2, a: .3, halo: false });
  const at = l => ({ left: l.x + 'px', top: l.y + 'px' }), pin = (l, cls, kid) => h('div.zm-pin.' + cls, { style: at(l) }, kid), pa = pin(A, 'me', seal(A.p.name, { cls: 'zm-q' })), pz = Z && pin(Z, 'to', [h('i.zm-glow'), h('i.zm-ring'), h('span', { text: Z.p.name })]), rest = [...new Set(over ? way.filter(l => l !== A) : [])].map(l => pin(l, 'was' + (B.places[l.id] ? '' : '.x'), seal(l.p.name, { cls: 'zm-q.tiny' })));
  const world = h('div.zm-w', null, W.before, wc, rc, rest, pa, pz), view = h('div.zm-v', null, world);
  // ---- 题签与右页 ----
  const slip = h('div.zm-t', { 'aria-hidden': 'true' }, h('em', { text: ch.no || '' }), h('h1', null, [...(ch.title || '')].map((c, i) => h('b', { text: c, style: { '--i': i } }))), seal('成', { cls: 'zm-s' }));
  const rows = over ? roadOf(B, L, [...walked, ch.id]) : rowsOf(ui, ch, s); rows.forEach((r, i) => r.style.setProperty('--i', i)); const D = beads(B.chapters, ch.id, next, been), all = D.filter(q => !q.b).length, did = D.filter(q => !q.b && q.on).length, line = nc ? N[next]?.say : over ? N.done?.say : '';
  const canOut = nc && !B.hush?.noout?.includes(ch.id) && waiting(B, g.meta, s).length; let out = null, fin = false, finAt = 0, gone = false, done; const p = new Promise(r => done = r), end = () => { if (gone || !fin || performance.now() - finAt < 250) return; gone = true; done(); };
  const go = btn('eot-ink.zm-go', over ? '看结局' : '往下走', end), walk = canOut ? btn('eot-plain.zm-o', '画外走走', async () => { if (gone || !fin) return; const r = await ui.map({ title: true, save: s }); if (r?.explore) { out = r; end(); } else go.focus({ preventScroll: true }); }) : null;
  const bar = h('div.zm-d', { role: 'img', 'aria-label': `${CN(all)}章过了${two(did)}章` }, h('span', null, D.map(q => h('i' + (q.b ? '.b' : '') + (q.on ? '.on' : '') + (q.nx ? '.nx' : ''), { text: q.t }))), h('small', { text: did === all ? `${CN(all)}章都走完了` : `${CN(all)}章过了${two(did)}章` }));
  const nextEl = h('div.zm-n', null, nc || over ? [h('em', { text: over ? '全书' : '下一步' }), h('h2', { text: nc ? `${nc.no} ${nc.title}` : N.done?.title || '' }), nc && h('small', { text: nc.sub || '' }), line && h('p', { text: line })] : null, h('div.zm-b', null, go, walk));
  const panel = h('aside.zm-p' + (rows.length ? '' : '.few') + (over ? '.all' : ''), null, bar, rows.length ? h('div.zm-l.eot-scroll', null, rows) : null, nextEl), hint = h('p.zm-f', { text: (ui.input.touch ? '点一下' : '按空格') + '，直接看结果' });
  const el = h('div.cend', { role: 'dialog', 'aria-label': `${ch.no}${ch.title}，走完了。${nc ? `下一步：${nc.no}${nc.title}。${line || ''}` : ''}` }, view, h('i.zm-e'), slip, panel, hint);
  const list = panel.querySelector('.zm-l'), more = () => list?.classList.toggle('more', list.scrollHeight - list.scrollTop - list.clientHeight > 8); list?.addEventListener('scroll', more, { passive: true }); // 底下还有：末尾淡出去
  // ---- 镜头：先看着这一处，再退开，两处都在 ----
  let c1, c2; const cams = () => {
    const vw = el.clientWidth || innerWidth, vh = el.clientHeight || innerHeight, tall = vw < vh * .8, pw = tall ? 0 : panel.offsetWidth, ph = tall ? panel.offsetHeight : 0, sl = over && tall ? 78 : slip.offsetWidth + slip.offsetLeft, fit = (k, cx, cy, sx, sy, w, hh) => { k = Math.max(k, w / MW, hh / MH); return { k, x: Math.min(0, Math.max(w - MW * k, sx - cx * k)), y: Math.min(0, Math.max(hh - MH * k, sy - cy * k)) }; };
    c1 = fit(Math.max(.8, Math.min(1.3, Math.max(vw, vh) / 1000)), A.x, A.y, vw / 2 + (tall ? sl * .3 : 0), vh * (tall ? .34 : .5), vw, vh); const Q = over ? way : [A, Z].filter(Boolean), xs = Q.map(l => l.x), ys = Q.map(l => l.y), a = Math.min(...xs), b = Math.max(...xs), c = Math.min(...ys) - 60, d = Math.max(...ys) + (tall ? 110 : 40), w = vw - pw, hh = vh - ph, px = tall ? over ? 22 : 48 : 92, py = Math.min(70, hh * .12), fw = w - sl - px * 2, fh = hh - py * 2;
    c2 = fit(Math.min(c1.k, fw / Math.max(1, b - a), fh / Math.max(1, d - c)), (a + b) / 2, (c + d) / 2, sl + (w - sl) / 2, hh / 2, w, hh);
  };
  // ---- 演 ----
  let t = 0, seen = -1, drawn = legs.map(() => 0); const cues = [[.05, () => sfx('page', .5)], [T.wash, () => sfx('paint', .5)], [T.slip, () => el.classList.add('s-slip')], [T.name, () => { el.classList.add('s-name'); sfx('stamp', .4, 1.12); }], [T.done, () => { el.classList.add('s-done'); setTimeout(() => sfx('stamp', .8, .92), 110); }], [T.move, () => { el.classList.add('s-panel'); sfx('page', .35, 1.1); }], [T.line, () => legs.length && sfx('brush', .5)], [T.next, () => { el.classList.add('s-next'); if (over) sfx('success', .5); }]]; let ci = 0;
  const step = () => {
    while (ci < cues.length && t >= cues[ci][0]) cues[ci++][1](); const r = Math.round(W.R * (1 - (1 - seg(t, T.wash, T.washed)) ** 1.7)); if (r !== seen) { seen = r; W.wash(wx, r); }
    const m = io(seg(t, T.move, T.moved)), k = c1.k + (c2.k - c1.k) * m; world.style.transform = `translate(${(c1.x + (c2.x - c1.x) * m).toFixed(2)}px,${(c1.y + (c2.y - c1.y) * m).toFixed(2)}px) scale(${k.toFixed(4)})`; world.style.setProperty('--k', (1 / k).toFixed(4));
    const u = seg(t, T.line, T.lined) * legs.length; legs.forEach((q, i) => { const to = Math.round(io(u - i) * q.length); if (to > drawn[i]) { brush(rx, q, drawn[i], to, over ? { w: 5.5, a: .78 } : {}); drawn[i] = to; } });
  };
  const finish = quick => { if (fin) return; t = T.end; if (quick) { el.classList.add('now', 's-slip', 's-name', 's-done', 's-panel', 's-next'); ci = cues.length; sfx('stamp', .7, .92); } step(); fin = true; finAt = performance.now(); el.classList.add('fin'); if (!ui.input.touch) go.focus({ preventScroll: true }); };
  const pop = ui.open('cend', e => {
    if (e.key === 'Tab') return false; const hot = el.contains(document.activeElement) && document.activeElement.closest('.zm-b button');
    if (['Enter', 'Space', 'KeyE', 'Escape'].includes(e.code)) { if (e.repeat || e.code === 'Escape' && fin) return true; if (!fin) finish(true); else if (hot && e.code !== 'KeyE') return false; else (hot || go).click(); return true; }
    if (/^Arrow(Left|Right)$/.test(e.code) && walk) { (hot === go ? walk : go).focus(); return true; } if (/^Arrow(Up|Down)$/.test(e.code)) { list?.scrollBy({ top: e.code === 'ArrowDown' ? 90 : -90, behavior: 'smooth' }); return true; } return true;
  });
  el.addEventListener('click', e => { if (!fin && !e.target.closest('button')) finish(true); }); const rs = () => { cams(); step(); more(); }; addEventListener('resize', rs);
  ui.layer.append(el); trapFocus(el); rs(); let raf = 0, last = performance.now(); const free = !g.override, quiet = () => 0; let hold = 0;
  enter(el); if (reduced()) finish(true); else { const tick = now => { t += Math.min(.1, Math.max(0, (now - last) / 1000)); last = now; if (gone || fin || raf < 0) return; if (t >= T.end) finish(false); else { step(); raf = requestAnimationFrame(tick); } }; raf = requestAnimationFrame(n => { last = n; tick(n); }); }
  if (free) hold = setTimeout(() => { if (!gone && !g.override) g.override = quiet; }, 700); // 盖严了：底下那处三维景不必再画
  el._zm = { get t() { return t; }, to: x => { cancelAnimationFrame(raf); raf = -1; t = x; x >= T.end ? finish(false) : step(); } }; // 截图、测试用：停在第几秒
  try { await p; } finally { clearTimeout(hold); if (g.override === quiet) g.override = null; cancelAnimationFrame(raf); removeEventListener('resize', rs); pop(); } if (out) g._out = out; await leave(el, reduced() ? 60 : 500); W.before.width = W.after.width = wc.width = rc.width = 1;
}
