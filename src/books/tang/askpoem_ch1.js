// 第一章问诗：望庐山瀑布。格式见 askpoem.js
export default {
  c1_lushan: {
    poet: 'libai', face: 'libai_young',
    open: '问！刚出锅的，还烫嘴。',
    close: '行了，你再问，我就要改了。它好不容易才肯这样待着。',
    asks: [
      { id: 'yi', q: '为什么是“疑是”？你都看见了，写“就是”不行吗？', about: [[3, 0, 2]],
        node: [
          { who: 'libai', expr: 'normal', t: '你刚才看见的，是水，还是星？' },
          { choose: [
            { t: '是水。', set: 'ask_yi1=water', node: [ { who: 'libai', expr: 'smile', t: '那你看见它停住没有？水会停么？' }, { who: 'me', t: '……有一下，像停了。' }, { who: 'libai', expr: 'laugh', t: '就要那一下！写“就是”，那一下就没了。' } ] },
            { t: '是星。', set: 'ask_yi1=star', node: [ { who: 'libai', expr: 'smile', t: '那你脸上湿的是什么？' }, { who: 'me', t: '水。' }, { who: 'libai', expr: 'laugh', t: '你看，你也说不准。说不准才好看。' } ] },
            { t: '我到现在也没分清。', set: 'ask_yi1=both', node: [ { who: 'libai', expr: 'surprise', t: '别分！' }, { who: 'libai', expr: 'normal', t: '一分清，就只剩一挂水了。我舍不得。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '我要是说“就是”，人家抬头看一眼，说你骗人。' },
          { who: 'libai', expr: 'smile', t: '我说“疑是”，他就得自己站那儿，看半天。' } ],
        src: [ { tag: '史', t: '前人评这首诗，常挑出“疑是”两个字来说：明知道不是，偏说得恍恍惚惚，人反而信了。', from: '今人注本与鉴赏诸说' }, { tag: '疑', t: '诗里写的是白天（“日照香炉”），银河却是夜里才有。夜里上石台写出末句，是本作的演绎。', from: '本作说明' } ] },
      { id: 'gua', q: '前头写“挂”，后头写“飞”。它到底动没动？', about: [[1, 4, 5], [2, 0, 1]],
        node: [
          { who: 'libai', expr: 'smile', t: '你从山下上来的时候，先看见的是什么？' },
          { who: 'me', t: '一条白的。不动。像块布晾在那儿。' },
          { who: 'libai', expr: 'normal', t: '那叫挂。后来你走近了呢？' },
          { choose: [
            { t: '走近了，差点让它砸着。', set: 'ask_gua=near', node: [ { who: 'libai', expr: 'laugh', t: '那叫飞！离得远，什么都是挂着的。' }, { who: 'narr', t: '他想了想，又笑了一下。' }, { who: 'libai', expr: 'normal', t: '人也是。远远看着，都挺安稳。' } ] },
            { t: '后来你把鞋踢进去了。', set: 'ask_gua=shoe', node: [ { who: 'libai', expr: 'surprise', t: '……这个不用写进注里。' }, { who: 'libai', expr: 'smile', t: '不过你说得对。光看着是挂的，搭进去一只鞋，才知道它急。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '四句，我走了三天。头两句在山下，后两句在水里。' } ],
        src: [ { tag: '史', t: '这首诗在旧本里有异文：第二句“遥看瀑布挂前川”，有的本子作“挂长川”。书里取通行本。', from: '李白集诸本异文' }, { tag: '疑', t: '诗里的瀑布是庐山哪一挂，说法不一，多数人指南麓秀峰一带的那几挂。枯水的时候，水很细。', from: '今人注本' } ] },
      { id: 'chi', q: '三千尺，有人量过，没有。你心里真没数？', about: [[2, 4, 7]],
        node: [
          { who: 'libai', expr: 'normal', t: '有数。退了三步，你不是数过么。' },
          { choose: [
            { t: '后来的人会考学生：这叫什么手法。', set: 'ask_chi=exam', node: [ { who: 'libai', expr: 'surprise', t: '考？考什么？' }, { who: 'me', t: '夸张。答对了给两分。' }, { who: 'libai', expr: 'sad', t: '我没夸张。我是真吓着了。' }, { who: 'libai', expr: 'normal', t: '……才两分？' } ] },
            { t: '你家的房子有多高？', set: 'ask_chi=home', node: [ { who: 'libai', expr: 'normal', t: '一丈多吧。怎么了？' }, { who: 'me', t: '你走了三千里才走到这儿。所以是三千尺。' }, { who: 'narr', t: '他张了张嘴，没有立刻接话。' }, { who: 'libai', expr: 'smile', t: '……你别到处说。' } ] } ] },
          { who: 'libai', expr: 'laugh', t: '下回我写个更长的。白头发，三千丈！' },
          { who: 'narr', t: '他摸了摸自己的黑头发，觉得这个想头很好笑。' } ],
        src: [ { tag: '史', t: '“白发三千丈，缘愁似个长”，是李白晚年《秋浦歌》里的句子，一般认为作于天宝末年，他五十多岁。', from: '李白《秋浦歌十七首》其十五' }, { tag: '史', t: '唐代一尺约合今天三十厘米。三千尺，差不多九百米。庐山没有这么高的瀑布。', from: '唐代度量衡通说' } ] },
    ],
  },
};
