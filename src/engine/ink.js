// 外传的墨：在主线里听见过引子（剧本写 @lead <外传id>）的外传，才在舆图上显出来。方案见 docs/V2/x_entry.md。
// 旧玩家、旧存档照旧全开；走完全书全开；引子所在的章还是旧版的，按外传自己的 unlock 开。
import { expr } from './story.js';
const F = (meta, S) => ({ ...meta?.xf, ...S?.flags }), idOf = (e) => e.def?.id || e.id;
/** 这一版之前就在玩的人：启动时记一次。存档没有 x_ink 的，也是那时候的 */
export function bootInk(meta, had) { if (meta.ink) return false; meta.ink = 1; if (had) meta.old = 1; return true; }
export const isOld = (meta, S) => !!(meta?.old || S?.chapter && !S._x && !S.flags?.x_ink);
export const done = (meta, S, e) => { const f = F(meta, S); return !!(f[`x_${e.id}_done`] || f[`x_${idOf(e)}_done`] || f[`${idOf(e)}_done`]); };
export const heard = (meta, S, e) => !!(S?.flags?.['x_seen_' + e.id] || meta?.leads?.includes(e.id));
/** 那一章走完了也没碰见引子：卷末补上（meta.late 记着，要洇墨）；只看走到过哪一章也算得出来（旧进度，不洇墨） */
const at = (B, id) => (B.chapters || []).findIndex((c) => c.id === id);
export const late = (meta, S, e) => !heard(meta, S, e) && !!meta?.late?.includes(e.id);
const passed = (B, meta, S, e) => { const k = e.lead ? at(B, e.lead.ch) : -1; return k >= 0 && [S?._x ? '' : S?.chapter, ...(meta?.chs || [])].some((c) => at(B, c) > k); };
export const fill = (g, ch) => { const L = (g.book.encounters || []).filter((e) => e.lead?.ch === ch && live(g.book, e) && !heard(g.meta, g.state, e) && !g.meta.late?.includes(e.id)); if (L.length) { (g.meta.late ||= []).push(...L.map((e) => e.id)); g.saveMeta(); } };
/** 舆图和卷末上写的那一句：听见的，和漏掉的，说法不一样 */
export const word = (meta, S, e) => heard(meta, S, e) ? e.lead?.hear : meta?.late?.includes(e.id) ? e.lead?.miss || e.lead?.hear : '';
const live = (B, e) => !!e.lead && (B.chapters || []).some((c) => c.id === e.lead.ch && c.world === '3d');
/** 舆图上有没有它 */
export const shown = (B, meta, S, e, has) => done(meta, S, e) || heard(meta, S, e) || !!meta?.open?.includes(e.id) || !!meta?.endings?.length || isOld(meta, S) || late(meta, S, e) || passed(B, meta, S, e) || !live(B, e) && has(e.unlock || '');
/** 墨没干：听见了（或者卷末刚补上），还没去过，也还没在舆图上看见过 */
export const wet = (meta, S, e) => (heard(meta, S, e) || late(meta, S, e)) && !done(meta, S, e) && !meta?.inked?.includes(e.id);
/** 听见了，还没去 */
export const waiting = (B, meta, S) => (B.encounters || []).filter((e) => (heard(meta, S, e) || late(meta, S, e)) && !done(meta, S, e));
/** 这篇外传的岔路，走过的 on */
export const paths = (B, meta, S, e) => { const L = Object.entries(B.roads || {}).filter(([, r]) => r.ch === 'x_' + e.id || r.ch === idOf(e)); return L.map(([id, r]) => ({ id, r, on: !!(S?.roads?.includes(id) || meta?.roads?.includes(id)) })); };
/** 值得再去一趟的话；没有就是空 */
export const again = (B, meta, S, e) => { const b = e.back; if (!b || !done(meta, S, e)) return ''; return b.road && paths(B, meta, S, e).some((p) => p.id === b.road && p.on) ? '' : b.text; };
/** 主线此刻要不要紧。要紧时墨点收起来，舆图上多一句话（books/<书>/hush.js） */
export const hushed = (g) => { const s = g.state, h = !s?._x && g.book.hush?.at?.[s?.chapter]; if (!h) return ''; for (const [c, t] of h) if (g.has(c)) return t; return ''; };
export const dot = (g) => !hushed(g) && (g.book.encounters || []).some((e) => wet(g.meta, g.state?._x ? g.bookState() : g.state, e));
/** @lead <id>。没登记的外传：什么也不做 */
export function lead(g, id) { const e = (g.book.encounters || []).find((x) => x.id === id); if (!e) return; const s = g.state, was = heard(g.meta, s, e); s.flags['x_seen_' + id] = true; if (!(g.meta.leads ||= []).includes(id)) { g.meta.leads.push(id); g.saveMeta(); } if (!was && !done(g.meta, s, e)) { g.audio.sfx('paint', .25); g.ui.inkDot?.(); } }
/** 舆图打开过，墨就干了；在图上见过的（L2）记下来，以后换了新版的章也不收回 */
export const dry = (g, L, L2 = []) => { let k = 0; for (const [key, A] of [['inked', L], ['open', L2]]) { const m = (g.meta[key] ||= []); for (const e of A) if (!m.includes(e.id)) { m.push(e.id); k = 1; } } if (k) g.saveMeta(); };
export const has = (get) => (c) => { try { return !!expr(c, get); } catch { return false; } };
