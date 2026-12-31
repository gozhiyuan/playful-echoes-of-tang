// 任务感：目标达成的一枚印、闲笔出现与了却、关卡评分（章末那一页在 zhangmo.js）
import { h, btn, seal, sleep, enter, leave, CN, reduced, trapFocus } from './dom.js';
import { evalExpr } from './expr.js';
const sfx = (ui, id, v = .7, r) => ui.game?.audio?.sfx?.(id, v, r);
const evOf = (ui, s) => x => { if (x === undefined || x === '') return true; const g = ui.game; try { return g?.has && s === g.state ? !!g.has(x) : !!evalExpr(x, s); } catch { return false; } };

/** 目标换了：如果旧目标确实完成，就在原处盖一枚“成”，返回 true（新目标稍后再出） */
export function goalDone(ui, old, text, key) {
  const g = ui.game; if (g?.modeOn || ui._goalMode) { ui._goalMode = !!g?.modeOn; return false; } const same = ui._goalKey === key; ui._goalKey = key; if (!old || !same || g?.fast) return false; const L = g?.chapter?.goals || [], q = L.find(x => x.text === old); if (!q?.if || g.has(q.if)) return false;
  const e = h('div.gdone', null, h('i.tick'), h('div', null, h('span.gt', { text: old.replace(/（[^（）]*，手机[^（）]*）/, '') })), seal('成', { cls: 'gs' })); ui.hudEl.append(e); enter(e); setTimeout(() => sfx(ui, 'stamp', .55), reduced() ? 0 : 520); setTimeout(() => leave(e, 420), 1650); return true;
}

export const sideState = (ui, ch, s, ev) => (ch?.sides || []).map(q => { const ok = !!q.done && ev(q.done); return { ...q, ch, ok, on: ok || !q.if || ev(q.if) }; });
/** 闲笔的出现/了却，各报一次。s.sq = {'章:id':1|2} */
export function watchSides(ui) {
  const g = ui.game, s = ui.state; if (!g?.playing || !s?.chapter || ui._talk || g.fast) return; const ch = g.chapter; if (!ch?.sides) return; const fresh = !s.sq; const Q = s.sq ||= {}, quiet = fresh && s.playtime > 40, ev = evOf(ui, s);
  for (const q of sideState(ui, ch, s, ev)) { const k = ch.id + ':' + q.id, n = q.ok ? 2 : q.on ? 1 : 0; if (!n || (Q[k] || 0) >= n) continue; const was = Q[k] || 0; Q[k] = n; if (quiet) continue; if (n === 2) { ui.unlock({ kind: 'sidedone', id: q.id, title: q.title, sub: '已落墨' }); setTimeout(() => sfx(ui, 'stamp', .6), 350); } else if (!was) { ui.unlock({ kind: 'side', id: q.id, title: q.title, sub: '记在行卷·行迹' }); setTimeout(() => sfx(ui, 'page', .6), 200); } }
}

export const stars = (n, cls = '') => h('span.stars' + (cls && '.' + cls), { role: 'img', 'aria-label': `${n} 星` }, [0, 1, 2].map(i => h('i' + (i < n ? '.on' : ''), { style: { '--i': i } }, h('b', { text: '可佳妙'[i] }))));
export const fmtScore = (T, v) => v == null ? '' : (Number.isInteger(v) ? v : (+v).toFixed(1)) + (T?.unit ? ' ' + T.unit : '');

// 关卡结果：三枚印依次落下。replay 时返回 true=再来一次
export function trialResult(ui, rec) {
  return new Promise(res => {
    const T = ui.book_.trials?.[rec.id] || {}, m = ui.state && ui.game?.meta?.trials?.[rec.id], win = rec.result !== 'lose', n = Math.max(0, Math.min(3, rec.stars | 0)); let done = false, all = false;
    const seals = [0, 1, 2].map(i => h('div.ts' + (i < n ? '.got' : ''), null, h('i.slot'), i < n ? seal('可佳妙'[i]) : null, h('span', { text: T.stars?.[i] || ['过关', '从容', '尽善'][i] })));
    const det = (rec.detail || []).map(([a, b]) => h('div', null, h('dt', { text: a }), h('dd', { text: String(b) }))); const best = fmtScore(T, m?.best ?? rec.score);
    const go = btn('eot-ink', rec.replay ? '归卷' : '继续', () => end(false)), again = rec.replay && btn('eot-plain', '再来一次', () => end(true));
    const el = h('div.trial', { role: 'dialog', 'aria-label': `${rec.title}，${n} 星` }, h('div.tr-p', null, h('header', null, h('em', { text: win ? '过关' : '未竟' }), h('h2', { text: rec.title || T.title || '' }), T.desc && h('p', { text: T.desc })), h('div.tr-s', null, seals), h('dl.tr-d', null, det, best && h('div.bst' + (rec.isBest ? '.new' : ''), null, h('dt', { text: rec.isBest ? '新的最好成绩' : '最好成绩' }), h('dd', { text: best }))), !win && h('p.tr-w', { text: rec.replay ? '不急。这地方又不会走。' : '没过也不要紧，故事照样往下走。以后可以从舆图回来再试。' }), h('div.tr-b', null, again, go)));
    const show = () => { if (all) return; all = true; seals.forEach(s => s.classList.add('in')); el.classList.add('all'); go.focus({ preventScroll: true }); }; const end = v => { if (done) return; done = true; pop(); leave(el, 380); res(v); };
    const pop = ui.open('trial', e => { if (e.key === 'Tab') return false; if (['Enter', 'Space', 'KeyE'].includes(e.code)) { if (e.repeat) return true; if (!all) { show(); return true; } if (document.activeElement?.closest?.('.tr-b') && e.code !== 'KeyE') return false; end(false); return true; } if (/^Arrow/.test(e.code) && again) { (document.activeElement === go ? again : go).focus(); return true; } if (e.code === 'KeyR' && again) { end(true); return true; } if (e.key === 'Escape') { all ? end(false) : show(); return true; } return true; });
    el.addEventListener('click', e => { if (!e.target.closest('button')) show(); }); ui.layer.append(el); trapFocus(el); enter(el); if (ui.game?.fast) { show(); end(false); return; }
    (async () => { await sleep(reduced() ? 100 : 700); for (let i = 0; i < 3 && !all; i++) { seals[i].classList.add('in'); if (i < n) { sfx(ui, 'stamp', .75, .94 + i * .08); await sleep(reduced() ? 60 : 460); } else await sleep(90); } if (n === 3) sfx(ui, 'success', .6); else if (!win) sfx(ui, 'fail', .4); show(); })();
  });
}

/** 一章里得了什么。行迹页与章末小结共用 */
export function tally(ui, ch, s) {
  const B = ui.book_, C = Object.entries(B.cards || {}).filter(([, c]) => (c.ch === ch.id || 'ch' + c.ch === ch.id) && !c.hidden), got = C.filter(([id]) => (s.images || []).includes(id)), cx = Object.keys(B.codex || {}).filter(id => chOfCodex(ui, id, s) === ch.id && !B.codex[id].reveal), cg = cx.filter(id => (s.codex || []).includes(id)); const ev = x => { try { return !!evalExpr(x, s); } catch { return false; } };
  const tr = Object.entries(B.trials || {}).filter(([, t]) => t.ch === ch.id).map(([id, t]) => ({ id, t, r: ui.game?.meta?.trials?.[id] })); return { cards: C, got, cx, cg, sides: sideState(ui, ch, s, ev), trials: tr };
}
// 典故归在哪一章：存档里记着的优先，否则看哪一章的稿子先提到它
let cxCh; const CXM = B => { if (cxCh) return cxCh; cxCh = {}; for (const c of B.chapters || []) for (const m of String(c.story || '').matchAll(/(?:\|(\w+)\]\]|@codex\s+(\w+))/g)) { const id = m[1] || m[2]; cxCh[id] ||= c.id; } return cxCh; };
export const chOfCodex = (ui, id, s = ui.state) => s?.cx?.[id]?.ch || CXM(ui.book_)[id] || null;
/** 在稿子里找到提到它的那句话 */
export function lineOfCodex(ui, id, s = ui.state) { const c = s?.cx?.[id]; if (c?.l) return { who: c.w, text: c.l.replace(/\[\[([^\]|]+)[^\]]*\]\]/g, '$1'), ch: c.ch }; for (const ch of ui.book_.chapters || []) { const L = String(ch.story || '').split('\n').find(l => l.includes('|' + id + ']]')); if (L) { const m = L.trim().match(/^(?:([^:：|>?]{0,14})(?:\|\w+)?\s*[:：]|[>?:：])\s*(.*)$/); return { who: m?.[1] === '我' ? ui.state.player?.name || '我' : m?.[1] || '', text: (m?.[2] || L.trim()).replace(/\[\[([^\]|]+)[^\]]*\]\]/g, '$1').replace(/\{name\}/g, s?.player?.name || '我').replace(/\{[^}]*\}|->.*$/g, '').replace(/「/g, '“').replace(/」/g, '”'), ch: ch.id }; } } return null; }

/** 残页：地点 pages:[codexId…]，拾得标记 flag.x_pg_<地点>_<n>（n 从 1 起） */
export function pagesAt(ui, id, s = ui.state) { const F = { ...ui.game?.meta?.xf, ...s?.flags }, P = ui.book_.places || {}; let n = 0, all = 0; const list = []; for (const [k, p] of Object.entries(P)) { if (id && k !== id) continue; (p.pages || []).forEach((c, i) => { const ok = !!F[`x_pg_${k}_${i + 1}`]; all++; if (ok) n++; list.push({ id: c, ok }); }); (ui.book_.pages?.[k] || []).forEach((c, i) => { const ok = !!F[`pg_${k}_${i}`]; all++; if (ok) n++; list.push({ id: c.codex, ok }); }); /* 故事里沿路拾的残页：books/tang/pages.js */ } return { n, all, list }; }
