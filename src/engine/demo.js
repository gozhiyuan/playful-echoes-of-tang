// 试玩版（npm run build:demo）：只有第六章。直接带着前五章大致会有的东西进白帝城，走完翻回标题。
import { newState } from './game.js';
const HAD = ['gudeng', 'gusong', 'feiliu', 'ziyan', 'yinhe', 'hujiu', 'denghuo'];
export async function begin(g) {
  const s = g.state = newState(), r = await g.ui.nameEntry(); s.player = { name: (r.name || '').trim().slice(0, 12) || '无名', body: r.body };
  s.images.push(...HAD.filter((x) => g.book.cards[x])); Object.assign(s.flags, { met_libai: true, xiaoman_word: '人' }); s.bond.libai = 40; s.met.push('libai');
  await g.ui.chapterCard({ no: '前情', title: '入画', hold: 16000, sub: '你修古画。\n修一卷唐人山水，睡着了，\n醒在画里。一晃三十四年，\n认识了一个写诗的，姓李。\n手机还剩百分之四。' });
  await g.gotoChapter('ch6');
}
export async function end(g) {
  const s = g.state; await g.ui.chapterCard({ no: '试玩到此', title: '后会有期', sub: '标题页“我的书”里，有你这一章的小说' });
  s.flags.done = true; s.at = null; g.writeSave(s); g.playing = false; location.reload();
}
