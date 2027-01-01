// 装一本新书：把书自己的那几份内容配上空的默认值，凑成引擎要的 book 对象。用法见 docs/NEW_BOOK.md；样子见 tools/new_book.mjs 生成的文件
/** 没给封面时：素纸一张，书名由排版另写。自己的封面：novelImages: () => ({ cover: A('ui/<书>_cover.webp') }) */
const paper = () => { const c = document.createElement('canvas'); c.width = 900; c.height = 1260; const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 900, 1260); g.addColorStop(0, '#eee2c8'); g.addColorStop(1, '#cdb58e'); x.fillStyle = g; x.fillRect(0, 0, 900, 1260); x.strokeStyle = '#7d6647'; x.lineWidth = 3; x.strokeRect(46, 46, 808, 1168); return c; };
const strip = (g) => Object.fromEntries(Object.entries(g || {}).map(([k, v]) => [k.split('/').pop().replace('.js', ''), v]));
/**
 * b       书的内容（id title en cast models cards poems endings codex items …），没写的都算空
 * globs   index.js 里用 import.meta.glob 取来的：chapters（eager）texts scenes modes cinema films encounters（eager）
 */
export function makeBook(b, { chapters = {}, texts = {}, scenes = {}, modes = {}, cinema = {}, encounters = {} } = {}) {
  const LIST = Object.values(chapters).map((m) => m.default).filter(Boolean).sort((x, y) => b.order ? b.order.indexOf(x.id) - b.order.indexOf(y.id) : x.id < y.id ? -1 : 1);
  const packs = Object.values(encounters).map((m) => m.default), all = (k, base) => Object.assign({ ...base }, ...LIST.map((c) => c.add?.[k] || {}), ...packs.map((p) => p[k] || {}));
  const story = async (ch) => { const f = !ch.story && texts[`./chapters/${ch.file || ch.id}.story`]; if (f) ch.story = await f().catch(() => f()); return ch; };
  const poems = all('poems', b.poems), E = b.endings || {};
  return {
    pages: {}, next: {}, ask: {}, letter: () => '', tick: () => {}, hush: {}, films: {}, cuts: {}, rolls: {}, trials: {}, achievements: [], scrolls: {}, compose: {}, novelImages: () => ({ cover: paper }), detour: (from, to) => to, facts: () => Promise.resolve({ default: b.facts || {} }), ...b,
    places: b.places || {}, cast: all('cast', b.cast), models: all('models', b.models), dye: all('dye', b.dye), cards: all('cards', b.cards), poems, endings: E, codex: all('codex', b.codex), items: all('items', b.items), props: all('props', b.props), memos: all('memos', b.memos), roads: all('roads', b.roads), askpoem: all('askpoem', b.askpoem),
    encounters: packs, chapters: LIST, story, stories: () => Promise.all(LIST.map(story)), storiesReady: () => LIST.every((c) => c.story),
    cinema: { ...Object.fromEntries(Object.entries(poems).filter(([k, p]) => cinema[`./cinema/${p.cine || k}.js`]).map(([k, p]) => [p.cine || k, { title: p.title, poem: k }])), ...b.cinema }, cinemaModules: strip(cinema),
    scenes: { ...strip(scenes), ...all('scenes', {}) }, modes: { ...strip(modes), ...all('modes', {}) },
    novel: { facts: b.facts || {}, endings: E, cast: b.cast || {}, poems, chapters: Object.fromEntries(LIST.map((c) => [c.id, { no: c.no, title: c.title, sub: c.sub, art: c.art || 'gudeng', batt: c.battery ?? null }])), ...b.novel, meta: { title: b.title, en: b.en, ...b.novel?.meta } },
  };
}
