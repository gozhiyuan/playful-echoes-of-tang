// 小说：把一次游玩编成一本书。compile / mount / exportPDF / exportMarkdown / exportOutline
import { compile, dataOf } from './compile.js';
import { markdown, outline } from './text.js';
export { compile };
export const exportMarkdown = (state, book) => markdown(compile(state, book), dataOf(book));
export const exportOutline = (state, book) => outline(state, compile(state, book), dataOf(book));
export async function exportPDF(state, book, opts = {}) { const { exportPDFFrom } = await import('./pdf.js'); return exportPDFFrom(compile(state, book), opts); }
export async function mount(el, game, opts) { const { Reader } = await import('./reader.js'); return new Reader(el, game, opts).init(); }
