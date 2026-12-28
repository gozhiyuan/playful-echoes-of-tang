// 第五章问诗：春望。格式见 askpoem.js
export default {
  c5_chunwang: {
    poet: 'dufu', face: 'dufu_old',
    open: '贾兄尽管问。问倒了，我好改。',
    close: '多谢。写的时候就我一个人，现在是两个人看过了。',
    asks: [
      {
        id: 'zai', q: '“国破山河在”，这个“在”，是高兴还是难过？', about: [[0, 0, 5]],
        node: [
          { who: 'dufu', expr: 'normal', t: '早上我数山，一座一座，都在。你说我该高兴，还是该难过？' },
          { choose: [
            { t: '高兴。总还剩下点什么。', set: 'ask_zai=glad', node: [
              { who: 'dufu', expr: 'smile', t: '我数到第三座，也是这么想的。' },
              { who: 'dufu', expr: 'sad', t: '数到第五座，就想，怎么就只剩它们了。' } ] },
            { t: '难过。它们一点也不着急。', set: 'ask_zai=sad', node: [
              { who: 'narr', t: '他点点头，把“在”字又描了一笔，描得很轻。' },
              { who: 'dufu', expr: 'normal', t: '是。人没了，山还是那个样子。我有点气它。' } ] },
            { t: '都不是。你只是在点数。', set: 'ask_zai=count', node: [
              { who: 'dufu', expr: 'smile', t: '贾兄知道我。先把在的数清楚，才知道不在的是谁。' } ] } ] },
          { who: 'dufu', expr: 'normal', t: '一个字里头，两样都有。我掰不开，就那么放着了。' } ],
        src: [
          { tag: '史', t: '宋代司马光说，“山河在”，是说没有别的东西了；“草木深”，是说没有人了。', from: '司马光《温公续诗话》' } ],
      },
      {
        id: 'niao', q: '“恨别鸟惊心”，是鸟吓着了，还是你吓着了？', about: [[2, 0, 5], [3, 0, 5]],
        node: [
          { who: 'dufu', expr: 'normal', t: '这个，贾兄在草里趴过，该你来告诉我。' },
          { choose: [
            { t: '是鸟。我一动，它们就飞。', set: 'ask_niao=bird', node: [
              { who: 'dufu', expr: 'normal', t: '那它们也是逃难的。这城里，谁的胆子都小了。' } ] },
            { t: '是人。鸟只是叫了一声。', set: 'ask_niao=man', node: [
              { who: 'dufu', expr: 'sad', t: '是我。从前听见鸟叫，我还会学两声给孩子听。' },
              { who: 'narr', t: '他抿了抿嘴，像是要学，没有学。' } ] },
            { t: '分不清。我趴着的时候，心跳得比翅膀响。', set: 'ask_niao=both', node: [
              { who: 'dufu', expr: 'smile', t: '那就对了。我写的时候，也没想分清。' } ] } ] },
          { who: 'dufu', expr: 'normal', t: '花上是水。说它哭了，是我说的。它没说。' } ],
        src: [
          { tag: '疑', t: '这两句历来有两种读法：诗人感时恨别，见花落泪，闻鸟心惊；或者花也溅泪，鸟也惊心。两说都通，诗里没有交代主语。', from: '历代注本，如仇兆鳌《杜诗详注》' } ],
      },
      {
        id: 'zan', q: '前头是国，是城，是烽火。最后怎么就剩一根簪子？', about: [[6, 0, 5], [7, 0, 5]],
        node: [
          { who: 'dufu', expr: 'normal', t: '写到末了，纸只剩这么宽。我一低头，它又掉了。' },
          { choose: [
            { t: '小的东西，才拿得住。', set: 'ask_zan=small', node: [
              { who: 'dufu', expr: 'smile', t: '可它偏偏也拿不住。' },
              { who: 'narr', t: '他摸摸头顶，自己先笑了。笑完，风把头发又吹散了。' } ] },
            { t: '国家的事，落到一个人头上，就是这么重。', set: 'ask_zan=heavy', node: [
              { who: 'dufu', expr: 'normal', t: '不重。你掂掂，是铜的，轻得很。' },
              { who: 'dufu', expr: 'sad', t: '是头发轻了。' } ] },
            { t: '四十六岁，头发不该是这样。', set: 'ask_zan=age', node: [
              { who: 'dufu', expr: 'smile', t: '贾兄看看自己，再说该不该。' },
              { who: 'me', t: '……我不算。' } ] } ] },
          { who: 'dufu', expr: 'normal', t: '家书没有，仗没有完。这根簪子，是我唯一管得着的事。' } ],
        src: [
          { tag: '史', t: '唐代男子成年束发，用簪子固定发髻和冠帽。“浑欲”是简直就要的意思，“不胜”是承受不住。', from: '今人注本' },
          { tag: '疑', t: '“烽火连三月”有两解：战火接连三个月，或者一直连到三月。都有人主张。', from: '历代注本' } ],
      },
    ],
  },
};
