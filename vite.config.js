import { defineConfig } from 'vite';
import { readdirSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
/** 构建后把 .glb 换成 base64 JSON：部分托管只把 .glb 当下载附件，公开访客取不到 */
const packModels = { name: 'pack-models', apply: 'build', closeBundle() { const d = 'dist/assets/models/'; for (const f of readdirSync(d)) if (f.endsWith('.glb')) { writeFileSync(d + f.replace('.glb', '.json'), JSON.stringify(readFileSync(d + f).toString('base64'))); rmSync(d + f); } } };
export default defineConfig({ base: './', plugins: [packModels], server: { port: 5173, hmr: false, watch: { ignored: ['**/dist/**', '**/tools/**', '**/docs/**'] } }, build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 3000, rollupOptions: { output: { entryFileNames: 'assets/js/[name].js', chunkFileNames: 'assets/js/[name].js', assetFileNames: 'assets/css/[name][extname]' } } }, assetsInclude: ['**/*.story'] });
