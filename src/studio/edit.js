// 一次剪辑：剪辑表 + 舞台 + 字幕 + 卡片。frame(T) 完全由 T 决定。
import { openStage } from '../engine/cinema.js';
import { plan, srt } from './plan.js';
import { makeCard } from './cards.js';
import SCRIPTS from './scripts.js';
import PINYIN from './pinyin.js';
const json = (u) => fetch(u).then((r) => r.ok && r.headers.get('content-type')?.includes('json') ? r.json() : null).catch(() => null);
const io = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
let man; const manifest = () => man ||= json('assets/audio/manifest.json');
export const hasScript = (id) => !!SCRIPTS[id];
/** 只算剪辑表（时长、字幕），不开舞台 */
export async function makePlan({ book, id, mode = 'poem', lang = 'zh' }) {
  const poem = Object.values(book.poems).find((p) => p.cine === id) || null, script = SCRIPTS[id]; const tl = await json(`assets/audio/cine/${id}.json`); if (!tl) throw new Error('缺少时间轴 ' + id);
  const narr = mode === 'explain' ? await json(`assets/audio/studio/${id}_${lang === 'en' ? 'en' : 'zh'}.json`) : null, M = await manifest(); const P = plan({ id, mode, lang, tl, poem, script, narr, py: PINYIN[id], music: M?.music?.[script?.music || 'title'] }); P.enLines = tl.en; P.poem = poem; P.py = PINYIN[id];
  P.srtCaps = P.caps || tl.lines.map((l, i) => ({ a: l.start, b: Math.min(l.end + 2.4, tl.lines[i + 1]?.start - .1 || 1e9), zh: poem?.lines[l.i], en: poem?.en[l.i], py: PINYIN[id]?.[l.i] })); P.srt = (m) => srt(P.srtCaps, m); return P;
}
export async function openEdit({ renderer, w, h, samples = 4, shadow = 2048, book, id, mode = 'poem', lang = 'zh', subs = 'both', subSize = 1, body }) {
  const P = await makePlan({ book, id, mode, lang }), S = await openStage({ renderer, w, h, samples, shadow, id, book, body, subs: subs === 'none' ? 'none' : subs, subSize }), U = S.post.u; const cards = new Map(), v = w < h; if (P.caps) { S.capL = P.caps; if (S.captions) S.captions.all = true; }
  const zone = v ? [0, -.30] : [.30, 0]; // 讲解卡在一侧时，画面主体让到另一侧
  S.after = () => { const s = E.seg, T = E.T; if (!s) return; if (S.tt && !s.title) S.tt.forEach((x) => { x.m.visible = false; }); if (P.mode === 'poem') return; if (S.captions && !P.caps) return;
    let k = 0; const i = P.segs.indexOf(s), n = P.segs[i + 1]; if (s.cut === 'dip' && i) k = Math.max(k, 1 - (T - s.a) / .32); if (n?.cut === 'dip') k = Math.max(k, 1 - (s.b - T) / .26); if (k > 0) { const f = U.uFade.value, q = io(k), c = P.dark ? [.03, .03, .045] : [.937, .902, .824]; if (q > f.w) f.set(c[0], c[1], c[2], q); } if (s.cut === 'flash') { const q = 1 - (T - s.a) / .16; if (q > 0) { const f = U.uFade.value; if (q * .5 > f.w) f.set(.02, .02, .03, q * .5); } } if (s.card || s.under) { U.uBloom.value *= .6; } };
  const E = { S, P, dur: P.dur, w, h, seg: null, T: 0,
    frame(T) {
      T = Math.min(T, P.dur - .001); E.T = T; const i = Math.max(0, P.segs.findIndex((q) => T >= q.a && T < q.b)), s = E.seg = P.segs[i]; const k = s.hold ? 0 : (T - s.a) / (s.b - s.a), t = s.s0 + (s.s1 - s.s0) * k;
      let p = 0; if (s.panel) p = io((T - s.a) / .9); else if (P.segs[i - 1]?.panel && s.cut === 'cut') p = 1 - io((T - s.a) / .6); S.off = p ? [zone[0] * p, zone[1] * p] : null; S.capT = P.caps ? T : undefined; if (S.captions) S.captions.base = undefined;
      for (const c of P.cards) { const on = T >= c.a && T < c.b; let q = cards.get(c); if (on && !q) cards.set(c, q = makeCard(S, c, { poem: P.poem, py: P.py, mode: subs, k: subSize > 1 ? 1.08 : 1 })); if (on) q.update(T); else if (q) { q.dispose(); cards.delete(c); } }
      S.frame(t); },
    srt: (m) => P.srt(m === 'none' ? 'both' : m || subs), dispose() { cards.forEach((c) => c.dispose()); S.dispose(); } };
  return E;
}
