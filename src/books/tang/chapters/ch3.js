import story from './ch3.story?raw';

export default {
  id: 'ch3', no: '第三章', title: '空山', sub: '天宝三载 · 秋 · 辋川',
  scene: 'wangchuan', variant: null, spawn: 'start', time: 'day', weather: 'leaves', music: 'wangchuan', battery: 24,
  paint: 'blank', ambient: 'stillness',   // 动则褪色，静则成画（剧情开头亦会 @mode stillness）
  story, start: 'ch3_start',

  // 演出用的站位与机位
  setup(w) {
    w.folk?.set(false);   // 正篇里这座山没有闲人（漫游时才有）
    const Q = w.points, p = (n, x, z, d = 0, y = null) => w.point(n, x, z, d, y), rel = (n, a, r, f, d = 0, up = null) => { const q = Q[a], s = Math.sin(q.yaw), c = Math.cos(q.yaw), x = q.x + r * c + f * s, z = q.z - r * s + f * c; p(n, x, z, q.yaw * 57.2958 + d, up == null ? null : w.heightAt(x, z) + up); };
    rel('ww_me', 'wangwei', -.7, -1.9, 20); rel('ww_seat', 'wangwei', .75, 1.35, 205); rel('ww_cup', 'wangwei', 1.02, 1.0, 0, .06); rel('ww_c1', 'wangwei', .56, .5, 0, .06); rel('ww_c2', 'wangwei', .74, .66, 0, .06); rel('ww_cam', 'wangwei', 2.25, 1.35); rel('ww_far', 'wangwei', -5, 7); rel('ww_go', 'wangwei', 4, -5);
    { const c = Q.ww_cam, t = Q.ww_c2, y = w.heightAt(t.x, t.z), S = [[c.x, y + .95, c.z], [t.x, y + .32, t.z], 36]; w.shots = { ...w.shots, 'cup2 near': S, 'cup1 near': S, 'cup1 close': [[(c.x + t.x) / 2, y + .55, (c.z + t.z) / 2], [t.x, y + .1, t.z], 34] }; }
    rel('pd_me', 'peidi3', -1.1, .5, 60); rel('pd_look', 'peidi3', 0, 5); rel('pd_wc', 'peidi3', .7, 2.1, 190); rel('pd_mid', 'peidi3', 0, .9, 0); rel('pd_left', 'peidi3', -5.5, 2.5, -80); rel('pd_right', 'peidi3', 5.5, 2.5, 80);
    rel('tr_mud', 'deer', 0, 0); rel('tr_pd', 'deer', -.3, -.9); rel('tr_me', 'deer', .9, -.8);
    { const pt = (a, r, f, h) => { const q = Q[a], S = Math.sin(q.yaw), C = Math.cos(q.yaw), x = q.x + r * C + f * S, z = q.z - r * S + f * C; return [x, w.heightAt(q.x, q.z) + h, z]; };
      Object.assign(w.shots, { 'pd_mid near': [pt('peidi3', -2.5, 1.7, 1.65), pt('peidi3', .35, .95, 1.15), 46], 'pd_mid wide': [pt('peidi3', -3.3, 1.9, 2.2), pt('peidi3', .2, 1, .95), 58], 'ms_mid wide': [pt('moss', 3.9, 3.0, 1.6), pt('moss', .7, 0, .62), 46], 'ms_mid near': [pt('moss', 2.35, 2.5, 1.2), pt('moss', .75, -.05, .68), 44], 'ms_ww near': [pt('moss', 1.45, 1.65, 1.15), pt('moss', 0, 0, .78), 34], 'ms_pd near': [pt('moss', 1.9, 2.2, 1.45), pt('moss', .25, -.5, 1.05), 40], 'fw_stop wide': [pt('exit', 1.6, 8.4, 1.9), pt('exit', -.1, 1.4, .95), 44], 'tr_mud mid': [pt('deer', -1.5, 2.0, 1.25), pt('deer', .1, -.45, .62), 46], 'tr_mud near': [pt('deer', .25, 1.0, 1.35), pt('deer', 0, -.12, 0), 40] }); }
    rel('ms_me', 'moss', 1.6, .1); rel('ms_mid', 'moss', .8, 0); rel('ms_view', 'moss', .8, 7); rel('ms_deer', 'moss', -.6, 5); rel('ms_deer0', 'moss', -4, 12); rel('ms_back', 'moss', .8, -5); rel('ms_pd', 'moss', .5, -.85, -40); rel('ms_ask', 'moss', 1.3, 1.6, 200); rel('ms_in', 'moss', 1.0, 2.3); rel('ms_out', 'moss', .7, -2.3); rel('ms_wc', 'moss', 2.4, 2, 200);
    rel('fw_me', 'exit', 0, 1.9, 180); rel('fw_pd', 'exit', 1.2, -.3, -10); rel('fw_far', 'exit', 0, 9); rel('fw_stop', 'exit', -.3, 4.6);
  },
  props: [{ id: 'tracks', model: 'hoofprints', at: 'tr_mud+0,.03,0' }],
  actors: [
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'exit', pose: 'idle', if: 'flag.c3_poem', talk: 'ch3_wangwei', wander: 0 },
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'moss', pose: 'sit', if: 'flag.c3_dusk', talk: 'ch3_wangwei', wander: 0 },
    { id: 'wangwei', name: '王维', model: 'wangwei', at: 'wangwei', pose: 'sit', if: '', talk: 'ch3_wangwei', wander: 0 },
    { id: 'peidi', name: '裴迪', model: 'peidi', at: 'bridge', pose: 'idle', if: 'flag.c3_poem', talk: 'ch3_peidi', wander: 2 },
    { id: 'peidi', name: '裴迪', model: 'peidi', at: 'peidi3', pose: 'idle', if: 'flag.c3_peidi', talk: 'ch3_peidi', wander: 4 },
    { id: 'woodcutter', name: '樵夫', model: 'woodcutter', at: 'woodcutter', pose: 'idle', if: 'flag.c3_peidi', talk: 'ch3_woodcutter', wander: 1 },
    { id: 'deer', name: '鹿', model: 'deer', at: 'deer', pose: 'idle', if: 'flag.c3_deer_here && !flag.c3_deer', wander: 0 },
  ],

  hotspots: [
    { id: 'c3_stream', at: 'stream', r: 5, label: '溪', node: 'ch3_stream', if: '!flag.c3_stream', auto: true, once: true },
    { id: 'c3_bridge', at: 'bridge', r: 3, label: '木桥', node: 'ch3_h_bridge' },
    { id: 'c3_lake', at: 'lake', r: 4, label: '小船', node: 'ch3_h_lake' },
    { id: 'c3_deep', at: 'deep', r: 3, label: '鹿柴', node: 'ch3_h_fence', if: '!flag.c3_h_fence || flag.c3_poem' },
    { id: 'c3_deep2', at: 'deep', r: 3, label: '深林', node: 'ch3_h_deep', if: 'flag.c3_h_fence && !flag.c3_poem' },
    { id: 'c3_pine', at: 'pine', r: 3, label: '老松', node: 'ch3_h_pine' },
    { id: 'c3_bamboo', at: 'bamboo', r: 3, label: '竹里馆', node: 'ch3_h_bamboo' },
    { id: 'c3_tracks', at: 'deer', r: 3, label: '泥地', node: 'ch3_tracks' },
    { id: 'c3_moss', at: 'moss', r: 3, label: '青苔石', node: 'ch3_h_moss' },
    { id: 'c3_exit', at: 'exit', r: 4, label: '谷口', node: 'ch3_exit' },
  ],

  gazes: [
    { image: 'qingquan', at: 'stream', y: 0.5, if: '', range: 30, node: 'ch3_got_qingquan' },
    { image: 'qingtai', at: 'moss', y: 1, if: '', range: 20, node: 'ch3_got_qingtai' },
    { image: 'kongshan', at: 'lake', y: 30, if: '', range: 300, node: 'ch3_got_kongshan' },
    { image: 'qinsheng', at: 'bamboo', y: 1.2, if: 'flag.wang_confide', range: 25, node: 'ch3_got_qinsheng' },
  ],

  goals: [
    { if: '!flag.c3_stream', text: '山里有人在吵架。往水边走走', at: 'stream' },
    { if: '!flag.c3_met_wang', text: '竹林里坐着个人', at: 'wangwei' },
    { if: '!flag.c3_peidi', text: '循着声音，替王维找到裴迪', at: 'wangwei' },
    { if: '!flag.wang_confide', text: '回竹里馆，跟王维说一声', at: 'wangwei' },
    { if: '!flag.c3_dusk', text: '日头还早，四处站站。想好了，跟王维去林子里坐坐', at: 'wangwei' },
    { if: '!flag.c3_poem', text: '青苔石上，坐一会儿', at: 'moss' },
    { if: '', text: '谷口道别', at: 'exit' },
  ],

  sides: [
    { id: 'c3_pine', title: '不砍的那棵松', if: 'flag.c3_pine', done: "flag.c3_pine=='done'", text: '王维每月付一百文，请樵夫不砍一棵松树。问问他图什么，再回来告诉樵夫。', at: 'pine' },
    { id: 'c3_tracks', title: '只差一头鹿', if: 'flag.c3_side_tracks', done: 'flag.c3_tracks_told', text: '裴迪没看见鹿，就写不出《鹿柴》。去林边湿泥地里找找。', at: 'deer' },
  ],
};
