import './ui/ui.css'; import './duel/duel.css';
import { Game } from './engine/game.js'; import book from './books/tang/index.js';
const game = new Game(document.getElementById('app'), book); window.__game = game;
game.boot().catch((e) => { console.error(e); const b = document.getElementById('boot'); if (b) b.textContent = '画卷没能展开：' + (e?.message || e) + '（需要支持 WebGL2 的浏览器）'; });
