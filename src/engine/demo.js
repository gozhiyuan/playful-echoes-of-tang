// 试玩版（npm run build:demo）：只有第六章。直接带着前五章大致会有的东西进白帝城，走完翻回标题。
import { newState } from './game.js';
const HAD = ['gudeng', 'gusong', 'feiliu', 'ziyan', 'yinhe', 'hujiu', 'denghuo'];
export async function begin(g) {
  const s = g.state = newState(), r = await g.ui.nameEntry(); s.player = { name: (r.name || '').trim().slice(0, 12) || '无名', body: r.body };
  s.images.push(...HAD.filter((x) => g.book.cards[x])); Object.assign(s.flags, { met_libai: true, xiaoman_word: '人' }); s.bond.libai = 40; s.met.push('libai');
  await g.gotoChapter('ch6');
}
export async function end(g) {
  const s = g.state; await g.ui.chapterCard({ no: '试玩到此', title: '后会有期', sub: '标题页“我的书”里，有你这一章的小说' });
  s.flags.done = true; s.at = null; g.writeSave(s); g.playing = false; location.reload();
}
