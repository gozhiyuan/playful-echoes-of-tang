// 玩法「题门」：第三句空着两个字。界面和声律都用作诗系统的（src/compose/lian/）。写在门上的，是 scene.js 的 api.ink
import { Layer } from '../_kit.js';
import { setPage } from '../../../../engine/shots.js';
import { lianzi } from '../../../../compose/lian/index.js';
export default async function run(ctx) {
  const { game: g, world: w, ui, input } = ctx, f = g.state.flags, L = new Layer(ctx), q = w.shots['door write'], V = (a) => new w.THREE.Vector3(...a), knows = !!(f.zh_called || f.zh_told); ctx.player.lock(true); const me = ctx.player.actor; me.g.visible = false; w.api.write(g, 21, ['　', '　']); w.shot(V(q[0]), V(q[1]), q[2], 5); if (g.w < g.h) setPage(w, q[4], () => [document.querySelector('.hud-r')?.getBoundingClientRect().bottom, L.el.querySelector('.lian')?.offsetTop]); /* 上头让开那排按钮，底下让开挑字的框。横屏的手机框太高，让不开 */ ctx.hint('还差两个字'); ui.interact(null);
  let r; try {
    r = await lianzi(L.el, {
      lines: w.zh.LINES, at: [2, 2, 2], qi: '平', now: 2, input, auto: g.auto ? (g.autoLose === 1 ? 1 : 0) : null, fast: g.fast, sfx: (id, v, k) => ctx.audio.sfx(id, v, k), tick: ctx.tick, title: '人面怎么样了？',
      words: [
        { w: '不知', note: knows ? '不知道她去了哪儿。……他是知道的。' : '不知道她去了哪儿。' },
        { w: '只今', note: '这会儿，今天，她在哪儿。' },
        { w: '不在', note: '人不在。说得最直。', no: '念不顺。第二个字该往上扬，它往下掉了。' },
      ],
      peek: (x) => w.api.write(g, 21, x ? [...x] : ['　', '　']),
    });
  } finally { L.dispose(); ctx.player.lock(false); me.g.visible = true; }
  f.zh_word = r; w.api.write(g, 21, [...r]); return r === '只今' ? 'zhijin' : 'buzhi';
}
