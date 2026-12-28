// 第二章问诗：月下独酌。格式见 askpoem.js
export default {
  c2_yuexia: {
    poet: 'libai', face: 'libai_mid',
    open: '问。趁我还数得清地上有几个人。',
    close: '不问了？那喝。再问下去，三个人里头要走一个。',
    asks: [
      {
        id: 'sanren', q: '为什么是“对影成三人”？一个月亮，一个你，影子怎么也算人？', about: [[3, 0, 5]],
        node: [
          { who: 'libai', expr: 'normal', t: '你先说。不算上它，今晚这儿几个人？' },
          { choose: [
            { t: '两个。你，和我。', set: 'ask_sanren=two', node: [
              { who: 'libai', expr: 'smile', t: '那我写“对贾成两人”？念念，像结账的。' },
              { who: 'libai', expr: 'normal', t: '你说的是真的。真的不一定写得进去。' } ] },
            { t: '一个。你一直是一个人。', set: 'ask_sanren=one', node: [
              { who: 'narr', t: '他把杯子放下，看着地上那团黑的，过了一会儿。' },
              { who: 'libai', expr: 'normal', t: '一个人喝，叫喝闷酒。三个人喝，叫开席。' },
              { who: 'libai', expr: 'smile', t: '我就差那么两个人。凑一凑，不就有了？' } ] },
            { t: '数不清。你晃得太厉害了。', set: 'ask_sanren=many', node: [
              { who: 'libai', expr: 'laugh', t: '那是地在晃！三个还是少写的！' } ] } ] },
          { who: 'libai', expr: 'normal', t: '人多了，热闹是人家的。凑出来的这两个，热闹是我的。' } ],
        src: [
          { tag: '史', t: '“独酌无相亲”和“对影成三人”隔了一句。前头说没有人，后头数出三个，这首诗就转在这里。', from: '李白《月下独酌四首》其一' },
          { tag: '疑', t: '陶渊明《杂诗》里已有“挥杯劝孤影”，常有人说李白是从这里化出来的。影子之外再请来一个月亮，是他自己的。', from: '陶渊明《杂诗十二首》其二；历代诗话' } ],
      },
      {
        id: 'wuqing', q: '“无情游”？你们三个，明明最有情。', about: [[12, 2, 5]],
        node: [
          { who: 'libai', expr: 'normal', t: '月亮不会喝，影子只会跟。你说它们有情没有？' },
          { choose: [
            { t: '没有。所以不会散。', set: 'ask_wuqing=stay', node: [
              { who: 'libai', expr: 'serious', t: '……你怎么把底下那层掀开了。' },
              { who: 'libai', expr: 'normal', t: '有情的，都要散。我请过的客人，我数过。' } ] },
            { t: '有。它们一晚上都没走。', set: 'ask_wuqing=kind', node: [
              { who: 'libai', expr: 'smile', t: '那是天没亮。天一亮，一个下山，一个钻地。' },
              { who: 'libai', expr: 'normal', t: '不过你这么说，我爱听。' } ] },
            { t: '那我呢？影子也姓贾了。', set: 'ask_wuqing=me', node: [
              { who: 'narr', t: '他正要倒酒，手停了一下，酒从杯沿上漫出来。' },
              { who: 'libai', expr: 'normal', t: '你啊。你是十八年来一回的那种。这叫什么情，我还没想好。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '人间的交情，天天要还。跟它们，不用还。我歇歇。' } ],
        src: [
          { tag: '疑', t: '“无情”历来有两种讲法：一说月和影没有知觉；一说是庄子讲的“忘情”，不为世间得失牵动。两种都通。', from: '今人注本；《庄子·德充符》' } ],
      },
      {
        id: 'yunhan', q: '“相期邈云汉”，约在银河边上。真要去？', about: [[13, 0, 5]],
        node: [
          { who: 'libai', expr: 'smile', t: '去过一回了。庐山那条，不就是从那儿掉下来的？' },
          { choose: [
            { t: '那是瀑布。我陪你去的。', set: 'ask_yunhan=lushan', node: [
              { who: 'libai', expr: 'laugh', t: '你看，你也记得！那就有人作证了！' } ] },
            { t: '那么远，怎么认得出来？', set: 'ask_yunhan=far', node: [
              { who: 'libai', expr: 'normal', t: '你不老。你站在哪儿，我认得哪儿。' },
              { who: 'me', t: '那要是我认不出你呢？' },
              { who: 'libai', expr: 'smile', t: '哪里吵，我就在哪里。' } ] },
            { t: '不能约近一点吗？城门口也行。', set: 'ask_yunhan=near', node: [
              { who: 'libai', expr: 'normal', t: '近的，都约过了。都没来。' },
              { who: 'narr', t: '他说得很轻快，像在说别人。' } ] } ] },
          { who: 'libai', expr: 'normal', t: '约远一点好。远，就不算失约，只算还没到。' } ],
        src: [
          { tag: '史', t: '云汉就是银河。邈，是远。《诗经》里已有“倬彼云汉”。', from: '《诗经·大雅·云汉》' },
          { tag: '疑', t: '通行的说法认为组诗作于天宝三载春，在长安供奉翰林的后期。本作提前到上元夜。', from: '今人系年' } ],
      },
    ],
  },
};
