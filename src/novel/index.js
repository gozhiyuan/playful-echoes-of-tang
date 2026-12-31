// 小说：把一次游玩编成一本书。compile / mount / exportPDF / exportMarkdown / exportOutline
import { compile, dataOf } from './compile.js';
import { markdown, outline } from './text.js';
export { compile };
import { scripts } from './scene.js'; import { isRead } from '../ui/tips.js'; import { store } from '../platform/index.js';
/** 全本还是简本，记在这台机器上。给 compile 的第三个参数：全本要先取剧本 */
export const isFull = () => store.get('eot_book') !== 'brief';
export const setFull = (on) => store.set('eot_book', on ? 'full' : 'brief');
export const whole = async (state, book) => isFull() ? { scr: await scripts(state, book), isRead } : {};
export const exportMarkdown = (state, book, opts) => markdown(compile(state, book, opts), dataOf(book));
export const exportOutline = (state, book) => outline(state, compile(state, book), dataOf(book));
export async function exportPDF(state, book, opts = {}) { const { exportPDFFrom } = await import('./pdf.js'); return exportPDFFrom(compile(state, book, opts), opts); }
export async function mount(el, game, opts) { const { Reader } = await import('./reader.js'); return new Reader(el, game, opts).init(); }
