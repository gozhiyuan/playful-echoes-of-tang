// 只说一次的提示，与“读过的台词”记录（供跳过用）。各存一份在平台层，不进存档。
import { h, enter, leave } from './dom.js';
import { getJSON as get, setJSON as put } from '../platform/index.js';
const seen = get('eot_tips', {}); let cur = null, tm, iv;
export const seenTip = id => { if (cur?.id === id) hide(); if (seen[id]) return; seen[id] = 1; put('eot_tips', seen); };
function hide() { if (!cur) return; clearTimeout(tm); clearInterval(iv); leave(cur.el, 300); cur = null; }
const TEXT = t => ({
  walk: t ? '左边按住，往哪儿拖就往哪儿走\n右边拖动，转头看' : '方向键走动　拖动画面，转头看\n走近了，按 E',
  peel: t ? '按住“揭”，撕开这一层\n到了底下，再按住就回来' : '按住 F，撕开这一层\n到了底下，再按住就回来',
  hour: '几根香，就是几个时辰\n走路不费，标了“一个时辰”的事才费',
  read: t ? '点一下往下读　长按可以疾读\n下面有自动播放；读过的可以跳过' : '空格往下读　按住 Ctrl 疾读　A 自动播放\n读过的段落按 S 跳过　字嫌小，去设置里调大',
  word: t ? '带朱线的词藏着典故，点开看看' : '带朱线的词藏着典故，点它，或按 C',
  codex: t ? '已收入行卷·典故，点这里翻看' : '已收入行卷·典故，按 B 可看',
  map: t ? '去过的地方，随时可以从舆图回去' : '去过的地方，按 M 打开舆图就能回去',
});
/** 头一回能走动、头一回能揭：站着不动一会儿才说，一动手就收起来 */
let still = 0, went = 0;
export function firstMoves(ui, dt, pl) {
  if (!seen.walk || cur?.id === 'walk') { if (pl?.moving) { if ((went += dt) > .35) { if (cur) seenTip('walk'); else { seen.walk = 1; put('eot_tips', seen); } still = 0; } } else if (!cur && (still += dt) > 1.3) tip(ui, 'walk'); return; }
  if (seen.peel && !seen.hour && !cur && ui.hourEl?.classList.contains('in') && (still += dt) > 1.6) { still = 0; tip(ui, 'hour', ui.hourEl); return; }
  if (!seen.peel && ui.peelEl?.classList.contains('in') && !cur && (still += dt) > 1.6) { still = 0; tip(ui, 'peel', ui.peelEl); }
}
export function tip(ui, id, anchor) {
  if (!id) { hide(); return; } if (seen[id] || cur) return; seenTip(id); if (id === 'read' && ui.game?.fast) return;
  const el = h('div.tip.tip-' + id, { role: 'status' }, TEXT(ui.input.touch)[id].split('\n').map(t => h('p', { text: t }))); ui.topEl.append(el); cur = { id, el };
  const a0 = id === 'peel' && innerHeight < 500 && anchor?.isConnected && anchor.getBoundingClientRect();
  if (a0) { el.style.left = Math.max(10, a0.left - el.offsetWidth - 14) + 'px'; el.style.top = a0.top + 'px'; } // 横着拿的手机：上下都是按钮，放在“揭”左边
  else if (id === 'read' && ui.toolsEl?.getClientRects().length) { const r = ui.toolsEl.getBoundingClientRect(), b = ui.bandEl?.getBoundingClientRect(), top = Math.min(r.top, b?.height ? b.top : r.top); el.classList.add('low'); el.style.left = Math.max(14, Math.min(innerWidth - el.offsetWidth - 14, r.left)) + 'px'; el.style.top = Math.max(10, top - el.offsetHeight - 10) + 'px'; } // 说的是“自动、疾读”那几个钮，就靠着它们，别挡脸
  else if (anchor?.isConnected) { const r0 = anchor.getBoundingClientRect(), tx = anchor.closest('.txt')?.getBoundingClientRect(), r = { left: r0.left, width: r0.width, bottom: r0.bottom, top: tx ? Math.min(r0.top, tx.top) : r0.top } /* 词在第几行都一样：让到整段台词上头 */, w = el.offsetWidth, H = el.offsetHeight, up = r.top > innerHeight / 2; const x = Math.max(10, Math.min(innerWidth - w - 10, r.left + r.width / 2 - w / 2)); el.style.left = x + 'px'; el.style.top = (up ? r.top - H - 14 : r.bottom + 12) + 'px'; el.style.setProperty('--ax', r.left + r.width / 2 - x + 'px'); el.classList.add(up ? 'up' : 'dn'); } else el.classList.add('mid');
  enter(el); tm = setTimeout(hide, 9000); if (id === 'word' && anchor) iv = setInterval(() => { if (!anchor.isConnected || !anchor.getClientRects().length) hide(); }, 300); // 词翻过去了，提示跟着收
}
// ---- 读过的句子 ----
const R = new Set(String(get('eot_read', '')).split(' ').filter(Boolean)); let dirty = false;
const hash = s => { let a = 0x9dc5811c, b = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = Math.imul(a ^ c, 0x01000193); b = Math.imul(b ^ c, 0x5bd1e995); } return ((a ^ b >>> 7) >>> 0).toString(36); };
export const isRead = t => R.has(hash(t));
export const readLine = t => { const k = hash(t); if (!R.has(k)) { R.add(k); dirty = true; } };
export const flushRead = () => { if (dirty) { dirty = false; put('eot_read', [...R].join(' ')); } };
