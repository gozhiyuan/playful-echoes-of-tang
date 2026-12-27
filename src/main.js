import './ui/ui.css'; import './duel/duel.css';
import { Game } from './engine/game.js'; import book from './books/tang/index.js';
const game = new Game(document.getElementById('app'), book); window.__game = game;
// 换了新版之后旧页面取不到旧分片：存好档，自动刷新一次
addEventListener('vite:preloadError', async () => { if (!navigator.onLine) return; try { const t = await (await fetch('./', { cache: 'no-store' })).text(); if (t.includes(import.meta.url.split('/').pop()) || sessionStorage.eot_re === import.meta.url) return; sessionStorage.eot_re = import.meta.url; if (game.playing) game.save(); location.reload(); } catch { } });
game.boot().catch((e) => { console.error(e); const b = document.getElementById('boot'); if (b) b.className = 'err', b.textContent = '画卷没能展开：' + (e?.message || e) + '（需要支持 WebGL2 的浏览器）'; });
