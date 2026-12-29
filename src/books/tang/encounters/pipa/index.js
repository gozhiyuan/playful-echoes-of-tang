// 外传 · 琵琶行（白居易）。三种静：移船时躲静（yi.js），弦停时护静（jing.js），话说完了让静（li.js）。再来一次才有：换到她船上喊木头人（kan.js）。
// 地方 scene.js；琴声 lute.js（现合成）；水纹 ../_ear.js；剧情 story.story（开头列着所有 flag）；怎么想的 docs/V2/x_pipa.md。
import story from './story.story?raw';
import { addArt } from '../../../../ui/cardart.js';
const M = { bai: 'liyangbing', young: 'lishangyin', pipa: 'villager_f', girl: 'teagirl', ke: 'cenxun', boy: 'child', chuan: 'boatman_young', shan: 'liuzongyuan' };   // 都是借来的模型，换人只改这里
addArt({
  x_sixian(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#1d2b40', .82, 3); g.save(); g.fillStyle = '#f6efd6'; g.globalAlpha = .92; g.beginPath(); g.ellipse(150, 318, 46, 17, 0, 0, 7); g.fill(); g.globalAlpha = .5; for (let i = 0; i < 7; i++) { g.fillRect(96 + (i * 37) % 60, 338 + i * 9, 60 - i * 6, 2.4); } g.globalAlpha = 1; g.translate(150, 170); g.rotate(-.42); g.fillStyle = '#8a4f2c'; g.beginPath(); g.moveTo(-9, -92); g.bezierCurveTo(-14, -30, -52, -6, -50, 38); g.bezierCurveTo(-46, 82, 46, 82, 50, 38); g.bezierCurveTo(52, -6, 14, -30, 9, -92); g.closePath(); g.fill(); g.fillStyle = '#d9b377'; g.beginPath(); g.ellipse(0, 36, 40, 36, 0, 0, 7); g.fill(); g.strokeStyle = '#fff4dc'; g.lineWidth = 1.5; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(-6 + i * 4, -104); g.lineTo(-7.5 + i * 5, 52); g.stroke(); } g.fillStyle = '#5a3320'; g.fillRect(-16, 50, 32, 5); g.fillRect(-7, -122, 14, 32); for (let i = 0; i < 4; i++) g.fillRect(i % 2 ? 6 : -24, -118 + (i >> 1) * 12, 18, 4); g.fillStyle = '#f1e7cb'; g.fillRect(14, -108, 11, 7); g.restore(); },
  x_qiantiao(b) { const { g } = b; b.wash([[0, 0], [300, 0], [300, 420], [0, 420]], '#efe3c8', .9, 3); g.save(); const c = ['#c2402f', '#d96a4c', '#e2b15a', '#b5324a', '#3f7f8f', '#d95a5a']; for (let i = 0; i < 17; i++) { g.fillStyle = c[i % 6]; g.globalAlpha = .82; g.beginPath(); g.ellipse(52 + (i * 47) % 200, 340 - (i % 5) * 20 + (i % 3) * 7, 44, 15, (i % 7 - 3) * .16, 0, 7); g.fill(); } g.globalAlpha = 1; g.translate(150, 150); g.rotate(.09); g.fillStyle = '#fbf5e2'; g.fillRect(-42, -62, 84, 124); g.strokeStyle = '#b9a67a'; g.strokeRect(-42, -62, 84, 124); g.fillStyle = '#2a2220'; g.font = "34px 'EOT Kai',serif"; g.textAlign = 'center'; ['欠', '一', '首'].forEach((x, i) => g.fillText(x, 0, -22 + i * 38)); g.restore(); },
});
const ready = 'flag.pp_lamp && flag.pp_wine', alone = 'flag.pp_first && !flag.pp_near';
export default {
  id: 'pipa', title: '琵琶行', poet: '白居易', year: '元和十一年（816）秋', place: 'xunyang', unlock: 'reach.ch5', lead: { ch: 'ch1', hear: '庐山底下，江那边，有人拨了三两下弦。', miss: '你走以后，江那边有人拨了三两下弦。' }, back: { road: 'x_pipa_first', text: '那天晚上，你没有先上她的船。' }, card: 'x_sixian',
  blurb: '送客的船上只有一支难听的笛子。江心里有人弹琵琶，一喊就停。', models: M, scenes: { x_pipa: () => import('./scene.js') },
  def: {
    id: 'pipa', no: '外传', title: '琵琶行', sub: '元和十一年 · 秋 · 江州浔阳江', scene: 'x_pipa', variant: null, spawn: 'start', time: 'night', weather: 'none', music: 'none', story, start: 'pp_start', models: [...new Set(Object.values(M))],
    v2: {
      eras: [816, 800], eraNames: { 816: '今夜', 800: '十六年前，曲江' }, cg: { x_pp_jing: { art: 'cg/x_pp_jing', focus: [.55, .5], how: 'push' }, x_pp_qujiang: { art: 'cg/x_pp_qujiang', focus: [.5, .45], how: 'pull' } },
      sound: ({ g, w }) => { const f = g.state.flags, s = w.era === 800; if (w.hush) return { amb: {}, mus: null }; return { amb: s ? { crowd_lantern: .22, petal: .2, birds: .16 } : f.pp_morning ? { river_near: .24, birds: .14 } : { boat: .36, night: .22, cricket: f.pp_near ? 0 : .12 }, mus: f.pp_morning && f.pp_counted ? ['qing', { base: .32 }] : null }; },
    },
    actors: [
      { id: 'bai', name: '白居易', model: M.bai, at: 'shore_b', pose: 'write', era: 816, if: 'flag.pp_morning', talk: 'pp_bai', wander: 0 }, { id: 'bai', name: '白居易', model: M.bai, at: 'bai', pose: 'sit', era: 816, if: ready, wander: 0 }, { id: 'bai', name: '白居易', model: M.bai, at: 'bai', pose: 'sit', era: 816, talk: 'pp_bai', wander: 0 },
      { id: 'ppnu', name: '她', model: M.pipa, at: 'home', pose: 'idle', era: 816, if: 'flag.pp_morning', talk: 'pp_her3', wander: 0 }, { id: 'ppnu', name: '她', model: M.pipa, at: 'her_a', pose: 'play', era: 816, if: 'flag.pp_on', wander: 0 }, { id: 'ppnu', name: '她', model: M.pipa, at: 'her', pose: 'idle', era: 816, if: 'flag.pp_out1', wander: 0 }, { id: 'ppnu', name: '她', model: M.pipa, at: 'her_in', pose: 'sit', era: 816, if: alone, talk: 'pp_her1', wander: 0 }, { id: 'ppnu', name: '她', model: M.pipa, at: 'her_in', pose: 'play', era: 816, wander: 0 },
      { id: 'ke', name: '客人', model: M.ke, at: 'ke_up', pose: 'idle', era: 816, if: 'flag.pp_morning && !flag.pp_gone', wander: 0 }, { id: 'ke', name: '客人', model: M.ke, at: 'ke', pose: 'sit', era: 816, if: '!flag.pp_morning && (flag.pp_ke2 || flag.pp_ke3)', wander: 0 }, { id: 'ke', name: '客人', model: M.ke, at: 'ke', pose: 'sit', era: 816, if: '!flag.pp_morning', talk: 'pp_ke', wander: 0 },
      { id: 'boy', name: '吹笛的孩子', model: M.boy, at: 'shore_c', pose: 'sit', era: 816, if: 'flag.pp_morning', talk: 'pp_boy3', wander: 0 }, { id: 'boy', name: '吹笛的孩子', model: M.boy, at: 'boy', pose: 'sit', era: 816, if: ready, wander: 0 }, { id: 'boy', name: '吹笛的孩子', model: M.boy, at: 'boy', pose: 'sit', era: 816, talk: 'pp_boy', wander: 0 },
      { id: 'chuan', name: '船夫', model: M.chuan, at: 'chuan', pose: 'idle', era: 816, if: '!flag.pp_gone && !flag.pp_morning', talk: 'pp_chuan', wander: 0 }, { id: 'chuan', name: '船夫', model: M.chuan, at: 'chuan', pose: 'idle', era: 816, if: '!flag.pp_gone', wander: 0 },
      { id: 'girl', name: '小姑娘', model: M.girl, at: 'girl', pose: 'play', era: 800, wander: 0 }, { id: 'shan', name: '老师傅', model: M.shan, at: 'shan', pose: 'idle', era: 800, wander: 0 }, { id: 'young', name: '新进士', model: M.young, at: 'young', pose: 'idle', era: 800, wander: 0 },
    ],
    hotspots: [
      { id: 'bow', at: 'bow', r: 1.7, label: '船头', node: 'pp_bow', era: 816, if: 'flag.pp_met && !flag.pp_heard' },
      { id: 'lamp', at: 'lampA', r: 1.5, label: '没点的灯', node: 'pp_lampn', era: 816, if: 'flag.pp_feast && !flag.pp_lamp' }, { id: 'stove', at: 'stove', r: 1.5, label: '炉子和酒壶', node: 'pp_winen', era: 816, if: 'flag.pp_feast && !flag.pp_wine' }, { id: 'sit', at: 'me_sit', r: 1.6, label: '坐下', node: 'pp_play', era: 816, if: 'flag.pp_lamp && flag.pp_wine && !flag.pp_jing' },
      { id: 'girl1', at: 'girl_me', r: 2, label: '弹琵琶的小姑娘', node: 'pp_girl1', era: 800, if: 'flag.pp_qu && !flag.pp_girl' }, { id: 'heap', at: 'heap', r: 1.6, label: '一堆绢', node: 'pp_heapn', era: 800, if: 'flag.pp_qu && !flag.pp_heap' }, { id: 'shan', at: 'shan_me', r: 1.5, label: '拿着拨子不弹的人', node: 'pp_shann', era: 800, if: 'flag.pp_qu && !flag.pp_shan' }, { id: 'young', at: 'young_me', r: 2.4, label: '柳树后头的人', node: 'pp_youngn', era: 800, if: 'flag.pp_girl && !flag.pp_slip' }, { id: 'girl2', at: 'girl_me', r: 2, label: '把纸递上去', node: 'pp_girl2', era: 800, if: 'flag.pp_slip && !flag.pp_gave' },
      { id: 'box', at: 'box_me', r: 1.3, label: '摊着的账本', node: 'pp_boxn', era: 816, if: alone + ' && !flag.pp_box' }, { id: 'end', at: 'plank', r: 1.8, label: '该走了', node: 'pp_end', era: 816, if: 'flag.pp_counted && flag.pp_named' },
    ],
    gazes: [],
    goals: [
      { if: '!flag.pp_met', text: '黑' }, { if: alone, text: '她在篷里算账', at: 'her_in', actor: 'ppnu' }, { if: '!flag.pp_heard', text: '到船头去站一站', at: 'bow' }, { if: '!flag.pp_near', text: '水上有琵琶' }, { if: 'flag.pp_feast && !flag.pp_lamp', text: '把灯点上', at: 'lampA' }, { if: 'flag.pp_feast && !flag.pp_wine', text: '把酒热上', at: 'stove_go' /* 跟 stove 同一个地方。不写 stove：指着的东西伸手长一截、又压人一头，客人就坐在边上，会点不到他 */ }, { if: '!flag.pp_jing', text: '坐下，听', at: 'me_sit' },
      { if: 'flag.pp_qu && !flag.pp_girl', text: '台上那个小姑娘', at: 'girl_me' }, { if: 'flag.pp_qu && !flag.pp_slip', text: '岸上，柳树后头有个没坐下的人', at: 'young_me' }, { if: 'flag.pp_qu && !flag.pp_gave', text: '把纸递到台上去', at: 'girl_me' }, { if: '!flag.pp_morning', text: '夜很深了' },
      { if: '!flag.pp_counted', text: '他写了一夜', at: 'shore_b', actor: 'bai' }, { if: '!flag.pp_named', text: '她来买盐', at: 'home', actor: 'ppnu' }, { if: '', text: '该走了', at: 'plank' },
    ],
    sides: [{ id: 'x_pp_s1', title: '给谁送行', if: 'flag.pp_ke1', done: 'flag.pp_ke2 || flag.pp_morning', text: '客人还没走成。灯点上以后，再去看看他。', at: 'ke' }],
  },
  modes: { x_pp_yi: () => import('./yi.js'), x_pp_jing: () => import('./jing.js'), x_pp_li: () => import('./li.js'), x_pp_kan: () => import('./kan.js') },
  trials: { x_pp_yi: { title: '移船', place: 'xunyang', scene: 'x_pipa', variant: null, at: 'bow', time: 'night', weather: 'none', desc: '她弹，你拉缆。她停，你别动。', stars: ['过来了', '没被听见三回', '一回也没被听见'], unit: '回', low: true, unlock: 'flag.x_pipa_done' } },
  cast: {
    bai: { name: '白居易', model: M.bai, portrait: M.bai, alive: '772—846', side: 'pipa', bio: '字乐天，太原人。二十九岁中进士，四十四岁上书得罪了人，贬到江州做司马。司马有俸禄，没有事做。他写了一首很长的诗，说有一天晚上，他哭得最多。' },
    ppnu: { name: '她', model: M.pipa, portrait: M.pipa, alive: '不详', side: 'pipa', bio: '长安人，家在虾蟆陵。会弹琵琶，会看账。诗里没有写她的名字。她说别写。' },
    ke: { name: '客人', model: M.ke, portrait: M.ke, side: 'pipa', bio: '那条船是他的。一船人坐在上头，他走不了。' }, boy: { name: '吹笛的孩子', model: M.boy, portrait: M.boy, side: 'pipa', bio: '吹到第二天。昨天比今天难听。' }, chuan: { name: '船夫', model: M.chuan, portrait: M.chuan, side: 'pipa', bio: '会唱两支山歌，会学水獭。' }, shan: { name: '老师傅', model: M.shan, portrait: M.shan, alive: '贞元年间', side: 'pipa', bio: '教坊里弹琵琶的。不在她前头弹了。' }, girl: { name: '小姑娘', model: M.girl, portrait: M.girl, alive: '贞元年间', side: 'pipa', bio: '十三岁。手指头磨破两个。' }, young: { name: '新进士', model: M.young, portrait: M.young, alive: '贞元十六年', side: 'pipa', bio: '十七个人里头最小的一个。身上有七文钱。' },
  },
  memos: {
    x_pipa_hush: { who: 'bai', short: '那段静，有人守着', line: '最好的那一段，一个音也没有。' }, x_pipa_broke: { who: 'bai', short: '银瓶真的掉了', line: '银瓶乍破。人家问我怎么想出来的，我说听来的。' },
    x_pipa_stand: { who: 'ppnu', short: '你没有说话', line: '那天晚上，有个人忍住了没问。' }, x_pipa_word: { who: 'ppnu', short: '你问了她一句', line: '有人问了我一句话。我想了一路。' },
    x_pipa_told: { who: 'bai', short: '欠条还上了', line: '欠一首，还了八十八句。多四个字，是利息。' }, x_pipa_kept: { who: 'ppnu', short: '你没有说破', line: '有一句他写错了。知道的人，有三个。' }, x_pipa_guest: { who: 'ke', short: '给他送了行', line: '一船人给我送行。记得的，就一个。' },
  },
  roads: {
    x_pipa_told: { ch: 'x_pipa', text: '琴轴底下那张欠条，十六年后，还上了。', hint: '“相逢何必曾相识。”真的不认识么？' }, x_pipa_kept: { ch: 'x_pipa', text: '你知道他写错了一句。你没有说。', hint: '有的话，说破了就没有了。' },
    x_pipa_guest: { ch: 'x_pipa', hidden: true, text: '那天晚上是给他送行的。只有你记得。', hint: '那条船是谁的？' }, x_pipa_first: { ch: 'x_pipa', hidden: true, again: true, text: '你先上了她的船。原来那天晚上，是她在逗他们玩。', hint: '再来一回，换一条船。' },
  },
  askpoem: {
    x_pipa: {
      poet: 'bai', face: M.bai, open: '（他揉了揉眼睛）问。趁墨还没干。', close: '没有了？那我去补一觉。……补不成。',
      asks: [
        { id: 'chuan', q: '那天夜里，你到底上没上她的船？', about: [[8, 0, 7], [9, 0, 7]], node: [
          { who: 'bai', expr: 'normal', t: '谁问的？' }, { who: 'me', t: '一位姓洪的。三百多年以后。他说，独处的妇人，夜里，不妥当。' }, { who: 'bai', expr: 'surprise', t: '三百多年，还没散席呢？' },
          { choose: [{ t: '也有人说，是她到你们船上来的。', node: [{ who: 'bai', expr: 'smile', t: '这位读诗仔细。“移船相近邀相见”，是我的船，移过去，请她来。' }, { who: 'narr', t: '他想了想，又小声说：“茶我是看了一眼的。”' }] }, { t: '你自己怎么不写清楚？', node: [{ who: 'bai', expr: 'normal', t: '写了。二十来个字的事，我都写了。他们看见“夜”，就看不见别的字了。' }] }] }],
          src: [{ tag: '疑', t: '宋人洪迈疑心白居易夜里到独处妇人的船上饮酒，“至极弹丝之乐，中夕方去”，说不避嫌疑，又疑心他是借题写自己的沦落。近人陈寅恪不同意：诗里写明是把自己的船移过去，邀她过来，而且唐代士人对这种事，本来不像宋人那样避忌。', from: '洪迈《容斋三笔》《容斋五笔》；陈寅恪《元白诗笺证稿》（均据转引，未核原书）' }] },
        { id: 'zi', q: '这句是“冰下难”，还是“水下滩”？', about: [[25, 0, 7]], node: [
          { who: 'bai', expr: 'normal', t: '我写的是哪个？' }, { who: 'me', t: '你写的你不知道？' }, { who: 'bai', expr: 'normal', t: '一夜没睡，手比脑子快。' },
          { choose: [{ t: '“冰下难”好。那会儿弦像冻住了。', node: [{ who: 'bai', expr: 'smile', t: '那就这个。你在场，你说了算。' }] }, { t: '“水下滩”顺。水从滩上流下去。', node: [{ who: 'bai', expr: 'normal', t: '顺是顺。可她那会儿，是不顺的。' }] }] }],
          src: [{ tag: '疑', t: '这一句的末三字，各本有“水下滩”“冰下难”“水下难”等写法。清人段玉裁主张“冰下难”，跟上句“花底滑”正好相对；《全唐诗》正文作“水下滩”。今天的课本多用“冰下难”。', from: '《全唐诗》；段玉裁与人书（据转引）；陈寅恪亦有考辨（据转引）' }] },
        { id: 'qing', q: '你穿的为什么是青衫？司马不是五品么？', about: [[87, 0, 7]], node: [
          { who: 'bai', expr: 'normal', t: '司马是五品的差事。衣裳是跟着另一样东西走的。' }, { who: 'me', t: '什么东西？' }, { who: 'bai', expr: 'normal', t: '散官。我的散官是将仕郎，从九品下。最末一等。' },
          { choose: [{ t: '那你亏了。', node: [{ who: 'bai', expr: 'smile', t: '俸禄不亏。衣裳亏。湿了倒不亏。' }] }, { t: '什么时候能换？', node: [{ who: 'bai', expr: 'normal', t: '再熬几年，熬到五品，换红的。' }, { who: 'narr', t: '后来他真换了。换的那天写诗说，青衫脱得比元稹晚三天。' }] }] }],
          src: [{ tag: '史', t: '唐代官服颜色看散官的品级，不看职事官。州司马是五品，白居易当时的散官是将仕郎，从九品下，八品九品穿青。他后来加了朝散大夫，从五品下，才脱青著绯，有诗说“青衫脱早差三日，白发生迟校九年”。', from: '白居易《酬元郎中同制加朝散大夫书怀见赠》，《全唐诗》；散官与服色之说据陈寅恪等（据转引）' }] },
      ],
    },
  },
  codex: {
    x_pp_xu: { title: '序里自己说的', type: '史', text: '诗前有一篇小序。大意说：元和十年，我降职到九江郡做司马。第二年秋天，在湓浦口送客，听见船里有人夜弹琵琶，铮铮然有京都声。问她，本是长安倡女，向穆、曹二善才学过琵琶，年长色衰，嫁给商人为妻。我摆酒请她弹了几曲，她说起少小时的欢乐，如今漂沦憔悴，在江湖间转徙。我出官二年，恬然自安，感斯人言，是夕始觉有迁谪意，因此写了这首长诗送她，凡六百一十六言，命曰《琵琶行》。', src: '白居易《琵琶引并序》。这里用今天通行的文字转述' },
    x_pp_612: { title: '六百一十二，还是六百一十六', type: '疑', text: '序里报的字数，宋以来不少本子作“六百一十二言”。可是把诗从头数到尾，八十八句，每句七字，是六百一十六。多数人认为“二”是“六”抄错了，今天的课本都改作“六百一十六言”。多出来的四个字算利息，是编的。', src: '各本《白氏长庆集》异文，据今人注本转引；字数为本作据《全唐诗》文本实数' },
    x_pp_jiangzhou: { title: '江州司马管什么', type: '史', text: '元和十年（815），宰相武元衡在长安街上被刺杀。白居易头一个上书请求捉拿凶手。有人说他是东宫的官，抢在谏官前头说话，越了规矩，又翻出别的罪名，把他贬到江州做司马。司马名义上是刺史的副手，到了中唐，多半是安置贬官的闲职。他自己写过一篇《江州司马厅记》，说这个差事最适合喜欢山水诗酒的人，拿俸禄，不用管事。', src: '《旧唐书·白居易传》；白居易《江州司马厅记》。据转引' },
    x_pp_chuan: { title: '谁上了谁的船', type: '疑', text: '陈寅恪逐句读这首诗，认为“移船相近邀相见”移的是送客的那条船，请的是她，“添酒回灯重开宴”也在客船上，所以是她过来，不是他过去。洪迈的疑心，先就把地方弄错了。这里的板子、三千斤茶，是编的。', src: '陈寅恪《元白诗笺证稿》第二章，据转引，未核原书' },
    x_pp_hongmai: { title: '洪迈不放心', type: '疑', text: '南宋洪迈读到这首诗，替他捏一把汗：乐天夜里登上人家的船，那妇人独自在家，两个人喝酒听琴，到半夜才走，难道不怕那个做生意的丈夫将来说话？他又猜，乐天的本意，恐怕是借这件事抒写自己的天涯沦落。同一个洪迈，还注意到白居易早一年在鹦鹉洲写过《夜闻歌者》，也是夜里，也是邻船，也是一个哭的女子。', src: '洪迈《容斋三笔》卷六、《容斋五笔》卷七，据转引，未核原书' },
    x_pp_yewen: { title: '早一年，鹦鹉洲', type: '史', text: '贬去江州的路上，白居易在鹦鹉洲过夜，听见邻船有人唱歌，唱完了哭。他找过去，看见一个十七八岁的女子靠着桅杆。“借问谁家妇，歌泣何凄切。一问一沾襟，低眉终不说。”那一回，她什么也没有告诉他。一年以后在浔阳江头，有人开口说了。', src: '白居易《夜闻歌者》，见《全唐诗》' },
    x_pp_jiaofang: { title: '教坊第一部', type: '史', text: '教坊是宫廷管乐舞的机构，长安、洛阳都有。“第一部”大约是说本领最好的一班。她说自己“名属教坊第一部”，有人据此认为她是官家籍的乐妓，也有人认为只是挂名，有演出才召去。序里只说“长安倡女”，倡在这里指歌舞艺人。虾蟆陵在长安城东南，曲江边上，据说本来是董仲舒的墓，过的人要下马，叫“下马陵”，念着念着就念歪了。', src: '崔令钦《教坊记》；李肇《唐国史补》。均据转引' },
    x_pp_shancai: { title: '善才', type: '史', text: '善才不是一个人的名字，是对琵琶高手的称呼。《乐府杂录》说，贞元年间有曹保，他的儿子善才、孙子曹纲，都弹得一手好琵琶。白居易听曹纲弹过，也写过诗。李绅有一首《悲善才》，写曲江宴上听曹善才弹琴，多年以后听见他的弟子弹旧曲，人已经不在了。这里的老师傅没有名字，是编的。', src: '李绅《悲善才》，见《全唐诗》；段安节《乐府杂录》，据转引' },
    x_pp_chantou: { title: '缠头', type: '史', text: '歌舞艺人演完，客人送锦帛，叫缠头，据说原来是真的缠在头上的。红绡是薄薄的红绸。唐代绢帛可以当钱用，送绢就是送钱。“十七匹”和每匹上别着的名字，是编的。', src: '白居易《琵琶引》；杜甫《即事》“笑时花近眼，舞罢锦缠头”，见《全唐诗》' },
    x_pp_qujiang: { title: '曲江宴', type: '史', text: '新科进士放榜以后，要在曲江边上摆宴，请教坊的乐工，长安城里的人都去看热闹，有的人家趁这个机会挑女婿。白居易在贞元十六年（800）春天及第，二十九岁。那年宴上有没有他，有没有她，没有人记过。把两个人放在同一场宴席上，是这一篇编的。算一算年纪，倒对得上：她在诗里没有报过岁数。', src: '李肇《唐国史补》、王定保《唐摭言》记曲江宴事，据转引；及第年份见《旧唐书》本传及诸家年谱' },
    x_pp_shiqi: { title: '十七个人里头最小的', type: '史', text: '据说白居易中进士以后，在慈恩寺塔下题了名，写了两句诗：“慈恩塔下题名处，十七人中最少年。”那一年他二十九岁。唐朝人说“五十少进士”，五十岁考上进士都算年轻。柳树、七文钱和补过的袖口，是编的。', src: '王定保《唐摭言》，据转引' },
    x_pp_aruan: { title: '阿软是谁', type: '史', text: '元稹到了通州，在一间破旧客舍的柱子上看见两句诗，辗转一问，是白居易十五年前刚及第时，写给长安一个叫阿软的歌妓的：“渌水红莲一朵开，千花百草无颜色。”白居易听说以后又写了一首，说从前教红袖佳人唱的，如今让青衫司马发愁。所以他及第那年给歌妓写过诗，是真的。隔壁住着谁，是编的。', src: '白居易《微之到通州日，授馆未安……》一诗的长题与正文，见《全唐诗》' },
    x_pp_qingshan: { title: '青衫', type: '史', text: '唐代官员穿什么颜色，看的是散官，不是差事。大致三品以上穿紫，五品以上穿红，六七品穿绿，八九品穿青。江州司马是五品的差事，可他的散官只是将仕郎，从九品下，所以坐在五品的位子上，穿的是青衫。他在江州写诗，也说“青衫不改去年身”。', src: '白居易《浔阳春三首》，见《全唐诗》；散官与服色之说据陈寅恪等，据转引' },
    x_pp_fuliang: { title: '浮梁买茶去', type: '史', text: '浮梁在今天的江西景德镇一带，唐代是最大的茶叶集散地之一。《元和郡县图志》说，那里每年出茶七百万驮，收税十五万余贯。茶商一走，两三个月是常事。诗里说他“重利轻别离”，这是伤心的人说的话。他本人不在场，没有替自己说过一句。', src: '李吉甫《元和郡县图志》，据转引' },
    x_pp_chabu: { title: '茶船上的账', type: '演', text: '三千斤茶、账本边上的小字、她自己看账，都是编的。唐代商人家的妇人管账、看货、守船，不是稀奇事。诗里说她“去来江口守空船”。船是不是空的，要看你问谁。', src: '本作虚构' },
    x_pp_lvyao: { title: '绿腰', type: '史', text: '“初为《霓裳》后《六幺》”，六幺也写作绿腰、录要，是唐代最流行的曲子之一，有歌有舞，越到后面越快。元稹写过一个管儿弹“六幺”，说“六幺散序多笼撚”。她一个人的时候弹得很高兴，是编的。', src: '白居易《琵琶引》；元稹《琵琶歌》，见《全唐诗》' },
    x_pp_bo: { title: '怎么抱，用什么弹', type: '史', text: '唐代的琵琶多半横抱在怀里，右手拿一只木拨子去拨，“曲终收拨当心画”说的就是它。也有人不用拨，直接用手指，叫“搊琵琶”，贞观年间就有。今天舞台上竖着抱、戴假指甲弹，是后来的样子。诗里“轻拢慢撚抹复挑”，是左右手的指法。', src: '《旧唐书·音乐志》、段安节《乐府杂录》，据转引；日本正仓院藏唐代紫檀琵琶与拨' },
    x_pp_mingzi: { title: '她叫什么', type: '演', text: '诗里没有写，序里也没有写。这里她告诉了你，两个字。你答应过不写。', src: '本作虚构' },
  },
  poems: { x_pipa: POEM() },
  cards: {
    x_qiantiao: { name: '欠条', cat: 'ren', mood: 'qi', ch: 'x', side: 'pipa', desc: '三个字，垫在松了的琴轴底下。正好。' },
    x_sixian: { name: '四弦', cat: 'ren', mood: 'qing', ch: 'x', side: 'pipa', desc: '一下，然后满江都没有声音。最好听的是后面那一段。' },
  },
};
function POEM() {
  const zh = '浔阳江头夜送客 枫叶荻花秋瑟瑟 主人下马客在船 举酒欲饮无管弦 醉不成欢惨将别 别时茫茫江浸月 忽闻水上琵琶声 主人忘归客不发 寻声暗问弹者谁 琵琶声停欲语迟 移船相近邀相见 添酒回灯重开宴 千呼万唤始出来 犹抱琵琶半遮面 转轴拨弦三两声 未成曲调先有情 弦弦掩抑声声思 似诉平生不得志 低眉信手续续弹 说尽心中无限事 轻拢慢撚抹复挑 初为霓裳后六幺 大弦嘈嘈如急雨 小弦切切如私语 嘈嘈切切错杂弹 大珠小珠落玉盘 间关莺语花底滑 幽咽泉流冰下难 冰泉冷涩弦凝绝 凝绝不通声暂歇 别有幽愁暗恨生 此时无声胜有声 银瓶乍破水浆迸 铁骑突出刀枪鸣 曲终收拨当心画 四弦一声如裂帛 东船西舫悄无言 唯见江心秋月白 沉吟放拨插弦中 整顿衣裳起敛容 自言本是京城女 家在虾蟆陵下住 十三学得琵琶成 名属教坊第一部 曲罢曾教善才服 妆成每被秋娘妒 五陵年少争缠头 一曲红绡不知数 钿头银篦击节碎 血色罗裙翻酒污 今年欢笑复明年 秋月春风等闲度 弟走从军阿姨死 暮去朝来颜色故 门前冷落鞍马稀 老大嫁作商人妇 商人重利轻别离 前月浮梁买茶去 去来江口守空船 绕船月明江水寒 夜深忽梦少年事 梦啼妆泪红阑干 我闻琵琶已叹息 又闻此语重唧唧 同是天涯沦落人 相逢何必曾相识 我从去年辞帝京 谪居卧病浔阳城 浔阳地僻无音乐 终岁不闻丝竹声 住近湓江地低湿 黄芦苦竹绕宅生 其间旦暮闻何物 杜鹃啼血猿哀鸣 春江花朝秋月夜 往往取酒还独倾 岂无山歌与村笛 呕哑嘲哳难为听 今夜闻君琵琶语 如听仙乐耳暂明 莫辞更坐弹一曲 为君翻作琵琶行 感我此言良久立 却坐促弦弦转急 凄凄不似向前声 满座重闻皆掩泣 座中泣下谁最多 江州司马青衫湿'.split(' ');
  const en = `Night, by the river at Xunyang, I see a friend off;|maple leaves and reed-flowers rustle in autumn.|I dismount; my guest is already aboard.|We raise our cups. There is no music.|Drunk without joy, we are about to part;|the river, vast and dim, is steeped in moon.|Suddenly, over the water, a pipa.|I forget to go home; my guest does not cast off.|We follow the sound and ask softly who is playing.|The pipa stops. An answer is slow to come.|We move our boat closer and invite her over,|add wine, turn up the lamps, begin the feast again.|A thousand calls before she comes,|still holding the pipa, half hiding her face.|She turns the pegs and tries two or three notes;|before there is a tune there is feeling.|Every string held back, every sound a thought,|as if telling of a life that went astray.|Eyes lowered, she lets her hand play on and on,|and says all there is no end to in the heart.|Lightly pressed, slowly rolled, plucked and plucked again:|first Rainbow Skirts, and after it Green Waist.|The thick strings pour like sudden rain;|the thin strings murmur like a secret.|Pouring and murmuring, tangled together,|large pearls and small pearls fall on a plate of jade.|An oriole’s talk slides away beneath the flowers;|a choked spring struggles under ice.|The spring turns cold, the strings freeze and stop;|frozen, nothing passes, and for a while the sound rests.|Another sorrow, hidden, rises there;|now no sound is better than sound.|A silver ewer cracks and the water bursts out;|armoured horses charge, blades ring.|The piece ends: one stroke across the heart of the strings,|four strings, one sound, like silk torn.|East boat, west boat, not a word;|only the autumn moon, white, in mid-river.|In thought, she slips the plectrum into the strings,|straightens her dress and stands, composed.|She says: I was a girl of the capital;|my home was below Toad Hill.|At thirteen I had learned the pipa;|my name was in the first troupe of the Music School.|When I finished a piece the masters gave way;|when I was dressed the famous beauties envied me.|Rich young men fought to give me silk;|one tune, more red gauze than could be counted.|Inlaid combs were broken beating time;|skirts red as blood were stained with wine.|This year’s laughter, then next year’s;|autumn moons and spring winds went by unnoticed.|My brother left for the army; my aunt died;|evenings went, mornings came, my looks grew old.|Few horses now stood at my door,|and, no longer young, I married a merchant.|Merchants care for profit and part easily;|last month he went to Fuliang to buy tea.|Since then I have kept an empty boat at the river mouth,|round it bright moonlight, cold water.|Deep in the night I dreamed of being young|and wept in the dream, my rouge in streams.|I had sighed already at the pipa;|hearing this, I sighed again.|We are both strays at the edge of the sky;|meeting so, must we have met before?|Last year I left the emperor’s city;|banished, I lie ill in Xunyang.|Xunyang is remote and has no music;|all year I hear no strings or pipes.|I live near the Pen, low and damp;|yellow reeds, bitter bamboo grow round the house.|What is there to hear, morning and night?|The cuckoo crying blood, the gibbons’ grief.|Flowered mornings by the spring river, moonlit autumn nights,|I often fetch wine and drink it alone.|Are there no hill songs, no village flutes?|They squeal and squawk; they are hard to listen to.|Tonight I heard your pipa speak;|like fairy music, for a while it cleared my ears.|Do not refuse: sit down and play once more,|and I will write for you a Song of the Pipa.|Moved by my words, she stood a long while,|then sat, tightened the strings, and played fast.|Sad, sad, and not as it was before;|all who heard it again covered their faces and wept.|And who of them all shed the most tears?|The Marshal of Jiangzhou: his blue gown was wet.`.split('|');
  return { title: '琵琶行', author: '白居易', year: '元和十一年（816）', en_title: 'Song of the Pipa', side: 'pipa', lines: zh, en, fact: '《全唐诗》题作《琵琶引》。八十八句，六百一十六字。序里的数目，有的本子写错了。', lie: '“相逢何必曾相识”。其实见过。他后来也没有改。' };
}
