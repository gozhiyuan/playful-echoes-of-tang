// 关卡：可在主线里遇到，也可从舆图上重闯。id = modes/<id>.js；stars 由模式返回 {result,stars,score,detail}
// {title, place(places.js id), scene, variant, at, time, weather, desc, stars:[一星,二星,三星条件], unit, low(分数越低越好), ch(遇到它的章节)}
export default {
  shoe_chase: { title: '追鞋', place: 'lushan', scene: 'lushan', variant: null, at: 'pool_b', time: 'day', weather: 'none', ch: 'ch1', desc: '李白的鞋下山了。踩着石头追上去，捞它！', stars: ['追到溪水尽头', '够着鞋两次', '够着四次，落水不过两回'], unit: '分' },
  lantern_riddles: { title: '灯谜街', place: 'changan', scene: 'changan', variant: 'sheng', at: 'lantern', time: 'night', weather: 'none', ch: 'ch2', desc: '谜底写在灯上。抢在崔九郎前头，站到对的灯底下。', stars: ['猜中两盏', '赢过崔九郎', '五盏里猜中四盏，一次没走错'], unit: '分' },
  huxuan: { title: '胡旋', place: 'changan', scene: 'changan', variant: 'sheng', at: 'stage', time: 'night', weather: 'none', ch: 'ch2', desc: '鼓点从哪边来，就往哪边踏。脚别出毯子。', stars: ['转到曲终', '踏准七成', '踏准九成，连转三十'], unit: '分' },
  stealth_curfew: { title: '宵禁', place: 'changan', scene: 'changan', variant: 'sheng', at: 'alley1', time: 'night', weather: 'none', ch: 'ch2', desc: '更鼓响过，街上不许有人。背着醉倒的李白，躲开武侯，回坊里去。', stars: ['把李白送到家（被逮三回也算）', '至多被撞见一回', '一回也没被撞见'], unit: '秒', low: true },
  echo_seek: { title: '循声', place: 'wangchuan', scene: 'wangchuan', variant: null, at: 'bamboo', time: 'day', weather: 'none', ch: 'ch3', desc: '空山里有人在喊。站住，听墨纹从哪边推来。', stars: ['找到裴迪', '三分钟以内', '两分钟以内，没被回声骗过'], unit: '秒', low: true },
  touhu: { title: '投壶', place: 'songshan', scene: 'songshan', variant: null, at: 'hall', time: 'day', weather: 'none', ch: 'ch4', desc: '四支箭，一只壶，两位诗人。输的喝酒，越喝手越晃。', stars: ['投中一支', '赢过杜甫', '两个都赢'], unit: '筹' },
  stealth_ruin: { title: '荒城取信', place: 'changan', scene: 'changan', variant: 'po', at: 'dufu', time: 'day', weather: 'none', ch: 'ch5', desc: '伏在荒草里，绕过巡街的叛军，去坊墙根取杜甫的家书。', stars: ['取到信（被逮三回也算）', '至多被撞见一回', '一回也没被撞见'], unit: '秒', low: true },
  cold_night: { title: '寒夜', place: 'changan', scene: 'changan', variant: 'po', at: 'cellar_b', time: 'night', weather: 'snow', ch: 'ch5', desc: '六块炭，两床毯子，四个孩子。撑到炭烧完，一个都别凉。', stars: ['撑过这一夜', '没有孩子冷到不再发抖', '炭尽时，每个孩子都还是暖的'], unit: '暖' },
  rapids: { title: '过峡', place: 'gorge', scene: 'gorge', variant: null, at: 'boat', time: 'dawn', weather: 'none', ch: 'ch6', desc: '千里江陵一日还。避礁、借浪、收诗意。', stars: ['船到江陵', '船没进水，撞礁不过两回', '一礁未碰，诗意收得七成'], unit: '分' },
  moon_boat: { title: '捞月', place: 'caishi', scene: 'caishi', variant: null, at: 'river_b', time: 'night', weather: 'none', ch: 'ch7', desc: '江里的月亮碎了。慢慢划，把它们一片一片拢回来。', stars: ['把月亮拢圆', '没有惊散过五回', '几乎没有惊动江水'], unit: '静' },
};
