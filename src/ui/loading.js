// 等待：一笔墨慢慢写过去。三百多毫秒内能好的，什么都不出现。
import { h, sleep, reduced } from './dom.js';
const SAY = ['墨还没干', '纸在路上', '山那边有点远', '再等一笔'];
/** waitInk(ui, 承诺, {on: 真正在等的那件事（默认就是承诺本身）, get: () => 0..1}) → 原样返回承诺的结果 */
export async function waitInk(ui, p, { on = p, get } = {}) {
  let done = false, el, tm; Promise.resolve(on).catch(() => 0).then(() => { done = true; }); const t0 = performance.now();
  const show = async () => { await sleep(380); while (!done && ui.el?.querySelector('.chap')) await sleep(120); if (done || ui._ink) return; ui._ink = 1; const b = h('i'), s = h('span', { text: SAY[0] }); el = h('div.inkwait', { role: 'status', 'aria-live': 'polite' }, h('div.iw', null, b), s); ui.topEl.append(el); requestAnimationFrame(() => el.classList.add('in')); let k = .04; tm = setInterval(() => { const v = get?.(); k = Math.max(k, v ?? 1 - Math.exp(-(performance.now() - t0) / 9000)); b.style.setProperty('--k', Math.min(1, k)); const i = (performance.now() - t0) / 5000 | 0; s.textContent = navigator.onLine === false ? '断了线。连上就接着来' : SAY[i % SAY.length]; }, 200); };
  show(); try { return await p; } finally { done = true; clearInterval(tm); if (el) { ui._ink = 0; el.classList.remove('in'); setTimeout(() => el.remove(), reduced() ? 60 : 500); } }
}
