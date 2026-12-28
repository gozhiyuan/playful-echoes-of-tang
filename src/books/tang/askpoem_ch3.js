// 问诗：《鹿柴》。格式见 askpoem.js
export default {
  c3_luzhai: {
    poet: 'wangwei', face: 'wangwei',
    open: '贾君请问。答不答得上来，不一定。',
    close: '……光走了。明天还有。',
    asks: [
      {
        id: 'xiang', q: '不见人，又听见人说话。那这山到底空不空？', about: [[0, 0, 2], [1, 1, 5]],
        node: [
          { who: 'wangwei', expr: 'normal', t: '贾君方才坐着，几时觉得它空的？' },
          { choose: [
            { t: '一个人都没有、什么声音都没有的时候。', set: 'ask_xiang=none', node: [
              { who: 'wangwei', expr: 'normal', t: '那时候贾君在听自己的肚子。' },
              { who: 'me', t: '……是。那时候最吵。' } ] },
            { t: '听见裴迪在山那边喊的时候。', set: 'ask_xiang=far', node: [
              { who: 'wangwei', expr: 'smile', t: '嗯。他一喊，才知道山有多大。' },
              { who: 'narr', t: '山那边正好又传来半句，听不出喊的是什么。' } ] },
            { t: '我没觉得空。到处都是东西。', set: 'ask_xiang=full', node: [
              { who: 'wangwei', expr: 'normal', t: '是。松子，虫，水，都在。' },
              { who: 'wangwei', expr: 'normal', t: '空出来的不是山。' } ] } ] },
          { who: 'wangwei', expr: 'normal', t: '只写“不见人”，是一张白纸。添一声人语，纸才有了前后。' } ],
        src: [
          { tag: '疑', t: '用声音写安静，古人早就会。南朝王籍有“蝉噪林逾静，鸟鸣山更幽”。王维写这一句时有没有想到它，没有记载。', from: '王籍《入若耶溪》；本作按语' },
          { tag: '疑', t: '有人从这个“空”字里读出佛理，也有人说不必。王维信佛是实，这首诗是不是在讲佛，他自己没有说过。', from: '历代注家诸说' } ],
      },
      {
        id: 'fu', q: '“复照”，为什么是“又”？前一回是什么时候？', about: [[3, 0, 2]],
        node: [
          { who: 'wangwei', expr: 'normal', t: '早上。早上照过一回，照的是树顶。' },
          { who: 'me', t: '那是另一回事。青苔它没照着。' },
          { choose: [
            { t: '你是说，昨天的傍晚也照过。', set: 'ask_fu=yesterday', node: [
              { who: 'wangwei', expr: 'normal', t: '昨天，前天。前天有云，少了一会儿。' },
              { who: 'narr', t: '他说得像在报自家孩子几时回来。' },
              { who: 'wangwei', expr: 'smile', t: '一个“又”字，贾君就知道我坐了多久。' } ] },
            { t: '也许没有前一回。你就是盼着它有。', set: 'ask_fu=wish', node: [
              { who: 'narr', t: '他看着那块苔，看了一会儿。' },
              { who: 'wangwei', expr: 'normal', t: '……头一回来的客人，是说不出“又”的。' } ] },
            { t: '背书的时候，我一直当它是凑字数的。', set: 'ask_fu=fill', node: [
              { who: 'wangwei', expr: 'laugh', t: '二十个字，凑一个？' },
              { who: 'wangwei', expr: 'normal', t: '去掉它念念看。景入深林，照青苔上。这光就成了过路的。' } ] } ] },
          { who: 'wangwei', expr: 'normal', t: '走了，还肯回来看一眼的，不多。' } ],
        src: [
          { tag: '史', t: '“返景”是傍晚折回来的日光。“景”是日光的意思，也通“影”，两种读法都有人主张。', from: '历代注本' },
          { tag: '疑', t: '“复”解作“又一次”，还是解作“反过来”，注家说法不一。本作取前一种。', from: '本作按语' } ],
      },
      {
        id: 'tai', q: '山，人，树林，写到最后，怎么就剩一块青苔？', about: [[3, 2, 5]],
        node: [
          { who: 'wangwei', expr: 'normal', t: '贾君方才最后看的是什么？' },
          { who: 'me', t: '……青苔。' },
          { who: 'wangwei', expr: 'smile', t: '那就是了。我没有挑它。' },
          { choose: [
            { t: '可它太小了。没有人会特意去写它。', set: 'ask_tai=small', node: [
              { who: 'wangwei', expr: 'normal', t: '光那么远来一趟，也没有嫌它小。' } ] },
            { t: '因为没有人走，才长得出青苔。', set: 'ask_tai=nobody', node: [
              { who: 'wangwei', expr: 'surprise', t: '……' },
              { who: 'wangwei', expr: 'normal', t: '头一句说没有人。最后一句，贾君替我又说了一遍。' } ] },
            { t: '我是修旧画的，见了青苔就想刮掉。', set: 'ask_tai=scrape', node: [
              { who: 'wangwei', expr: 'laugh', t: '那请贾君手下留情。' },
              { who: 'wangwei', expr: 'normal', t: '它长一寸，比我写一卷还久。' } ] } ] },
          { who: 'wangwei', expr: 'normal', t: '写到它，天就黑了。所以没有第五句。' } ],
        src: [
          { tag: '史', t: '《辋川集》里，王维与裴迪同题各写一首五言绝句，共四十首。裴迪的《鹿柴》末两句写的是：“不知深林事，但有麏麚迹。”', from: '《王右丞集·辋川集》' },
          { tag: '史', t: '苏轼看过王维画的《蓝田烟雨图》，说他“诗中有画，画中有诗”。', from: '苏轼《书摩诘〈蓝田烟雨图〉》' } ],
      },
    ],
  },
};
