const enter = require('./_save.cjs');
module.exports = { title: '56 梦里上天梯', max: 32, start: '起点：真玩出来的存档，直接接到天姥山脚；之后全是真按键', shows: '李白的梦：换上谢公屐，踩着青云梯往上走，看日出。', setup: enter({ save: 'gongyue.ch4', ch: 'ch4b', node: 'tm_sun', at: 'stair_me', era: 1, flags: { m_moon: 1, m_flew: 1, m_stair: 1 } }), run: async (R) => { await R.roll(); await R.read({ max: 30, hold: .4 }); } };
