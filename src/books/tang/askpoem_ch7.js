// 第七章问诗：《宿五松山下荀媪家》。格式见 askpoem.js。
export default {
  c7_xun: {
    poet: 'libai', face: 'libai_old',
    open: '这首没什么好问的。一个老太太，一碗饭。……你问。',
    close: '好了。再问，饭要凉了。',
    asks: [
      { id: 'gui', q: '“跪进雕胡饭”。她为什么要跪？', about: [[4, 0, 2]],
        node: [
          { who: 'libai', expr: 'normal', t: '席地坐着，给客人端饭，都是这么个姿势。算不得大礼。' },
          { who: 'me', t: '那你写它做什么？' },
          { who: 'libai', expr: 'serious', t: '因为我看见了。我以前吃过那么多饭，没看见过端饭的人。' },
          { choose: [
            { t: '那时候端饭的是谁？', set: 'ask_xun=who', node: [{ who: 'libai', expr: 'sad', t: '不晓得。这就是我脸红的地方。' }] },
            { t: '你后来写的人，都是这样看见的？', set: 'ask_xun=see', node: [{ who: 'libai', expr: 'smile', t: '后来老了，走得慢。走得慢，就看见得多。' }] } ] },
        ],
        src: [{ tag: '史', t: '唐人仍多席地而坐，奉食时跪坐递上，是平常礼节。诗里着意写出“跪”字，与下文的惭愧相接。', from: '据唐代起居风俗；诗意为通行理解' }] },
      { id: 'yue', q: '“月光明素盘”。这句写的是月，还是盘？', about: [[5, 0, 5]],
        node: [
          { who: 'libai', expr: 'normal', t: '你先说。' },
          { choose: [
            { t: '是盘。家里什么都没有，就这只盘子亮。', set: 'ask_yue=pan', node: [{ who: 'libai', expr: 'smile', t: '是。她把最好的一只拿出来了。' }, { who: 'libai', expr: 'normal', t: '洗得那么干净，月亮才肯落在上头。' }] },
            { t: '是月。你走到哪儿都忘不了它。', set: 'ask_yue=yue', node: [{ who: 'libai', expr: 'laugh', t: '冤枉！那天我真没想它。是它自己凑过来看饭的。' }] },
            { t: '是她。她不好写，你就写了盘子。', set: 'ask_yue=ta', node: [{ who: 'narr', t: '他没有说话，拿手指在碟子边上转了半圈。' }, { who: 'libai', expr: 'serious', t: '……你别往外说。' }] } ] },
        ],
        src: [{ tag: '史', t: '“素盘”是没有花纹的盘子。雕胡米色黑，与白盘、月光正好相对。', from: '李白《宿五松山下荀媪家》；菰米性状据今人植物学' }] },
      { id: 'piao', q: '“令人惭漂母”。人家给你饭吃，你惭愧什么？', about: [[6, 2, 5], [7, 0, 5]],
        node: [
          { who: 'libai', expr: 'normal', t: '韩信落魄的时候，有个漂洗东西的老太太分饭给他。他后来当了王，还了一千金。' },
          { who: 'libai', expr: 'sad', t: '我六十了。拿什么还？' },
          { choose: [
            { t: '你还了四十个字。', set: 'ask_piao=zi', node: [{ who: 'libai', expr: 'normal', t: '她不识字。' }, { who: 'me', t: '后来识字的人，都知道她姓荀。' }, { who: 'libai', expr: 'smile', t: '……这个可以。一千金，花完就没了。' }] },
            { t: '她没想让你还。', set: 'ask_piao=bu', node: [{ who: 'libai', expr: 'serious', t: '就是没想，才还不清。' }] } ] },
        ],
        src: [{ tag: '史', t: '韩信少时贫困，有漂母给他饭吃，一连数十日。韩信封楚王后，找到她，赐千金。', from: '《史记·淮阴侯列传》' }, { tag: '疑', t: '这首诗的作年没有定论，多认为在李白晚年来往宣城、铜陵一带时。', from: '据今人李白集校注' }] },
    ],
  },
};
