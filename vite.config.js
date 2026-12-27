import { defineConfig } from 'vite';
export default defineConfig({ base:'./', server:{port:5173,hmr:false,watch:{ignored:['**/dist/**','**/tools/**','**/docs/**']}}, build:{target:'es2022',assetsInlineLimit:0,chunkSizeWarningLimit:3000}, assetsInclude:['**/*.story'] });
