// 极简 DOM 工具与共用小件。所有文本一律 textContent。
export function h(tag, props, ...kids) {
  const [t, ...cls] = tag.split('.'); const e = document.createElement(t || 'div'); if (cls.length) e.className = cls.join(' ');
  if (props) for (const k in props) { const v = props[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') { for (const s in v) s.startsWith('--') ? e.style.setProperty(s, v[s]) : e.style[s] = v[s]; } else if (k === 'text') e.textContent = v; else if (k === 'data') Object.assign(e.dataset, v); else e.setAttribute(k, v === true ? '' : v); }
  add(e, kids); return e;
}
function add(e, kids) { for (const k of kids) { if (k == null || k === false) continue; if (Array.isArray(k)) add(e, k); else e.append(k.nodeType ? k : String(k)); } }
export const sleep = ms => new Promise(r => setTimeout(r, ms));
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const btn = (cls, label, onclick, props) => h('button.' + cls, { type: 'button', onclick, ...props }, label);
// 印章。kind: '' 朱底白文 | 'yang' 白底朱文；color 可换
export const seal = (text, { cls = '', color, title } = {}) => h('span.eot-seal' + (cls ? '.' + cls.split(' ').join('.') : ''), { style: color ? { '--seal': color } : null, title }, h('i', null, [...text].map(c => h('b', { text: c }))));
export const CN = n => { n = Math.round(n); const d = '零一二三四五六七八九'; if (n < 0) return String(n); if (n < 10) return d[n]; if (n < 20) return '十' + (n % 10 ? d[n % 10] : ''); if (n < 100) return d[n / 10 | 0] + '十' + (n % 10 ? d[n % 10] : ''); if (n < 1000) { const r = n % 100; return d[n / 100 | 0] + '百' + (r ? (r < 10 ? '零' : r < 20 ? '一' : '') + CN(r) : ''); } return String(n); };
// 「上屏动画」：下一帧加 class
export const enter = (e, c = 'in') => { e.offsetWidth; requestAnimationFrame(() => e.classList.add(c)); return e; };
export const leave = async (e, ms = 400, c = 'in') => { e.classList.remove(c); e.classList.add('out'); await sleep(reduced() ? 60 : ms); e.remove(); };
export function trapFocus(el) { const f = e => { if (e.key !== 'Tab') return; const L = [...el.querySelectorAll('button,input,select,textarea,a[href],[tabindex="0"]')].filter(x => !x.disabled && x.offsetParent !== null); if (!L.length) return; const a = L[0], z = L[L.length - 1]; if (e.shiftKey && (document.activeElement === a || !el.contains(document.activeElement))) { z.focus(); e.preventDefault(); } else if (!e.shiftKey && (document.activeElement === z || !el.contains(document.activeElement))) { a.focus(); e.preventDefault(); } }; el.addEventListener('keydown', f); }
