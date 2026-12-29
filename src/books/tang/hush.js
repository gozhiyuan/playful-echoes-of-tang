// 主线要紧的时候：舆图上的外传还能去，只多一句话；洇墨的点收起来。每章从上往下取第一条成立的。
// noout：这几章的卷末手卷不放“画外”
export default {
  noout: ['ch0', 'ch7', 'ch8'],
  at: {
    ch1: [['flag.c1_dusk', '他在石台上等你。']],
    ch2: [['flag.c2_drank', '天快亮了，他还有话。']],
    ch3: [['flag.c3_night && !flag.c3_night_done', '灯还亮着，墨也磨好了。']],
    ch4: [['flag.c4_feast', '他们就聚这几天。']],
    ch5: [['flag.c5_night', '地窖里有人等你。']],
    ch6: [['flag.c6_night', '火边还剩几根柴。']],
    ch6b: [['flag.w8_autumn', '他叫你今夜别走。'], ['flag.w8_in', '卫八家的灯还亮着。']],
    ch7: [['flag.c7_libai', '他睡得浅，一会儿就醒。']],
  },
};
