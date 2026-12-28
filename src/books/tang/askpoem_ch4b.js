export default {
  tm_tianmu: {
    poet: 'libai', face: 'libai_mid', open: '问快点。我包袱都背上了。', close: '剩下的路上想。路很长。',
    asks: [
      { id: 'xia', q: '梦写得那么好看，怎么一句话就醒了？', about: [[36, 0, 6], [37, 0, 6]],
        node: [
          { who: 'libai', expr: 'normal', t: '梦里那么多字，醒只要十二个。你觉得少了？' },
          { choose: [
            { t: '少了。我还没看够。', set: 'ask_xia=more', node: [{ who: 'libai', expr: 'smile', t: '那就对了。我也没看够。' }, { who: 'libai', expr: 'serious', t: '要是让你看够了，那叫送客，不叫醒。' }] },
            { t: '醒本来就是一下子的事。', set: 'ask_xia=once', node: [{ who: 'libai', expr: 'normal', t: '是。在长安也是。昨天还扶着我上马，今天说，回去吧。' }, { who: 'narr', t: '他把“失”字又看了一遍，好像才发现是自己写的。' }] }] }],
        src: [{ tag: '史', t: '天宝三载，李白离开长安，史称“赐金放还”。这首诗写在两三年后。', from: '《新唐书·李白传》' }, { tag: '疑', t: '不少注家认为梦境影射长安宫廷的经历，也有人认为就是写游仙，不必坐实。', from: '历代注家说' }] },
      { id: 'yao', q: '最后那句，你是写给谁的？', about: [[43, 0, 9], [44, 0, 7]],
        node: [
          { who: 'libai', expr: 'normal', t: '你猜。' },
          { choose: [
            { t: '写给长安那些人。', set: 'ask_yao=court', node: [{ who: 'libai', expr: 'laugh', t: '他们不看我的诗。他们看我的腰。' }] },
            { t: '写给老鲁，怕他递帖子。', set: 'ask_yao=lu', node: [{ who: 'libai', expr: 'laugh', t: '哈！他回去就把帖子烧了，烧之前还念给我听。' }] },
            { t: '写给你自己，怕忘了。', set: 'ask_yao=self', node: [{ who: 'narr', t: '他没有笑。' }, { who: 'libai', expr: 'serious', t: '要是有一天，又有人来请，请得很客气。你记得把这句念给我听。' }, { who: 'libai', expr: 'normal', t: '我多半不听。你还是念。' }] }] }],
        src: [{ tag: '史', t: '“折腰”用陶渊明“不能为五斗米折腰”的典故。', from: '《晋书·陶潜传》' }] },
      { id: 'lu', q: '白鹿是什么意思？孩子问你几月，你没答。', about: [[41, 0, 7]],
        node: [
          { who: 'libai', expr: 'normal', t: '神仙出门骑白鹿。我把它放在山上，等于说，我随时能走。' },
          { who: 'me', t: '也随时能回来？' },
          { choose: [
            { t: '你写的是走，没有写回。', set: 'ask_lu=go', node: [{ who: 'libai', expr: 'sad', t: '……你这个人，读诗专读没有写的地方。' }] },
            { t: '那就当鹿认得路。', set: 'ask_lu=way', node: [{ who: 'libai', expr: 'smile', t: '认得。认得。就是走得慢，一路要吃草。' }] }] }],
        src: [{ tag: '史', t: '《楚辞·哀时命》有“骑白鹿而容与”，仙人骑白鹿是古来的说法。', from: '《楚辞·哀时命》' }] },
    ],
  },
};
