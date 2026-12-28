// 问诗：《将进酒》。格式见 askpoem.js。他刚唱完，还没有睡着
export default {
  c4_jiangjinjiu: {
    poet: 'libai', face: 'libai_mid',
    open: '问！趁我还坐得住。',
    close: '不问了？那就喝。……不喝了？那我睡了。',
    asks: [
      {
        id: 'jun', q: '“君不见”，这个“君”是谁？', about: [[0, 0, 3], [2, 0, 3]],
        node: [
          { who: 'libai', expr: 'laugh', t: '你啊。岑夫子啊。谁坐在这儿就是谁。' },
          { choose: [
            { t: '要是没坐在这儿呢？要是很久以后呢？', set: 'ask_jun=later', node: [
              { who: 'narr', t: '他本来在笑，笑到一半，慢慢停了。' },
              { who: 'libai', expr: 'normal', t: '那就请他看看河。河那时候总还在吧。' },
              { who: 'me', t: '……在。看不大见了。' } ] },
            { t: '你喊了两遍。怕我们没听见？', set: 'ask_jun=twice', node: [
              { who: 'libai', expr: 'normal', t: '头一遍喊你们看河。那么大，谁都看得见。' },
              { who: 'libai', expr: 'normal', t: '第二遍喊你们看镜子。这个，要喊两遍才有人肯看。' } ] } ] },
          { who: 'libai', expr: 'smile', t: '一条河走一辈子，也就是早上到晚上。我把它们挨着放的。' } ],
        src: [
          { tag: '史', t: '“君不见”是乐府里招呼听众的老开头，不限定说给谁。《将进酒》本来就是汉乐府的旧题。', from: '《乐府诗集》鼓吹曲辞·汉铙歌' },
          { tag: '疑', t: '敦煌抄本里这首诗题作《惜罇空》，字句和通行本有好几处不同。唐人听到的，未必就是今天碑上刻的样子。', from: '敦煌写本伯二五六七等' } ],
      },
      {
        id: 'cai', q: '“天生我材必有用”。你真信？', about: [[6, 0, 7]],
        node: [
          { who: 'narr', t: '他没有马上答。他拿筷子拨那只空盘子。' },
          { choose: [
            { t: '你唱这句的时候，声音最大。', set: 'ask_cai=loud', node: [
              { who: 'libai', expr: 'normal', t: '嗯。' },
              { who: 'libai', expr: 'sad', t: '晚上走山路，也是越黑，唱得越响。' } ] },
            { t: '我信。', set: 'ask_cai=yes', node: [
              { who: 'libai', expr: 'surprise', t: '你信？' },
              { who: 'libai', expr: 'smile', t: '那就有两个人了。两个人信，就不是吹牛，是约好了。' } ] },
            { t: '圣人不是没用上你吗。', set: 'ask_cai=no', node: [
              { who: 'libai', expr: 'laugh', t: '所以我说的是天！我什么时候说圣人了！' },
              { who: 'narr', t: '杜甫在那头咳了一声，把这句涂掉了。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '后头那句是给钱写的。钱走了会回来。……人不一定，所以我没写人。' } ],
        src: [
          { tag: '史', t: '天宝三载春，李白离开翰林院，玄宗赐金放还。离京以后，他与杜甫、高适同游梁宋，又往齐鲁。', from: '李阳冰《草堂集序》；《新唐书》本传' },
          { tag: '疑', t: '这首诗写在哪一年没有定论，有开元末、天宝三四载、天宝十一载诸说。本作放在天宝四载的嵩山，是取其中一说来演。', from: '詹锳、郁贤皓、安旗诸家系年' } ],
      },
      {
        id: 'chou', q: '一直在喊喝酒，为什么最后一个字是“愁”？', about: [[24, 0, 7]],
        node: [
          { who: 'libai', expr: 'normal', t: '……你倒是听到底了。' },
          { choose: [
            { t: '是谁的愁？你一个人的？', set: 'ask_chou=who', node: [
              { who: 'libai', expr: 'normal', t: '我一个人的，我一个人就喝掉了。用不着叫你们。' },
              { who: 'libai', expr: 'sad', t: '万古。前头那些人剩下的，也在这杯里。' } ] },
            { t: '前头那么热闹，原来都是绕路。', set: 'ask_chou=detour', node: [
              { who: 'libai', expr: 'laugh', t: '你走山路，不绕，上得去吗？' },
              { who: 'narr', t: '他笑着，把那只传了一晚上的杯子翻过来，扣在桌上。' } ] },
            { t: '酒真能把它喝没了？', set: 'ask_chou=can', node: [
              { who: 'libai', expr: 'normal', t: '不能。' },
              { who: 'libai', expr: 'smile', t: '所以是“同销”。喝不没，有人一块儿喝。' } ] } ] },
          { who: 'narr', t: '外头河在响。他听了一会儿，像在等它也停一停。' } ],
        src: [
          { tag: '疑', t: '有人说这首诗的骨头是“悲”，有人说是“狂”。从“君不见”到“万古愁”，一路是喊着往下走的，两边都说得通。', from: '历代评点；本作按语' } ],
      },
    ],
  },
};
