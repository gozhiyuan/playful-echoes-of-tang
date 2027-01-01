// 《梦回大唐》= Playful Books 第一部。新的一本书 = 复制这个目录结构，提供同名导出即可（见 docs/NEW_BOOK.md）。
import cuts from './cinema/cuts.json';
import cast from './cast.js'; import cards from './cards.js'; import './cardart_v2.js'; import poems from './poems.js'; import endings from './endings.js';
import ca from './codex_a.js'; import cb from './codex_b.js'; import cc from './codex_c.js'; import cd from './codex_d.js'; import ia from './items_a.js'; import ib from './items_b.js'; import ic from './items_c.js';
import ch0 from './chapters/ch0.js'; import ch1 from './chapters/ch1.js'; import ch2 from './chapters/ch2.js'; import ch3 from './chapters/ch3.js'; import ch4 from './chapters/ch4.js'; import ch5 from './chapters/ch5.js'; import ch6 from './chapters/ch6.js'; import ch7 from './chapters/ch7.js'; import ch8 from './chapters/ch8.js';
import models, { dye } from './models.js'; import achievements from './achievements.js';
import { PAGES as pages, codex as cp } from './pages.js'; import { tick } from './modes/_pages.js';
import props from './props.js'; import trials from './trials.js'; import places from './places.js';
// 外传/扩展人物：encounters/<id>/index.js 放进去就会自动登记（见 docs/EXTEND.md）
import hush from './hush.js'; import next from './next.js'; import ask from './ask.js'; import films from './films/index.js';
const dev = (id) => import.meta.env.DEV && (/v2=all/.test(globalThis.location?.search || '') || !!globalThis.location?.search.includes('v2=' + id)); // 开发时 ?v2=all 全开，?v2=ch3 只开一章
// V2 重做的章：chapters/<id>_v2.js（def.id 仍是 chN，剧本 <id>_v2.story），写了 ready:true 才顶替旧版
const NEW = import.meta.glob('./chapters/*_v2.js', { eager: true }), up = (c) => { const n = NEW[`./chapters/${c.id}_v2.js`]?.default; return n?.ready || (n && (import.meta.env.DEV && dev(c.id) || import.meta.env.VITE_ALL_V2 === '1')) ? { file: c.id + '_v2', ...n } : c; };
// 新添的章：chapters/chNb.js，插在 chN 后头；没写 ready:true 的只在开发时用 ?v2=chNb 打开
const ADD = Object.values(import.meta.glob('./chapters/ch*b.js', { eager: true })).map((m) => m.default).filter((c) => c.ready || ((import.meta.env.DEV && dev(c.id) || import.meta.env.VITE_ALL_V2 === '1')));
const LIST = [ch0, ch1, ch2, ch3, ch4, ch5, ch6, ch7, ch8].flatMap((c) => [up(c), ...ADD.filter((x) => x.id === c.id + 'b')]);
const V2 = import.meta.glob(['./memos*.js', './roads*.js', './askpoem*.js'], { eager: true }), v2 = (k) => Object.assign({}, ...Object.entries(V2).filter(([p]) => p.startsWith('./' + k)).map(([, m]) => m.default)); const letters = Object.entries(V2).filter(([, m]) => m.letter).map(([, m]) => m.letter);
const packs = Object.values(import.meta.glob('./encounters/*/index.js', { eager: true })).map((m) => m.default); const all = (k, base) => Object.assign({ ...base }, ...LIST.map((c) => c.add?.[k] || {}), ...packs.map((p) => p[k] || {}));
const memos = all('memos', v2('memos')), roads = all('roads', v2('roads'));
// 剧本按章懒加载：进哪一章取哪一章；打开典故页时才一次取齐
const CH = LIST,  TEXT = import.meta.glob('./chapters/*.story', { query: '?raw', import: 'default' });
const story = async (ch) => { const f = !ch.story && TEXT[`./chapters/${ch.file || ch.id}.story`]; if (f) ch.story = await f().catch(() => f()); return ch; };
const strip = (g) => Object.fromEntries(Object.entries(g).map(([k, v]) => [k.split('/').pop().replace('.js', ''), v]));
export default {
  /** 剧本写着去下一章；中间若插了新章，先去那儿 */
  detour: (from, to) => LIST.find((c) => c.id === from + 'b' && to !== c.id && LIST.findIndex((x) => x.id === to) > LIST.indexOf(c))?.id || to,
  id: 'tang', title: '梦回大唐', en: 'Echoes of Tang', cast: all('cast', cast), models: all('models', models), dye: all('dye', dye), achievements: [...achievements, ...LIST.flatMap((c) => c.add?.achievements || [])], cards: all('cards', cards), poems: all('poems', poems), ask: all('ask', ask), endings, codex: all('codex', { ...ca, ...cb, ...cc, ...cd, ...cp }), items: all('items', { ...ia, ...ib, ...ic }), props: all('props', props), trials: all('trials', trials), places, films, pages, scrolls: strip(import.meta.glob('./scrolls/*.js')), memos, roads, askpoem: all('askpoem', v2('askpoem')), compose: all('compose', {}), letter: (who, st, ch) => { for (const f of letters) { const t = f(who, st, ch); if (t) return t; } return ''; }, tick, hush, next, encounters: packs, chapters: CH, story, stories: () => Promise.all(CH.map(story)), storiesReady: () => CH.every((c) => c.story),
  cinema: { c0_open: { title: '入画' }, ...Object.fromEntries(Object.entries(poems).map(([k, p]) => [p.cine || k, { title: p.title, poem: k }])), ...all('cinema', {}) },
  /** 剧情里放短版的诗影（V2 的章才有；影阁里仍是全片） */
  cuts: Object.fromEntries(Object.entries(cuts).filter(([, c]) => LIST.some((x) => x.id === c.ch && x.file))), cinemaModules: { ...strip(import.meta.glob('./cinema/*.js')), ...all('films', {}) }, scenes: { ...strip(import.meta.glob('./scenes/*.js')), ...all('scenes', {}) }, modes: { ...strip(import.meta.glob(['./modes/*.js', '!./modes/*_barks.js', '!./modes/_*.js'])), ...all('modes', {}) },
  facts: () => import('./facts.js'),
  /** 现拼的长卷：@cg <名> 先问这里，没有才去找图；小说里的插图用同一张 */
  rolls: { c8_full: (g, max) => import('./fulljuan.js').then((m) => m.composeFull({ flags: g.state.flags, body: g.state.player?.body === 'm' ? 'm' : 'f', fill: g.state.flags.final === 'stay', max: Math.min(8192, max) })) },
  novelImages: (s) => ({ 'cg:c8_full': () => import('./fulljuan.js').then((m) => m.novelArt(s)) }),
  /** 标题页角上的两条小字，点了另开一页。只有上线版摆出来；单页版、试玩版常被关在别人的页面里，往外的链接打不开 */
  links: [{ text: '回 Pango Play', label: '回 Pango Play，新窗口打开', href: 'https://play.pango.page/' }, { text: '发现毛病，说一声', label: '发现毛病，说一声：去 GitHub 填一张表，新窗口打开', href: 'https://github.com/gozhiyuan/playful-echoes-of-tang/issues/new/choose', rel: 'noopener noreferrer' }],
  titlePaint: { art: 'title/home' },
  title3d: { scene: 'lushan', time: 'dusk', cam: [-3, 9.5, 9, 1, 15, -50], fov: 44, actors: [['libai', 'libai_young', 'ledge', 'sit']] },
};
