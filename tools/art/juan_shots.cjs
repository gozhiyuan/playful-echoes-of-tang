// 每一幅怎么摆（juan_shoot.cjs 读）。人物、道具、机位都用场景里的真坐标；y 写 '+1.5' 是离地高
const TY = 0; void TY;
module.exports = {
  // 一道瀑布，底下坐着个人，正跟水吵架
  fall: { ch: 'ch1', era: 725, time: 'day', put: [['libai', 'libai_young', [.9, -36, 195], 'scold']], pre: '@act libai scold hold', cam: [[-5.4, '+2.6', -24.5], [.6, '+9', -46], 62] },
  // 灯楼，叉腰提灯的小孩
  lamp: { ch: 'ch2', era: 743, time: 'night', put: [['xiaoman', 'xiaoman_child', [-1, -3.6, 20], 'angry']], pre: '@prop lan at xiaoman/R model=lantern', cam: [[2.2, '+1', 2.4], [-.2, '+3.2', -9], 62] },
  // 隔着一堵墙，这边吹笛，那边弹琴
  wang_wall: { ch: 'ch2', era: 743, time: 'night', put: [['wangwei', 'wangwei', [36.8, 36.6, 60], 'play'], ['libai', 'libai_mid', [42.6, 37.6, 300], 'sit']], pre: '@prop fl at libai/R model=flute', cam: [[38.6, '+7.4', 48], [40, '+.6', 36.4], 44] },
  // 一张石桌两只杯子，弹琴的人往边上让了让
  wang_table: { ch: 'ch3', time: 'night', put: [['wangwei', 'wangwei', 'seat_l', 'play']], cam: [[-1, '+1.6', 10], [-1.6, '+.7', 14], 44] },
  // 竹子里背对着我弹琴
  wang_bamboo: { ch: 'ch3', time: 'night', put: [['wangwei', 'wangwei', 'ww', 'play']], cam: [[23.6, '+2', 9.6], [29.4, '+1.2', 6.9], 46] },
  // 从天上下来的黄河，几个人，满桌的酒
  river: { ch: 'ch4', time: 'dusk', put: [['libai', 'libai_mid', [-28, -1.6, 60], 'toast'], ['dufu', 'dufu', [-26.3, -3, 330], 'sit'], ['danqiu', 'yuandanqiu', [-28.8, -3.4, 60], 'sit']], cam: [[-20.6, '+2.6', 1.6], [-32, '+.6', -3.4], 52] },
  cellar_fire: { ch: 'ch5', era: 757, time: 'night', flags: { c5_met_xiaoman: 1, c5_night: 1, burned: 1 }, put: [['xiaoman', 'xiaoman_adult', [30, 58.6, 120], 'sit'], ['dufu', 'dufu_old', 'cl_d', 'sit'], ['shitou', 'child', [32.4, 56, 235], 'sit'], ['ajiu', 'child', [32, 59.4, 215], 'sit'], ['k4', 'child', [33.2, 58.9, 245], 'sit'], ['k5', 'child', [29.6, 56.2, 60], 'sit']], pre: '@prop fr at cl_fire model=flame', cam: [[27.6, -4.2, 60.2], [31.6, -5.5, 57], 60] },
  cellar_box: { ch: 'ch5', era: 757, time: 'night', flags: { c5_met_xiaoman: 1, c5_night: 1 }, put: [['xiaoman', 'xiaoman_adult', [30, 58.6, 120], 'sit'], ['dufu', 'dufu_old', 'cl_d', 'sit'], ['shitou', 'child', 'cl_k1', 'sit'], ['ajiu', 'child', [32, 59.4, 215], 'sit'], ['k4', 'child', [33.2, 58.9, 245], 'sit'], ['k5', 'child', [33.3, 56.8, 250], 'sit']], cam: [[27.6, -4.2, 60.2], [31.6, -5.5, 57], 60] },
  boat: { ch: 'ch6', time: 'dawn', panel: 'river', put: [['libai', 'libai_old', 'boat_b', 'sit'], ['boatman', 'boatman', 'boat_c', 'row']], cam: [[0, 4, 0], [0, 0, 0], 46] },
  tree: { ch: 'ch6', time: 'day', flags: { leave_tree: 'tree', c6_tree: 1 }, put: [], cam: [[2.6, '+2.2', 17], [-4.6, '+3.6', 8.4], 52] },
  door: { ch: 'ch6b', time: 'night', weather: 'rain', put: [['weiba', 'weiba', [.1, 9.7, 20], 'idle'], ['dufu', 'dufu_old', [-1, 11.3, 160], 'idle']], pre: '@prop la at weiba/R model=lantern', cam: [[2.6, '+1.5', 17], [-.5, '+1.5', 8.6], 44] },
  rock_cup: { ch: 'ch7', era: 762, time: 'dawn', put: [], cam: [[7.6, 2.5, -31], [.6, 1.9, -37.5], 48] },
  rock_ring: { ch: 'ch7', era: 762, time: 'dawn', put: [], cam: [[7.6, 2.5, -31], [.6, 1.9, -37.5], 48] },
  table: { ch: 'ch7', era: 762, time: 'night', flags: { banquet: 1, gongyue: 1, c7_gone: 1 }, panel: 'dream', keep: 1, put: [], cam: [[0, 2.5, 7.4], [0, 1, -.6], 48] },
  stay_f: { ch: 'ch6b', time: 'dawn', put: [], cam: [[2, '+1.4', 24], [0, '+1.2', 18], 42] },
};
module.exports.stay_m = { ...module.exports.stay_f, body: 'm' };
