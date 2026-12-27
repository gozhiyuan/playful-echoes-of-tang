// 离线逐帧导出（与游戏内影片工作室同一套剪辑、混音、字幕）
// node tools/render.cjs <cineId> out.mp4 [--mode poem|explain|trailer] [--aspect 16:9|9:16] [--subs both|zh|en|py|none] [--lang zh|en|none] [--size 1] [--res 1080|720|2160] [--fps 24] [--from 0] [--to 秒] [--crf 18] [--srt]
// 旧写法仍可用：render.cjs <id> out.mp4 1920 1080 24 t0 t1
const { chromium } = require('playwright'), { spawn } = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const o = { mode: 'poem', aspect: '16:9', subs: 'both', lang: 'zh', size: 1, res: 1080, fps: 24, from: 0, crf: process.env.CRF || 18 }, pos = [], a = process.argv.slice(2);
for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) { const k = a[i].slice(2); o[k] = k === 'srt' ? true : a[++i]; } else pos.push(a[i]);
const [id, out] = pos; if (!id || !out) { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 3).join('\n')); process.exit(1); }
const r = +o.res, L = Math.round(r * 16 / 9 / 2) * 2, W = +pos[2] || (o.aspect === '9:16' ? r : L), H = +pos[3] || (o.aspect === '9:16' ? L : r), fps = +(pos[4] || o.fps), from = +(pos[5] || o.from);
// 截取片段时，字幕时间跟着平移
const shift = (s, d) => !d ? s : s.trim().split(/\n\n+/).map((b) => { const L = b.split('\n'), T = L[1].match(/\d+/g).map(Number), q = [0, 4].map((i) => T[i] * 3600 + T[i + 1] * 60 + T[i + 2] + T[i + 3] / 1000 - d); L.t = q; const f = (x) => { x = Math.max(0, x); const z = (n, k = 2) => String(Math.floor(n)).padStart(k, '0'); return `${z(x / 3600)}:${z(x / 60 % 60)}:${z(x % 60)},${z(Math.round(x * 1000) % 1000, 3)}`; }; L[1] = f(q[0]) + ' --> ' + f(q[1]); return L; }).filter((L) => L.t[1] > 0).map((L, i) => [i + 1, ...L.slice(1)].join('\n')).join('\n\n') + '\n';
(async () => {
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const wav = path.join(os.tmpdir(), `eot_${process.pid}.pcm`);
  try {
    const p = await b.newPage({ viewport: { width: 640, height: 360 } }); p.on('pageerror', (e) => console.log(e.message)); p.on('console', (m) => m.type() === 'error' && console.log(m.text().slice(0, 300)));
    await p.goto(`${process.env.BASE || 'http://localhost:5173'}/tools/cine.html?id=${id}&w=${W}&h=${H}&mode=${o.mode}&subs=${o.subs}&lang=${o.lang}&ss=${o.size}`); await p.waitForFunction('window.__ready', null, { timeout: 180000 });
    const D = Math.min(+(pos[6] || o.to || 1e9), await p.evaluate('__dur')), m = await p.evaluate('__mix()'); if (m.missing) console.log('缺音轨', m.missing, '条'); const fd = fs.openSync(wav, 'w'), CH = 3 << 20; for (let q = 0; q < m.bytes; q += CH) fs.writeSync(fd, Buffer.from(await p.evaluate(`__chunk(${q},${CH})`), 'base64')); fs.closeSync(fd);
    if (o.srt) fs.writeFileSync(out.replace(/\.\w+$/, '.srt'), shift(await p.evaluate(`__srt(${JSON.stringify(o.subs)})`), from));
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', fps, '-c:v', 'mjpeg', '-i', '-', '-f', 's16le', '-ar', '48000', '-ac', '2', '-ss', from, '-i', wav, '-c:v', 'libx264', '-preset', 'medium', '-crf', o.crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-vf', 'scale=out_color_matrix=bt709:out_range=tv', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const N = Math.floor((D - from) * fps), s = Date.now(); for (let i = 0; i < N; i++) { const u = await p.evaluate(`__frame(${from + i / fps},.94)`); if (!ff.stdin.write(Buffer.from(u.slice(23), 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); if (i % 120 === 0) console.log(id, i, '/', N, ((Date.now() - s) / 1000 / (i + 1)).toFixed(2) + 's/f'); }
    ff.stdin.end(); await new Promise((r) => ff.on('close', r)); console.log('done', out, `${W}x${H}`, 'LUFS', m.lufs.toFixed(1));
  } finally { await b.close(); fs.rmSync(wav, { force: true }); }
})().catch((e) => { console.error(e); process.exit(1); });
