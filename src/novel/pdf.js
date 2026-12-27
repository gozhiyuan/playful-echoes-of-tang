// 极小 PDF 写出器：共享纸张底图 + 300dpi 墨层（纯色图 + 灰度软蒙版）+ 不可见文字层（非嵌入 STSong-Light，可搜索可复制）。
import { layout, A5 } from './typeset.js';
import { mk, free, paper, drawBase, drawInk, inkOn, inkColor, Images } from './draw.js';
import { loadBookFonts } from './fonts.js';
const enc = new TextEncoder(); const hex4 = (n) => n.toString(16).padStart(4, '0').toUpperCase();
const hexs = (s) => { let o = ''; for (let i = 0; i < s.length; i++) o += hex4(s.charCodeAt(i)); return o; };
const ucs = (s) => hexs([...s].filter((c) => c.codePointAt(0) < 65536).join('')); const n2 = (v) => +v.toFixed(2);
const pause = () => new Promise((r) => setTimeout(r, 0));
const jpeg = (c, q) => new Promise((r) => c.toBlob(async (b) => r(new Uint8Array(await b.arrayBuffer())), 'image/jpeg', q));
async function deflate(u8) { const cs = new CompressionStream('deflate'), w = cs.writable.getWriter(); w.write(u8); w.close(); return new Uint8Array(await new Response(cs.readable).arrayBuffer()); }
export const canDeflate = () => { try { new CompressionStream('deflate'); return true; } catch (e) { return false; } };

class Writer {
  constructor() { this.parts = []; this.len = 0; this.off = []; this.push('%PDF-1.6\n%\u00e2\u00e3\u00cf\u00d3\n', true); }
  push(x, latin) { const b = typeof x === 'string' ? (latin ? Uint8Array.from(x, (c) => c.charCodeAt(0) & 255) : enc.encode(x)) : x; this.parts.push(b); this.len += b.length; }
  id() { this.off.push(0); return this.off.length; }
  obj(id, body) { this.off[id - 1] = this.len; this.push(`${id} 0 obj\n${body}\nendobj\n`); return id; }
  stream(id, dict, data) { this.off[id - 1] = this.len; this.push(`${id} 0 obj\n<<${dict}/Length ${data.length}>>\nstream\n`); this.push(data); this.push('\nendstream\nendobj\n'); return id; }
  // 每积攒约 4MB 就折成 Blob，让浏览器有机会把它移出 JS 堆
  fold() { if (this.parts.length > 60) { this.parts = [new Blob(this.parts)]; } }
  end(root, info) { const x = this.len; this.push(`xref\n0 ${this.off.length + 1}\n0000000000 65535 f \n` + this.off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<</Size ${this.off.length + 1}/Root ${root} 0 R/Info ${info} 0 R>>\nstartxref\n${x}\n%%EOF\n`); return new Blob(this.parts, { type: 'application/pdf' }); }
}
const advOf = (s) => { let w = 0; for (const c of s) w += c.charCodeAt(0) < 127 ? .5 : 1; return w; };
/** 不可见文字层 */
// 竖排：每列作一行旋转 90° 的横排字，各家阅读器都能整列选中、搜索
function vert(str, x, y, s, ls) { let out = '', i = 0; for (const p of str.split(/([\u3000 ]+)/)) { const n = [...p].length; if (p.trim()) out += `/F1 ${n2(s)} Tf ${n2(advOf(p) ? n * ls / advOf(p) * 100 : 100)} Tz 0 -1 1 0 ${n2(x - s * .36)} ${n2(y - i * s * ls)} Tm <${ucs(p)}> Tj\n`; i += n; } return out; }
function textLayer(page, H) { let s = 'BT 3 Tr\n'; for (const o of page.ops) { if (o.o === 't' && o.str.trim()) { const t = o.str.replace(/ /g, '\u3000'), a = advOf(t); if (!a) continue; const x = o.x + o.g[0].x * o.s; s += `/F1 ${n2(o.s)} Tf ${n2(Math.max(20, Math.min(300, o.w / (a * o.s) * 100)))} Tz 1 0 0 1 ${n2(x)} ${n2(H - o.y)} Tm <${ucs(t)}> Tj\n`; } else if (o.o === 'v') s += vert(o.str, o.x, H - o.y, o.s, o.ls); }
  if (page.cover) s += vert(page.cover.title, 78, H - 60, 32, 1.12) + vert(page.cover.sub, 49, H - 210, 9, 1.24); return s + 'ET\n'; }
function bbox(page, col, F) { let a = 1e9, b = 1e9, c = -1e9, d = -1e9; const E = (x1, y1, x2, y2) => { a = Math.min(a, x1); b = Math.min(b, y1); c = Math.max(c, x2); d = Math.max(d, y2); }; for (const o of page.ops) { if (o.o === 'i' || inkColor(o) !== col) continue; const s = o.s || 0; if (o.o === 't') E(o.x - s * .6, o.y - s * 1.15, o.x + (o.g[0]?.x || 0) * s + o.w + s, o.y + s * .5); else if (o.o === 'v') E(o.x - s, o.y - s * .4, o.x + s, o.y + [...o.str].length * s * o.ls + s * .4); else if (o.o === 'l') E(Math.min(o.x1, o.x2) - 1, Math.min(o.y1, o.y2) - 1, Math.max(o.x1, o.x2) + 1, Math.max(o.y1, o.y2) + 1); else if (o.o === 'd') E(o.x1 - 1, o.y - 1, o.x2 + 5, o.y + 1); else if (o.o === 's') E(o.x - s, o.y - s, o.x + s, o.y + s * 2); else E(o.x - 8 * o.k, o.y - 2, o.x + 20 * o.k, o.y + 12 * o.k); } return a > c ? null : [Math.max(0, a), Math.max(0, b), Math.min(F.W, c), Math.min(F.H, d)]; }

export async function exportPDFFrom(ms, { images, onProgress, inkDpi = 300, imgDpi = 192 } = {}) {
  await loadBookFonts(); const imgs = new Images(images, 2); await imgs.sizeShots(ms); const { pages, F, at } = layout(ms, A5()); const { W, H } = F, w = new Writer(), Z = canDeflate(), tot = pages.length;
  const cat = w.id(), tree = w.id(), info = w.id(), f1 = w.id(), f2 = w.id(), df = w.id(), fd = w.id(), tu = w.id(), res = w.id(); const zs = Z ? '/Filter/FlateDecode' : '', Zp = async (s) => Z ? deflate(enc.encode(s)) : enc.encode(s);
  const font = (id, e) => w.obj(id, `<</Type/Font/Subtype/Type0/BaseFont/STSong-Light-UniGB-UCS2-${e}/Encoding/UniGB-UCS2-${e}/DescendantFonts[${df} 0 R]/ToUnicode ${tu} 0 R>>`); font(f1, 'H'); font(f2, 'V');
  w.obj(df, `<</Type/Font/Subtype/CIDFontType0/BaseFont/STSong-Light/CIDSystemInfo<</Registry(Adobe)/Ordering(GB1)/Supplement 4>>/FontDescriptor ${fd} 0 R/DW 1000/W[1 95 500]>>`);
  w.obj(fd, '<</Type/FontDescriptor/FontName/STSong-Light/Flags 6/FontBBox[-25 -254 1000 880]/ItalicAngle 0/Ascent 880/Descent -120/CapHeight 880/StemV 93>>');
  let cm = '/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CMapName /EOT-UCS2 def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n'; for (let i = 0; i < 256; i += 100) { const m = Math.min(100, 256 - i); cm += `${m} beginbfrange\n`; for (let k = i; k < i + m; k++) { const h = k.toString(16).padStart(2, '0').toUpperCase(); cm += `<${h}00> <${h}FF> <${h}00>\n`; } cm += 'endbfrange\n'; } cm += 'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend'; w.stream(tu, zs, await Zp(cm));
  const papers = []; for (const flip of [0, 1]) { const c = mk(W * 1.7, H * 1.7), g = c.getContext('2d'); if (flip) { g.translate(c.width, c.height); g.rotate(Math.PI); } g.drawImage(paper(), 0, 0, c.width, c.height); const id = w.id(); w.stream(id, `/Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, await jpeg(c, .8)); papers.push(id); free(c); }
  w.obj(res, `<</F1 ${f1} 0 R/F2 ${f2} 0 R>>`); const ids = pages.map(() => w.id());
  for (let i = 0; i < tot; i++) {
    const p = pages[i], xo = []; let ct = `q ${W} 0 0 ${H} 0 0 cm /Bg Do Q\n`; const pic = p.kind === 'cover' || p.ops.some((o) => o.o === 'i') || !Z;
    if (pic) { const sc = (Z ? imgDpi : 170) / 72, c = mk(W * sc, H * sc), g = c.getContext('2d'); g.scale(sc, sc); await drawBase(g, p, F, sc, imgs); if (!Z && p.kind !== 'cover') inkOn(g, p, F); const id = w.id(); w.stream(id, `/Type/XObject/Subtype/Image/Width ${c.width}/Height ${c.height}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode`, await jpeg(c, Z ? .84 : .82)); xo.push(`/Bg ${id} 0 R`); free(c); } else xo.push(`/Bg ${papers[i % 2]} 0 R`);
    if (Z && p.kind !== 'cover') { const cols = [...new Set(p.ops.filter((o) => o.o !== 'i').map(inkColor))], sc = inkDpi / 72; let n = 0;
      for (const col of cols) { const b = bbox(p, col, F); if (!b) continue; const cw = Math.ceil((b[2] - b[0]) * sc / 2) * 2, ch = Math.ceil((b[3] - b[1]) * sc), c = mk(cw, ch), g = c.getContext('2d', { willReadFrequently: true }); g.scale(sc, sc); g.translate(-b[0], -b[1]); drawInk(g, p, col, '#000'); const d = g.getImageData(0, 0, cw, ch).data, o = new Uint8Array(cw / 2 * ch); for (let k = 0, q = 3; k < o.length; k++, q += 8) o[k] = ((d[q] * 15 / 255 + .5) << 4) | (d[q + 4] * 15 / 255 + .5); free(c);
        const m = w.id(), x = w.id(), rgb = [1, 3, 5].map((s) => col.slice(s, s + 2)).join(''); w.stream(m, `/Type/XObject/Subtype/Image/Width ${cw}/Height ${ch}/ColorSpace/DeviceGray/BitsPerComponent 4${zs}`, await deflate(o)); w.stream(x, `/Type/XObject/Subtype/Image/Width ${cw}/Height ${ch}/ColorSpace[/Indexed/DeviceRGB 0<${rgb}>]/BitsPerComponent 1/SMask ${m} 0 R${zs}`, await deflate(new Uint8Array(Math.ceil(cw / 8) * ch))); xo.push(`/I${n} ${x} 0 R`); ct += `q ${n2(cw / sc)} 0 0 ${n2(ch / sc)} ${n2(b[0])} ${n2(H - b[1] - ch / sc)} cm /I${n} Do Q\n`; n++; } }
    ct += textLayer(p, H); const cid = w.id(); w.stream(cid, zs, await Zp(ct)); const an = p.links.filter((l) => l.page).map((l) => `<</Type/Annot/Subtype/Link/Border[0 0 0]/Rect[${n2(l.x)} ${n2(H - l.y - l.h)} ${n2(l.x + l.w)} ${n2(H - l.y)}]/Dest[${ids[l.page - 1]} 0 R/Fit]>>`).join('');
    w.obj(ids[i], `<</Type/Page/Parent ${tree} 0 R/MediaBox[0 0 ${W} ${H}]/Resources<</Font ${res} 0 R/XObject<<${xo.join('')}>>>>/Contents ${cid} 0 R${an ? `/Annots[${an}]` : ''}>>`); w.fold(); onProgress?.((i + 1) / tot, i + 1, tot); await pause();
  }
  const marks = pages.map((p, i) => p.title && [p.title, i]).filter(Boolean), ol = w.id(), mi = marks.map(() => w.id()); marks.forEach(([t, i], k) => w.obj(mi[k], `<</Title<FEFF${ucs(t)}>/Parent ${ol} 0 R/Dest[${ids[i]} 0 R/Fit]${k ? `/Prev ${mi[k - 1]} 0 R` : ''}${mi[k + 1] ? `/Next ${mi[k + 1]} 0 R` : ''}>>`)); w.obj(ol, `<</Type/Outlines/First ${mi[0]} 0 R/Last ${mi[mi.length - 1]} 0 R/Count ${mi.length}>>`);
  w.obj(tree, `<</Type/Pages/Count ${tot}/Kids[${ids.map((x) => x + ' 0 R').join(' ')}]>>`); w.obj(cat, `<</Type/Catalog/Pages ${tree} 0 R/Outlines ${ol} 0 R/PageLayout/TwoPageRight/Lang(zh-CN)/ViewerPreferences<</DisplayDocTitle true>>>>`);
  const d = new Date(), z = (n) => String(n).padStart(2, '0'); w.obj(info, `<</Title<FEFF${ucs(ms.title + ' · ' + ms.subtitle)}>/Author<FEFF${ucs(ms.author)}>/Subject<FEFF${ucs('个性化历史穿越小说')}>/Creator(Echoes of Tang)/CreationDate(D:${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())})>>`); imgs.clear(); return w.end(cat, info);
}
