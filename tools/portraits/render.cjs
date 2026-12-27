// node tools/portraits/render.cjs [ids|all] [exprs|all] [--out dir] [--preview] [--crop x,y,w,h] [--scale n]
// 产出透明 png（再用 encode.py 转 webp）；--preview 输出叠在灰纸底上的 png
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const a = process.argv.slice(2), o = { out: '/tmp/portraits_png' }, pos = [];
for (let i = 0; i < a.length; i++) a[i].startsWith('--') ? (/preview|sheet/.test(a[i]) ? o[a[i].slice(2)] = 1 : o[a[i].slice(2)] = a[++i]) : pos.push(a[i]);
(async () => {
  const b = await chromium.launch(); try {
    const p = await b.newPage(); p.on('console', m => console.log(m.text())); p.on('pageerror', e => console.log('ERR', e.stack.slice(0, 500)));
    await p.setContent('<body></body>'); for (const f of ['engine.js', 'face.js', 'kit.js', 'chars.js', 'chars2.js', 'chars3.js', 'chars4.js']) if (fs.existsSync(path.join(__dirname, f))) await p.addScriptTag({ path: path.join(__dirname, f) });
    const list = await p.evaluate(() => Object.fromEntries(Object.entries(CHARS).map(([k, v]) => [k, v.exprs])));
    const ids = !pos[0] || pos[0] === 'all' ? Object.keys(list) : pos[0].split(','); let tot = 0;
    for (const id of ids) for (const ex of (!pos[1] || pos[1] === 'all' ? list[id] : pos[1].split(','))) {
      const t = Date.now(); const u = await p.evaluate(([id, ex, o]) => { const c = renderChar(id, ex); if (!o.preview) return c.toDataURL('image/png'); const crop = o.crop ? o.crop.split(',').map(Number) : [0, 0, 720, 960], s = +(o.scale || 1); const k = mkCanvas(crop[2] * s, crop[3] * s), x = k.getContext('2d'); x.fillStyle = o.bg || '#cfc6b4'; x.fillRect(0, 0, 9999, 9999); x.imageSmoothingQuality = 'high'; x.drawImage(window.__fig.cv, crop[0] * 2, crop[1] * 2, crop[2] * 2, crop[3] * 2, 0, 0, crop[2] * s, crop[3] * s); return k.toDataURL('image/png'); }, [id, ex, o]);
      const buf = Buffer.from(u.split(',')[1], 'base64'); tot += buf.length; fs.mkdirSync(o.out, { recursive: true }); const fn = path.join(o.out, `${id}_${ex}.png`); fs.writeFileSync(fn, buf); console.log(fn.split('/').pop(), (buf.length / 1024 | 0) + 'KB', Date.now() - t + 'ms');
    } console.log('total', (tot / 1048576).toFixed(2) + 'MB');
  } finally { await b.close(); }
})().catch(e => { console.error(e); process.exit(1); });
