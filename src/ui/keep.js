// 带走我的故事：电影、小说、诗集、来信。诗集和来信各画成一幅手卷长图，在本机生成
import { h, btn, enter, leave, CN } from './dom.js';
import { cols, column, stamp, upright, pack, loadFaces, zhou, tier, verse } from './juan.js';
const HT = 900, INK = '#2b2622', PALE = 'rgba(43,38,34,.42)';
const chapterOf = (B, id) => B.chapters?.find((c) => c.id === id)?.title || '';
/** 玩家写过的诗（同一章重写过的留最后一首） */
export const myPoems = (s) => { const L = s.myPoems || [], last = new Map(L.map((p, i) => [p.v2 ? 'v2' + p.ch : i, p])); return [...last.values()].filter((p) => p.lines?.length); };
/** 走过的章里，每个会写信的人各一封 */
export const letters = (g, s) => (g.book.chapters || []).filter((c) => (s.keeps || {})[c.id] || (g.meta.chs || []).includes(c.id)).flatMap((c) => (c.letters || (g.book.id === 'tang' ? ['libai', 'boatman'] : [])).map((w) => { try { return { ch: c, who: w, t: g.book.letter?.(w, s, c.id) }; } catch { return {}; } })).filter((x) => x.t);
async function scroll(title, sub, name, blocks) {
  await loadFaces(title + sub + name);
  const W = blocks.reduce((a, b) => a + b.w, 0) + 420, c = document.createElement('canvas'); c.width = Math.min(16000, Math.ceil(W)); c.height = HT; const x = c.getContext('2d'); x.fillStyle = '#efe6d0'; x.fillRect(0, 0, W, HT); let r = 9; for (let i = 0; i < W; i++) { r = (r * 1103515245 + 12345) >>> 0; x.fillStyle = r & 64 ? 'rgba(120,96,58,.05)' : 'rgba(255,252,240,.16)'; x.fillRect((r >>> 7) % W, ((r >>> 3) ^ (i * 7919)) % HT, 6 + (r % 26), 1); }
  for (const y of [0, HT - 46]) { x.fillStyle = '#4d5f58'; x.fillRect(0, y, W, 46); } x.fillStyle = '#b89b5e'; x.fillRect(0, 46, W, 3); x.fillRect(0, HT - 49, W, 3); x.textAlign = 'center'; x.textBaseline = 'middle'; let X = c.width - 60;
  x.fillStyle = INK; x.font = '104px "EOT Brush"'; column(x, [...title], X - 110, 200, 104, 1.16); x.font = '26px "EOT Kai"'; x.fillStyle = PALE; column(x, [...sub], X - 214, 190, 26, 1.25); stamp(x, name, X - 214, 660); X -= 320; for (const b of blocks) { x.save(); b.draw(x, X); x.restore(); X -= b.w; } return c;
}
export async function poemScroll(g, s, tall) { const name = s.player.name || g.book.words?.alias || '贾淳'; if (tall) { await loadFaces(name); return zhou('吾诗', g.book.words?.wrote || '在唐朝写下的', name, myPoems(s).map((p) => verse(p, '', chapterOf(g.book, p.ch)))); } return scroll('吾诗', g.book.words?.wrote || '在唐朝写下的', name, myPoems(s).map((p) => ({ w: p.lines.length * 74 + 200, draw(x, X) { let cx = X - 40; x.fillStyle = INK; x.font = '40px "EOT Brush"'; column(x, [...(p.title || '无题')], cx, 150, 40); x.font = '22px "EOT Kai"'; x.fillStyle = PALE; column(x, [...chapterOf(g.book, p.ch)], cx - 44, 160, 22, 1.2); cx -= 116; x.fillStyle = INK; x.font = '46px "EOT Brush"'; for (const l of p.lines) { column(x, [...l], cx, 190, 46, 1.2); cx -= 74; } } }))); }
export async function letterScroll(g, s, tall) { if (tall) { await loadFaces(''); return zhou('来信', '他们写给我的', s.player.name || g.book.words?.alias || '贾淳', letters(g, s).map((l) => tier(l.t))); } return scroll('来信', '他们写给我的', s.player.name || g.book.words?.alias || '贾淳', letters(g, s).map((l) => { const C = cols(l.t, 21); return { w: C.length * 46 + 120, draw(x, X) { let cx = X - 40; x.fillStyle = INK; x.font = '30px "EOT Kai"'; for (const c of C) { column(x, c, cx, 150, 30); cx -= 46; } } }; })); }
export function keepsakes(ui, g) {
  return new Promise((res) => {
    const s = g.state, P = myPoems(s), L = letters(g, s), nm = `${g.book.title}-${s.player.name || '无名'}`; let busy = false;
    const pic = async (c, n) => g.saveFile(`${nm}-${n}.jpg`, await pack(c));
    const item = (t, d, go, off) => { const st = h('em'), b = btn('kp', [h('b', { text: t }), h('small', { text: d }), st], async () => { if (busy) return; busy = true; el.classList.add('busy'); st.textContent = '备着……'; try { const r = await go((x) => st.textContent = x); st.textContent = r === false ? '没有保存' : r === 'open' ? '' : '带走了'; } catch (e) { console.error(e); st.textContent = '没成：' + (e?.message || e); } busy = false; el.classList.remove('busy'); }, { disabled: !!off }); return b; };
    const el = h('div.keep', { role: 'dialog', 'aria-label': '带走我的故事' }, h('i.ch-paper'), h('div.kp-in.eot-scroll', null, h('h2', { text: '带走我的故事' }), h('p', { text: '都在你自己的机器上做，不上传。' }), h('div.kps', null,
      item('我的电影', '按你走过的路剪成一部，可存 MP4', async () => { await (await import('../studio/index.js')).openStudio(g, { id: 'movie' }); return 'open'; }),
      item('我的小说', '带插图、竖排的 PDF，按你的选择写成', async (say) => { const n = await import('../novel/index.js'); return g.saveFile(nm + '.pdf', await n.exportPDF(s, g.book, { ...await n.whole(s, g.book), onProgress: (p) => say(`装订中 ${Math.round(p * 100)}%`) })); }),
      item('我的诗集', P.length ? `你写的${CN(P.length)}首，裱成一幅长图` : '这一回没有写诗', async () => pic(await poemScroll(g, s, upright()), '诗集'), !P.length),
      item('他们的信', L.length ? `${CN(L.length)}封，记着你说过的话` : '这一回没有收到信', async () => pic(await letterScroll(g, s, upright()), '来信'), !L.length),
      item('这一卷存档', '换台机器，接着走', async () => g.saveFile(nm + '.json', new Blob([JSON.stringify(s)], { type: 'application/json' })))), btn('eot-plain', '回去', () => end())));
    const end = async () => { if (busy) return; pop(); await leave(el, 500); res(); }; const pop = ui.open('keep', (e) => { if (e.code === 'Escape') { end(); return true; } return e.key !== 'Tab' && !['Enter', 'Space'].includes(e.code); }); ui.layer.append(el); enter(el); el.querySelector('button').focus({ preventScroll: true });
  });
}
