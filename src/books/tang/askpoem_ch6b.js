// 第六章外篇问诗：《赠卫八处士》《梦李白二首·其二》。杜甫答。格式见 askpoem.js。
export default {
  w8_weiba: {
    poet: 'dufu', face: 'dufu_old', open: '这首写得太快了，走着路就写完了。你问，我也想听听。', close: '走吧。再说下去，我要掉头回去了。',
    asks: [
      { id: 'shen', q: '“动如参与商”。为什么要拿星星比？', about: [[1, 1, 4]],
        node: [
          { who: 'dufu', expr: 'normal', t: '参星上来，商星就下去。它们不是不想见，是天太大。' },
          { choose: [
            { t: '昨晚见着了。', set: 'ask_shen=jian', node: [{ who: 'dufu', expr: 'smile', t: '所以下一句我问，今夕何夕。天上没有的事，在他家堂屋里有了。' }] },
            { t: '那太白是哪一颗？', set: 'ask_shen=bai', node: [{ who: 'dufu', expr: 'normal', t: '太白自己就是一颗星。' }, { who: 'dufu', expr: 'sad', t: '不挨着谁。' }] }] }],
        src: [{ tag: '史', t: '参宿和商宿（心宿）在天上相距约半个天球，此出彼没。古人常拿来比兄弟或朋友不能相见。', from: '《左传·昭公元年》；天文常识' }] },
      { id: 'zui', q: '“十觞亦不醉”。你昨晚抱着门框。', about: [[20, 0, 5]],
        node: [
          { who: 'dufu', expr: 'serious', t: '……那是门框靠过来的。' },
          { choose: [
            { t: '那改成“六觞便已醉”？', set: 'ask_zui=gai', node: [{ who: 'dufu', expr: 'smile', t: '不改。卫八要是看见，会觉得他的酒不够好。' }] },
            { t: '是舍不得醉。', set: 'ask_zui=she', node: [{ who: 'narr', t: '他走了好几步，没有说话。' }, { who: 'dufu', expr: 'normal', t: '醉了，这一夜就过去了。我是想把它撑长一点。' }] }] }],
        src: [{ tag: '疑', t: '抱门框的事是本作的虚构。“不醉”是写交情深，也有人读出酒越喝越清醒的意思。', from: '虚构；诗意为通行理解' }] },
      { id: 'mang', q: '最后一句，“世事两茫茫”。为什么是“两”？', about: [[23, 2, 3]],
        node: [
          { who: 'dufu', expr: 'normal', t: '我不晓得他往后怎么样，他也不晓得我。' },
          { choose: [
            { t: '你可以写“后会有期”。', set: 'ask_mang=qi', node: [{ who: 'dufu', expr: 'sad', t: '我二十年前写过一回了。' }] },
            { t: '我也不晓得。', set: 'ask_mang=wo', node: [{ who: 'dufu', expr: 'smile', t: '你说这话的时候，看了一眼手。' }, { who: 'narr', t: '我把手揣进了袖子。' }] }] }],
        src: [{ tag: '史', t: '写这首诗的几个月后，杜甫辞官西行，再没有回到洛阳一带。现存材料里没有两人再见的记录。', from: '两《唐书》本传；杜甫年谱通行说法' }] },
    ],
  },
  w8_meng2: {
    poet: 'dufu', face: 'dufu_old', open: '问吧。声音轻些，孩子刚睡着。', close: '好了。灯油要留一点给明天。',
    asks: [
      { id: 'sanye', q: '“三夜频梦君”。真的是三夜？', about: [[2, 0, 5]],
        node: [
          { who: 'dufu', expr: 'normal', t: '三夜。第一夜我以为是我想他。第二夜我想，大概是他想我。' },
          { choose: [
            { t: '第三夜呢？', set: 'ask_sanye=san', node: [{ who: 'dufu', expr: 'sad', t: '第三夜我怕了。所以叫你来看着。' }] },
            { t: '我也看见他了。', set: 'ask_sanye=wo', node: [{ who: 'dufu', expr: 'normal', t: '那就不是我一个人想出来的。' }, { who: 'narr', t: '他把这一句又看了一遍，好像放心了一点。' }] }] }],
        src: [{ tag: '史', t: '第一首写“明我长相忆”，是知道我想他；第二首写“情亲见君意”，是他对我也有情意。两首正好一来一往。', from: '杜甫《梦李白二首》；旧注' }] },
      { id: 'jing', q: '“冠盖满京华，斯人独憔悴”。你在生谁的气？', about: [[10, 0, 5], [11, 0, 5]],
        node: [
          { who: 'dufu', expr: 'serious', t: '满城都是戴高帽子的，就容不下他一个。' },
          { choose: [
            { t: '他自己也不肯好好戴帽子。', set: 'ask_jing=mao', node: [{ who: 'dufu', expr: 'smile', t: '是。他戴什么都歪。' }, { who: 'dufu', expr: 'normal', t: '可是歪的那一个，写得最好。' }] },
            { t: '你也不在京华了。', set: 'ask_jing=ni', node: [{ who: 'dufu', expr: 'normal', t: '我？我自己走的，不算。' }, { who: 'narr', t: '他说完，往锅里看了一眼。锅是空的。' }] }] }],
        src: [{ tag: '史', t: '“冠盖”是官员的帽子和车盖，借指做官的人。杜甫这一年秋天刚辞了官。', from: '杜甫《梦李白二首》；两《唐书》本传' }] },
      { id: 'ming', q: '“千秋万岁名，寂寞身后事”。你怎么知道他会有名？', about: [[14, 0, 5], [15, 0, 5]],
        node: [
          { who: 'dufu', expr: 'smile', t: '这还用猜么。你没听过他念诗？' },
          { choose: [
            { t: '那你自己呢？', set: 'ask_ming=ni', node: [{ who: 'dufu', expr: 'normal', t: '我没有想过。' }, { who: 'dufu', expr: 'smile', t: '你又看手。看手做什么？' }] },
            { t: '有名，也不管饿。', set: 'ask_ming=e', node: [{ who: 'dufu', expr: 'sad', t: '所以后头那一句，我写“寂寞”。' }] }] }],
        src: [{ tag: '史', t: '杜甫生前诗名不大，当时人编的唐诗选本里，现存的几种多半没有选他。他被看重，是几十年以后的事。', from: '据《河岳英灵集》《中兴间气集》等现存唐人选唐诗' }] },
    ],
  },
};
