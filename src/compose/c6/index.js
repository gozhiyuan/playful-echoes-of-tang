// 场合 c6：轻舟，夜泊。意象、心意的问法、诗题、诗核
import { parse } from '../core.js';
import voice from './voice.js';
import qing from './qing.js'; import gui from './gui.js'; import xi from './xi.js'; import yi from './yi.js'; import xie from './xie.js'; import yuan from './yuan.js';
import { REL } from './rel.js';
/** name 题签上的字；mark 句中出现这些字就算用了它；seen 收进来那一刻；fx 画面底色 */
export const images = {
  caiyun:    { name: '彩云', mark: '云霞', seen: '堆到城门口，下台阶得绕着它走。', fx: { tone: 'dawn' } },
  qingzhou:  { name: '轻舟', mark: '', seen: '浪托起来的那一下，底下忽然没了声音。', fx: { boat: 'light' } },
  yuansheng: { name: '猿声', mark: '猿', seen: '上一声还没落，山已经换了好几座。', fx: { mist: .3 } },
  wanshan:   { name: '万山', mark: '', seen: '一扇一扇往后退，来不及记名字。', fx: { speed: 1.4 } },
  jiangyue:  { name: '江月', mark: '月', seen: '船停稳了，它才跟着停下来。', fx: { moon: .8, tone: 'night' } },
  shezhi:    { name: '赦书', mark: '赦', also: /一纸|袖里文书/, seen: '折痕磨毛了。他又打开看了一遍。', fx: { lamp: .3 } },
  jiulu:     { name: '旧橹', mark: '橹', seen: '握手的地方，磨出一段光。', fx: { boat: 'late' } },
  kongtan:   { name: '空坛', mark: '坛瓮', seen: '拍开泥封，空的。还是香了一下。', fx: { boat: 'still' } },
  huangniu:  { name: '黄牛石', mark: '牛', seen: '来时看了三天，去时一眨眼。', fx: { speed: 1.2 } },
  zitai:     { name: '青苔字', mark: '苔', seen: '石头上那个字，绿了三十四年。', fx: { tone: 'green' } },
  dashu:     { name: '大树', mark: '树', also: /老枝|青枝/, seen: '种的时候，还没有我肩膀高。', fx: { tone: 'green' } },
  bailang:   { name: '白浪', mark: '浪', seen: '扑上船头，每个人脸上都有份。', fx: { wave: .7 } },
  kongbei:   { name: '空杯', mark: '杯盏', seen: '喝完了，他还拿在手里。', fx: { lamp: .5 } },
  shouyin:   { name: '手印', mark: '印', also: /桐油|掌/, seen: '桐油没干，我扶了一把。', fx: { boat: 'still', lamp: .3 } },
  qianhen:   { name: '纤痕', mark: '纤', also: /绳|勒痕|石上深痕/, seen: '石头上一圈一圈的槽，手指放得进去。', fx: { speed: .3, tone: 'ink' } },
  yuancheng: { name: '远城', mark: '', seen: '回头看，城小得能拿手盖住。', fx: { mist: .4, tone: 'dusk' } },
  qiantiao:  { name: '欠条', mark: '债', also: /欠|账|酒家/, seen: '灶烟熏了三十四年，字还是很得意。', fx: { lamp: .6, tone: 'gold' } },
};
/** 心意：ask 问的是玩家经历过的一件事；short 写进落款旁边 */
export const hearts = [
  { id: 'qing', name: '轻', ask: '船出了最后一道门，他把那块姜从嘴里拿出来，坐直了。', sub: '那一下，松快。' },
  { id: 'gui', name: '归', ask: '来的时候，每一里他都认得。回去，一里也不想认得了。', sub: '他说的是“还”，不是“到”。' },
  { id: 'xi', name: '惜', ask: '那块黄牛石，“嗖”地一下就过去了。谁都没看清。', sub: '要是能再慢一点。' },
  { id: 'yi', name: '疑', ask: '那张纸他自己看过几十遍，还要你念给他听。', sub: '好事来了，不敢信。' },
  { id: 'xie', name: '谢', ask: '有人种了树，有人留了字，有人在雾里答了一句话。都没留名。', sub: '不知道该谢谁。', plain: '一路上有人递过一瓢水，有人点过一篙。都没留名。' },
  { id: 'yuan', name: '远', ask: '江面忽然宽了，看不见头。天亮以前，你就得走。', sub: '下回见他，不知隔几年。' },
];
const titles = { qing: ['下滩', '过夔门后作', '卸'], gui: ['还', '江上归舟', '去时三日'], xi: ['过黄牛石', '快', '没看清'], yi: ['念赦书后作', '问船家', '掐手'], xie: ['谢不知名人', '江上有答', '水无痕'], yuan: ['夜泊，明早别', '江面忽宽', '与后来人'] };
const kernels = [[qing, 'qing'], [gui, 'gui'], [xi, 'xi'], [yi, 'yi'], [xie, 'xie'], [yuan, 'yuan']].flatMap(([t, h]) => parse(t, h));
const marks = Object.fromEntries(Object.entries(images).flatMap(([id, o]) => [...o.mark].map((c) => [c, id])));
export default {
  always: ['qingzhou', 'jiangyue', 'wanshan'], // 见得太少时补上
  words: { images: ['这一路，你看见了这些。', '圈三四样，写进今晚这一首。'], skip: '今晚不写', look: '换一个，抬头看看江面。' },
   id: 'c6', where: '夜泊三峡外', when: '乾元二年春', voice, poet: 'libai', images, hearts, kernels, marks, rel: REL, pick: [3, 4],
  /** 诗题候选：两个跟着心意走，一个跟着意象走 */
  titles: (heart, used) => [...titles[heart], ...(used[0] ? [{ caiyun: '彩云下城', qingzhou: '轻舟', yuansheng: '听猿', wanshan: '山退', jiangyue: '江月', shezhi: '一纸', jiulu: '旧橹', kongtan: '空坛', huangniu: '黄牛', zitai: '苔字', dashu: '树下', bailang: '白浪', kongbei: '空杯', shouyin: '桩上手印', qianhen: '石上绳痕', yuancheng: '回头看城', qiantiao: '旧酒债' }[used[0]]] : [])],
  wordNote: { 等: '就是你刻的那个“等”。船工认了它三十四年。', 归: '就是你刻的那个“归”。刻的时候，还没有人要归。', 轻: '就是你刻的那个“轻”。摸的人多了，边上亮了一圈。' },
  /** 从游戏状态里取“经历”：fog=雾里答过话；left=留过东西；word=刻过的字 */
  env: (g, o = {}) => { const f = g?.state?.flags; return { fog: !f || !!f.fog_line && f.fog_line !== 'silent', left: !f || !!(f.leave_tree || f.leave_word || f.leave_wine), word: o.word || f?.leave_word || null }; },
  why: { fog: '雾里你答过的那一声', left: '你在江边留下的' },
};
