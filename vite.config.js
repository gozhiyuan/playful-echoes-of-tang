// 两种产物：
//   npm run build            → dist/           Cloudflare Workers Static Assets：全部文件带内容哈希、长期缓存；模型 gzip 成 .bin
//   npm run build:artifact   → dist-artifact/  文件名固定；模型封成 JSON 文本（那边只按普通数据发送）
import { defineConfig } from 'vite'; import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import zlib from 'node:zlib'; import { packOf } from './src/engine/pack.js';
const PUB = 'public/assets', SKIP = /^fonts\/boot|^ui\/poster_lq|^ui\/(brush_frame|ink_blot|paper|seal_\w+)\.webp$/; // 设计稿素材，游戏里没用到，不发布
const b64 = (f) => fs.readFileSync(path.join(PUB, f)).toString('base64');
const walk = (d, r = '') => fs.readdirSync(path.join(d, r), { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(d, r + e.name + '/') : [r + e.name]);
const hash = (b) => crypto.createHash('sha256').update(b).digest('base64url').replace(/[-_]/g, 'x').slice(0, 8);
function assets(artifact) {
  let build = false, out, files = [], map = null; // files: [路径, 输出名, 内容]
  const load = () => { for (const [, f] of fs.readFileSync('src/ui/fontdata.js', 'utf8').matchAll(/\['EOT \w+', '([\w-]+)'/g)) if (!fs.existsSync(`${PUB}/fonts/${f}.woff2`)) throw new Error('缺字体切片 ' + f + '：重跑 python tools/fonts.py'); const NARR = /^audio\/studio\/(\w+)\.json$/, all = walk(PUB).filter((f) => !SKIP.test(f)).sort(); /* 旁白时间轴几十个小文件，合成一个 */ files = all.filter((f) => !NARR.test(f)).map((f) => { let b = fs.readFileSync(path.join(PUB, f)), n = f; if (f.endsWith('.glb')) { if (artifact) { b = Buffer.from(JSON.stringify(b.toString('base64'))); n = f.replace(/glb$/, 'json'); } else { b = zlib.gzipSync(b, { level: 9 }); b[9] = 255; n = f.replace(/glb$/, 'bin'); } } if (!artifact && !/LICENSE/.test(f)) n = n.replace(/(\.\w+)$/, `.${hash(b)}$1`); return [f, n, b]; }); { const b = Buffer.from(JSON.stringify(Object.fromEntries(all.flatMap((f) => NARR.test(f) ? [[f.match(NARR)[1], JSON.parse(fs.readFileSync(path.join(PUB, f), 'utf8'))]] : [])))); files.push(['audio/narr.json', artifact ? 'audio/narr.json' : `audio/narr.${hash(b)}.json`, b]); } if (artifact) { const P = {}; files = files.filter(([f, , b]) => { const k = packOf(f); if (!k) return true; (P[k] ||= {})[f] = b.toString('base64'); return false; }); for (const k in P) files.push([k, k, Buffer.from(JSON.stringify(P[k]))]); } map = artifact ? null : Object.fromEntries(files.map(([f, n]) => [f, n])); };
  const url = (f) => './assets/' + (map?.[f] || f);
  return { name: 'eot-assets', config: (_, { command }) => command === 'build' ? { publicDir: false } : {}, configResolved(c) { build = c.command === 'build'; out = path.resolve(c.root, c.build.outDir); }, buildStart() { if (build) load(); },
    resolveId: (id) => id === 'virtual:assets' ? '\0assets' : null, load: (id) => id === '\0assets' ? 'export default ' + JSON.stringify(build ? map : null) : null,
    transformIndexHtml: { order: 'post', handler(html, ctx) {
      const p = url('ui/poster.webp'); html = html.replace('<!--poster-->', `<div id="poster"><i style="background-image:url(data:image/webp;base64,${b64('ui/poster_lq.webp')})"></i><img class="ink" src="${p}" alt="" fetchpriority="high" onload="this.parentNode.className='on'"><img class="col" src="${p}" alt="" fetchpriority="high"></div>`).replace('BOOTFONT', b64('fonts/boot.woff2')); if (!build) return html.replace('<!--preload-->', '');
      // 开场要用的东西一开始就并行去取，不等脚本跑到那一步
      const scene = Object.values(ctx.bundle || {}).find((c) => c.type === 'chunk' && c.facadeModuleId?.endsWith('/scenes/lushan.js')), ext = artifact ? 'json' : 'glb', L = [`<link rel="preload" as="image" fetchpriority="high" href="${p}">`];
      for (const k of ['kai', 'brush', 'cursive']) L.push(`<link rel="preload" as="font" type="font/woff2" crossorigin href="${url(`fonts/eot-${k}-core.woff2`)}">`);
      if (scene) L.push(...new Set([scene.fileName, ...scene.imports])); const js = L.filter((x) => typeof x === 'string' && !x.startsWith('<')), tag = L.filter((x) => x.startsWith?.('<'));
      const have = (f) => html.includes(f); for (const f of js) if (!have(f)) tag.push(`<link rel="modulepreload" crossorigin href="./${f}">`);
      for (const m of ['anims_human', 'libai_young']) tag.push(`<link rel="preload" as="fetch" fetchpriority="low" crossorigin="anonymous" href="${artifact ? `./assets/models/${m}.${ext}` : url(`models/${m}.glb`)}">`);
      // 样式表放到画的后面：它不来，墨痕和书名也能先画出来
      const css = html.match(/<link rel="stylesheet"[^>]*>/g) || []; for (const c of css) html = html.replace(c, ''); html = html.replace('<noscript>', css.join('') + '<noscript>'); return html.replace('<!--preload-->', tag.join('\n')); } },
    closeBundle() { if (!build || !fs.existsSync(out)) return; for (const [, n, b] of files) { const p = path.join(out, 'assets', n); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, b); } if (!artifact) fs.copyFileSync('deploy/_headers', path.join(out, '_headers')); } };
}
export default defineConfig(({ mode, command }) => { const artifact = mode === 'artifact', h = artifact ? '' : '-[hash]'; return {
  base: './', plugins: [assets(artifact)], define: { __NARR_PACK__: JSON.stringify(command === 'build'), __MODEL_JSON__: JSON.stringify(artifact) }, server: { port: 5173, hmr: false, watch: { ignored: ['**/dist/**', '**/dist-artifact/**', '**/tools/**', '**/docs/**'] } }, assetsInclude: ['**/*.story'],
  build: { outDir: artifact ? 'dist-artifact' : 'dist', emptyOutDir: true, target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 3000, rollupOptions: { output: { entryFileNames: `assets/js/[name]${h}.js`, chunkFileNames: `assets/js/[name]${h}.js`, assetFileNames: `assets/css/[name]${h}[extname]`, codeSplitting: { groups: [{ name: 'three', test: /node_modules[\\/]three[\\/]/ }] } } } } }; });
