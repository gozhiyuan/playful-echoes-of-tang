// 问诗：@ask <诗id> 打开。每首三问，玩家可以挑着问，问几个都行。
//
// 格式
//   诗id: { poet: 人物id, face: 大像id, open: 诗人开场白, close: 问完（或不问了）时的一句, asks: [ 问 × 3 ] }
//   问 = { id, q: 玩家问的那句, about: 说的是哪几个字（界面上把原诗里这几个字点亮，数组，[行, 起, 止) 从 0 数）, node: [步…], src: [依据…] }
//   步，按次序走，三种：
//     { who:'libai'|'me'|'narr', expr?, t:'一句' , if?:'条件表达式' }   一句话。诗人的答话都是本作虚构，界面统一标“演”
//     { choose: [ { t:'选项', set?:'flag名=值', node:[步…] } … ] }       玩家回应，2–3 选 1，走完分支接着往下
//   依据 = { tag:'史'|'疑', t:'一两句', from:'出处' }   问完以后放在旁边，点开看，不逼人读
//   每问走完记 flag.ask_<诗id>_<问id>=true；选过的分支写在 set 里，信和卷末可以用。
// 写法：诗人不讲课。每一问都让玩家先说，诗人的话是接着玩家说的。
export default {
  c6_baidi: {
    poet: 'libai', face: 'libai_old',
    open: '问吧。趁我还没觉得它好。明天我就要觉得它好了。',
    close: '行了，再问就要改了。它现在这样，正好走得动。',
    asks: [
      {
        id: 'huan', q: '为什么是“一日还”？你不是去江陵吗，该写“到”。', about: [[1, 6, 7]],
        node: [
          { who: 'libai', expr: 'normal', t: '你倒会挑。那你说，“还”是往哪儿还？' },
          { who: 'me', t: '你是蜀人。从白帝往江陵走，是离家越来越远。' },
          { who: 'libai', expr: 'smile', t: '是啊。我往外走，写的是回去。你觉得我写错了？' },
          { choose: [
            { t: '你上水的时候，就是从江陵那边来的。', set: 'ask_huan=road', node: [
              { who: 'libai', expr: 'normal', t: '对，这是老实话。从那边来，回那边去。' },
              { who: 'libai', expr: 'serious', t: '可是押着走的那一趟，不算路。没有它，才算回来了。' },
              { who: 'narr', t: '他拿树枝把沙上的“还”描了一遍。描得很慢。' } ] },
            { t: '因为你又是你了。', set: 'ask_huan=self', node: [
              { who: 'narr', t: '他看了我一眼，没有马上接话。' },
              { who: 'libai', expr: 'normal', t: '昨天码头上点名，喊的是“流人李白”。' },
              { who: 'libai', expr: 'smile', t: '今天老丈喊我“那个白毛的”。你听听，多好。' } ] },
            { t: '“到”也行吧？一样是一日。', set: 'ask_huan=dao', node: [
              { who: 'libai', expr: 'laugh', t: '你念念！千里江陵一日到。像送公文的！' },
              { who: 'libai', expr: 'normal', t: '到，是脚的事。还，是从前有过，丢了，又摸着了。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '头一回出门的人，写不出这个字。我二十五岁就没写出来。' } ],
        src: [
          { tag: '疑', t: '这首诗作于哪年有争议：通行的说法是乾元二年（759）遇赦东归；也有人认为是早年出蜀时所作。主张前一说的，常拿这个“还”字作证据。', from: '今人注本与系年诸说' },
          { tag: '史', t: '李白流放夜郎，是从长江中游溯江入峡的。所以向江陵去，确实是原路返回。', from: '李白《流夜郎赠辛判官》《上三峡》等' } ],
      },
      {
        id: 'qing', q: '船真的轻吗？', about: [[3, 0, 2], [3, 5, 6]],
        node: [
          { who: 'libai', expr: 'laugh', t: '轻？三个人，半舱水，一筐补船的石灰，还有一只猫！' },
          { who: 'me', t: '那你还写“轻舟”。' },
          { who: 'libai', expr: 'normal', t: '你看它摆在哪儿。头一句不轻，第二句不轻，第三句也没说。' },
          { who: 'libai', expr: 'normal', t: '山都过完了，才轮到它。你说为什么？' },
          { choose: [
            { t: '在船上的时候，不知道它轻。', set: 'ask_qing=after', node: [
              { who: 'libai', expr: 'normal', t: '嗯。在里头，光顾着抓船帮了。' },
              { who: 'libai', expr: 'smile', t: '过来了，回头一看：哟，刚才那么轻。人都是后来才知道的。' } ] },
            { t: '赦书、牢房、流放，你一个字没提。你扔下去了。', set: 'ask_qing=drop', node: [
              { who: 'libai', expr: 'serious', t: '没扔。扔了它会漂上来。' },
              { who: 'narr', t: '他拍了拍怀里那张纸。它还在。' },
              { who: 'libai', expr: 'normal', t: '我搁在“万重”底下了。愿意看的人，自己去掀。' } ] },
            { t: '前头是“轻”，后头是“重”。你故意的。', set: 'ask_qing=zhong', node: [
              { who: 'libai', expr: 'surprise', t: '……那个字念“虫”。一重一重的重。' },
              { who: 'narr', t: '他低头又看了一遍，嘴角动了动。' },
              { who: 'libai', expr: 'laugh', t: '算我故意的！你去跟人说，就说我亲口认的！' } ] } ] },
          { who: 'libai', expr: 'normal', t: '重的时候别写轻。写了，人家一听就知道你在使劲。' } ],
        src: [
          { tag: '疑', t: '“万重山”的“重”读 chóng，是一层一层的意思。把它同“轻”对着看，是读者的联想，不能当作诗人的本意。', from: '本作按语' },
          { tag: '史', t: '春天江水未涨，船走不了一日千里。《水经注》说的“朝发白帝，暮到江陵”，指的是夏季大水、王命急宣的时候。', from: '郦道元《水经注·江水》' } ],
      },
      {
        id: 'yuan', q: '猿声明明是苦的。你怎么写得那么高兴？', about: [[2, 2, 7]],
        node: [
          { who: 'libai', expr: 'normal', t: '我写高兴了吗？你再念念。我只说它们没停。' },
          { who: 'me', t: '……啼不住。' },
          { who: 'libai', expr: 'normal', t: '没停。是船走了。' },
          { choose: [
            { t: '所以它们现在还在叫。', set: 'ask_yuan=still', node: [
              { who: 'libai', expr: 'normal', t: '还在叫。我们坐在这儿烤火，它们还在那儿叫。' },
              { who: 'libai', expr: 'sad', t: '难过的事，没有一件是我想通了才过去的。都是船快。' } ] },
            { t: '那条上水的船，还在听。', set: 'ask_yuan=other', node: [
              { who: 'narr', t: '他拨火的手停住了。' },
              { who: 'libai', expr: 'sad', t: '……你偏要提这个。' },
              { who: 'libai', expr: 'normal', t: '同一群猴子，同一声。我听着是送行，他听着是催命。' },
              { who: 'libai', expr: 'serious', t: '写“两岸”。一岸给我，一岸给他。旁人不必知道。' } ] },
            { t: '上水的时候，你也听着它们过来的。', set: 'ask_yuan=up', node: [
              { who: 'libai', expr: 'normal', t: '听了三天。古话说，三声就掉眼泪。三天，那是多少声。' },
              { who: 'libai', expr: 'smile', t: '后来不掉了。不是不苦，是掉完了。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '四句里头，就这一句有声音。你把它拿掉试试，船就不动了。' } ],
        src: [
          { tag: '史', t: '三峡渔歌：“巴东三峡巫峡长，猿鸣三声泪沾裳。”在李白以前，峡中的猿声一直是悲的。', from: '郦道元《水经注·江水》' },
          { tag: '疑', t: '“啼不住”，有的本子作“啼不尽”。一字之差：“尽”是它们叫不完，“住”是谁也叫不停。', from: '李白集诸本异文，具体版本待核' } ],
      },
    ],
  },
};
