// 字体：按开场 / 各章 / 其余切片（tools/fonts.py）。网页文字由 unicode-range 自动取片；画布文字要先点名等它到。
import { A } from './asset.js'; import { FACES, SAMPLE } from '../ui/fontdata.js';
const LATIN = ['EOT Garamond', 'EOT GaramondI', 'EOT GaramondSB']; const PUNCT = ['EOT Brush', 'EOT Cursive']; /* 毛笔和行草没有竖排标点：竖着写时逗号句号会悬在正中。标点借楷体的，后写的盖前面的 */ let made; const got = new Map();
export function register() { if (made) return; made = 1; const s = document.createElement('style'); s.textContent = FACES.map(([n, f, r]) => `@font-face{font-family:'${n}';src:url('${new URL(A(`fonts/${f}.woff2`), document.baseURI)}') format('woff2');font-display:swap${r ? ';unicode-range:' + r : ''}}`).join('') + PUNCT.map((n) => `@font-face{font-family:'${n}';src:url('${new URL(A('fonts/eot-kai-core.woff2'), document.baseURI)}') format('woff2');font-display:swap;unicode-range:U+3001-3002,U+3008-3011,U+FF01,U+FF08-FF09,U+FF0C,U+FF1A-FF1B,U+FF1F}`).join(''); document.head.append(s); }
const one = (k) => { register(); if (!got.has(k)) got.set(k, Promise.all((k === 'latin' ? LATIN.map((n) => [n, 'A']) : Object.entries(SAMPLE[k] || {})).map(([n, c]) => document.fonts.load(`20px "${n}"`, c).then((l) => { if (!l.length) throw 0; }))).catch(() => { got.delete(k); })); return got.get(k); };
const ORDER = Object.keys(SAMPLE);
export const fontSlices = (...k) => Promise.all(k.map(one));
/** 开场要的 */
export const coreFonts = () => one('core');
/** 到第 n 章为止要用到的片 */
export const chapterFonts = (n) => ORDER.slice(0, 1 + Math.max(0, n)).filter((k) => /^(core|c\d)$/.test(k));
/** 画布排字（影片、诗书、导出）：除生僻字外全部 */
export const loadFonts = () => fontSlices(...ORDER.filter((k) => k !== 'rare'), 'latin');
/** 一段文字落在哪几片里 */
let IDX; export const slicesOf = (t) => { IDX ||= FACES.filter((f) => f[2]).map(([, f, r]) => [f.split('-').pop(), r.split(',').map((x) => x.slice(2).split('-').map((y) => parseInt(y, 16)))]); const S = new Set(['core']); for (const c of new Set(t)) { const p = c.codePointAt(0); for (const [k, R] of IDX) if (!S.has(k) && R.some(([a, b = a]) => p >= a && p <= b)) S.add(k); } return [...S]; };
/** 诗影要的片：本章为止 + 诗文与字幕实际用到的 */
export const cineFonts = (id, text) => { const n = /^c(\d)_/.exec(id)?.[1]; return n ? fontSlices(...new Set([...chapterFonts(+n), ...slicesOf(text)]), 'latin') : loadFonts(); };
export const allFonts = () => fontSlices(...ORDER, 'latin');
